import hashlib
import hmac
import uuid
from decimal import Decimal, ROUND_HALF_UP
from django.conf import settings
from django.db import transaction
from django.utils import timezone
from rest_framework.exceptions import PermissionDenied, ValidationError
from apps.catalog.models import Product
from apps.inventory.models import Inventory, InventoryMovement
from apps.orders.models import Order, OrderStatusHistory
from .models import (
    Commission,
    Invoice,
    Payment,
    PaymentTransaction,
    Refund,
    SellerSettlement,
)


@transaction.atomic
def initiate_payment(*, order, idempotency_key):
    """Create a Razorpay payment record idempotently."""
    existing = Payment.objects.filter(idempotency_key=idempotency_key).first()
    if existing:
        return existing

    if order.status != Order.Status.PENDING_PAYMENT:
        raise ValidationError({"order": "Order is not awaiting payment."})

    gateway_order_id = f"order_{uuid.uuid4().hex[:14]}"
    payment = Payment.objects.create(
        order=order,
        gateway=Payment.Gateway.RAZORPAY,
        gateway_order_id=gateway_order_id,
        idempotency_key=idempotency_key,
        amount=order.total_amount,
        currency=order.currency,
        status=Payment.Status.PENDING,
    )
    return payment


def verify_razorpay_signature(*, gateway_order_id, gateway_payment_id, signature):
    """Verify Razorpay Checkout HMAC-SHA256 signature."""
    message = f"{gateway_order_id}|{gateway_payment_id}".encode("utf-8")
    expected = hmac.new(
        settings.RAZORPAY_KEY_SECRET.encode("utf-8"),
        message,
        hashlib.sha256,
    ).hexdigest()
    return hmac.compare_digest(expected, signature)


def verify_webhook_signature(*, raw_body, signature):
    """Verify Razorpay Webhook HMAC-SHA256 signature."""
    expected = hmac.new(
        settings.RAZORPAY_WEBHOOK_SECRET.encode("utf-8"),
        raw_body,
        hashlib.sha256,
    ).hexdigest()
    return hmac.compare_digest(expected, signature)


@transaction.atomic
def mark_payment_captured(*, payment, gateway_payment_id, event_type, raw_payload, actor=None):
    """Idempotently capture payment, commit inventory, calculate commissions, and issue invoice."""
    locked_payment = Payment.objects.select_for_update().select_related("order").get(pk=payment.pk)
    if locked_payment.status == Payment.Status.CAPTURED:
        return locked_payment

    PaymentTransaction.objects.get_or_create(
        gateway_payment_id=gateway_payment_id,
        defaults={
            "payment": locked_payment,
            "event_type": event_type,
            "raw_payload": raw_payload,
            "signature_verified": True,
        },
    )

    locked_payment.status = Payment.Status.CAPTURED
    locked_payment.save(update_fields=["status", "updated_at"])

    order = Order.objects.select_for_update().get(pk=locked_payment.order_id)
    prev_status = order.status
    order.status = Order.Status.PAID
    order.save(update_fields=["status", "updated_at"])

    OrderStatusHistory.objects.create(
        order=order,
        from_status=prev_status,
        to_status=Order.Status.PAID,
        changed_by=actor,
        notes=f"Payment captured ({gateway_payment_id})",
    )

    for item in order.items.select_related("product__category", "seller"):
        inv = Inventory.objects.select_for_update().get(product=item.product)
        commit_qty = min(item.quantity, inv.reserved_qty)
        inv.reserved_qty -= commit_qty
        inv.sold_qty += commit_qty
        inv.save(update_fields=["reserved_qty", "sold_qty", "updated_at"])

        InventoryMovement.objects.create(
            inventory=inv,
            movement_type=InventoryMovement.MovementType.COMMIT,
            quantity_delta=-commit_qty,
            reference_type="ORDER",
            reference_id=order.id,
            notes=f"Committed on payment for {order.order_number}",
        )

        if inv.available_qty == 0 and inv.reserved_qty == 0:
            item.product.status = Product.Status.SOLD
            item.product.save(update_fields=["status", "updated_at"])

        item.item_status = Order.Status.PAID
        item.save(update_fields=["item_status", "updated_at"])

        # Decimal-safe Commission calculation
        rate = item.product.category.commission_rate
        gross = item.total_price
        commission_amt = (gross * rate / Decimal("100")).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
        tax_amt = (commission_amt * Decimal("0.18")).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
        net_seller = (gross - commission_amt - tax_amt).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)

        Commission.objects.get_or_create(
            order_item=item,
            defaults={
                "seller": item.seller,
                "gross_amount": gross,
                "commission_rate": rate,
                "commission_amount": commission_amt,
                "tax_on_commission": tax_amt,
                "net_seller_amount": net_seller,
            },
        )

    Invoice.objects.get_or_create(
        order=order,
        defaults={
            "invoice_number": f"INV-{order.order_number}",
            "pdf_s3_key": f"invoices/{order.order_number}.pdf",
            "issued_at": timezone.now(),
        },
    )
    return locked_payment


@transaction.atomic
def process_refund(*, refund, actor):
    """Approve/process refund and reverse affected commissions."""
    if refund.status == Refund.Status.PROCESSED:
        return refund
    if refund.amount > refund.payment.amount:
        raise ValidationError({"amount": "Refund amount cannot exceed captured payment."})

    refund.status = Refund.Status.PROCESSED
    refund.gateway_refund_id = f"rfnd_{uuid.uuid4().hex[:12]}"
    refund.save(update_fields=["status", "gateway_refund_id", "updated_at"])

    Commission.objects.filter(order_item__order=refund.order).update(is_reversed=True)
    return refund


@transaction.atomic
def generate_seller_settlement(*, seller):
    """Aggregate unreversed commissions for a seller into a SellerSettlement."""
    commissions = Commission.objects.filter(seller=seller, is_reversed=False)
    gross = sum((c.gross_amount for c in commissions), Decimal("0.00"))
    total_comm = sum((c.commission_amount + c.tax_on_commission for c in commissions), Decimal("0.00"))
    net = sum((c.net_seller_amount for c in commissions), Decimal("0.00"))

    return SellerSettlement.objects.create(
        seller=seller,
        settlement_reference=f"STL-{uuid.uuid4().hex[:8].upper()}",
        gross_sales=gross.quantize(Decimal("0.01")),
        total_commission=total_comm.quantize(Decimal("0.01")),
        refund_adjustments=Decimal("0.00"),
        net_payout=net.quantize(Decimal("0.01")),
        status=SellerSettlement.Status.PENDING,
    )
