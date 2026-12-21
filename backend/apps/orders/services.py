import uuid
from datetime import timedelta
from decimal import Decimal
from django.db import transaction
from django.utils import timezone
from rest_framework import status
from rest_framework.exceptions import APIException, ValidationError
from apps.accounts.models import UserAddress
from apps.catalog.models import Product
from apps.inventory.models import Inventory, InventoryMovement
from apps.shopping.models import CouponRedemption
from apps.shopping.services import get_or_create_cart, validate_and_calculate_coupon
from .models import Order, OrderAddress, OrderItem, OrderStatusHistory


class ConflictError(APIException):
    status_code = status.HTTP_409_CONFLICT
    default_detail = "Stock conflict occurred during checkout."
    default_code = "STOCK_CONFLICT"


def _generate_order_number():
    return f"REC-{timezone.now().strftime('%Y%m%d')}-{uuid.uuid4().hex[:6].upper()}"


def calculate_checkout_summary(*, user, coupon_code=""):
    cart = get_or_create_cart(user)
    items = list(cart.items.select_related("product", "product__inventory", "product__seller"))
    if not items:
        raise ValidationError({"cart": "Your cart is empty."})

    subtotal = sum((i.product.selling_price * i.quantity for i in items), Decimal("0.00"))
    coupon, discount = validate_and_calculate_coupon(code=coupon_code, subtotal=subtotal)
    shipping = Decimal("0.00")
    total = (subtotal - discount + shipping).quantize(Decimal("0.01"))
    return {
        "cart": cart,
        "items": items,
        "coupon": coupon,
        "subtotal": subtotal.quantize(Decimal("0.01")),
        "discount": discount,
        "shipping": shipping,
        "total": total,
    }


@transaction.atomic
def confirm_checkout(*, user, address_id, coupon_code=""):
    summary = calculate_checkout_summary(user=user, coupon_code=coupon_code)
    address = UserAddress.objects.filter(id=address_id, user=user).first()
    if not address:
        raise ValidationError({"address_id": "Valid delivery address is required."})

    # Lock inventory rows in deterministic order to prevent deadlocks & double-purchase
    items = sorted(summary["items"], key=lambda x: str(x.product_id))
    locked_inventories = {}
    for item in items:
        inv = Inventory.objects.select_for_update().select_related("product").get(product=item.product)
        if inv.product.status != Product.Status.ACTIVE:
            raise ConflictError(f"'{inv.product.title}' is no longer available.")
        if inv.available_qty < item.quantity:
            raise ConflictError(f"Insufficient stock for '{inv.product.title}'.")
        locked_inventories[item.product_id] = inv

    order = Order.objects.create(
        order_number=_generate_order_number(),
        buyer=user,
        coupon=summary["coupon"],
        subtotal_amount=summary["subtotal"],
        discount_amount=summary["discount"],
        shipping_amount=summary["shipping"],
        total_amount=summary["total"],
        status=Order.Status.PENDING_PAYMENT,
        reservation_expires_at=timezone.now() + timedelta(minutes=15),
    )

    OrderAddress.objects.create(
        order=order,
        address_type=OrderAddress.AddressType.SHIPPING,
        recipient_name=address.recipient_name,
        phone=address.phone,
        full_address_snapshot={
            "line1": address.line1,
            "line2": address.line2,
            "landmark": address.landmark,
            "city": address.city,
            "district": address.district,
            "state": address.state,
            "postal_code": address.postal_code,
            "country": address.country,
        },
    )

    for item in items:
        product = item.product
        inv = locked_inventories[product.id]
        inv.available_qty -= item.quantity
        inv.reserved_qty += item.quantity
        inv.save(update_fields=["available_qty", "reserved_qty", "updated_at"])

        InventoryMovement.objects.create(
            inventory=inv,
            movement_type=InventoryMovement.MovementType.RESERVE,
            quantity_delta=-item.quantity,
            reference_type="ORDER",
            reference_id=order.id,
            notes=f"Reserved for {order.order_number}",
        )

        OrderItem.objects.create(
            order=order,
            product=product,
            seller=product.seller,
            product_title_snapshot=product.title,
            condition_grade_snapshot=product.condition_grade,
            seller_name_snapshot=product.seller.display_name,
            quantity=item.quantity,
            unit_price=product.selling_price,
            total_price=(product.selling_price * item.quantity).quantize(Decimal("0.01")),
        )

    if summary["coupon"]:
        coupon = summary["coupon"]
        coupon.used_count += 1
        coupon.save(update_fields=["used_count", "updated_at"])
        CouponRedemption.objects.create(
            coupon=coupon,
            user=user,
            order=order,
            discount_applied=summary["discount"],
        )

    OrderStatusHistory.objects.create(
        order=order,
        from_status="",
        to_status=Order.Status.PENDING_PAYMENT,
        changed_by=user,
        notes="Order created and inventory reserved",
    )

    summary["cart"].items.all().delete()
    return order


@transaction.atomic
def cancel_order(*, order, actor, reason="Cancelled by user"):
    if order.status not in (Order.Status.PENDING_PAYMENT, Order.Status.PAID, Order.Status.CONFIRMED):
        raise ValidationError({"status": f"Cannot cancel order in status {order.status}."})

    prev = order.status
    order.status = Order.Status.CANCELLED
    order.save(update_fields=["status", "updated_at"])

    for item in order.items.select_related("product"):
        inv = Inventory.objects.select_for_update().get(product=item.product)
        release_qty = min(item.quantity, inv.reserved_qty)
        if release_qty > 0:
            inv.reserved_qty -= release_qty
            inv.available_qty += release_qty
            inv.save(update_fields=["available_qty", "reserved_qty", "updated_at"])
            InventoryMovement.objects.create(
                inventory=inv,
                movement_type=InventoryMovement.MovementType.RELEASE,
                quantity_delta=release_qty,
                reference_type="ORDER",
                reference_id=order.id,
                notes=f"Released on cancellation of {order.order_number}",
            )
        item.item_status = Order.Status.CANCELLED
        item.save(update_fields=["item_status", "updated_at"])

    OrderStatusHistory.objects.create(
        order=order, from_status=prev, to_status=Order.Status.CANCELLED, changed_by=actor, notes=reason
    )
    return order


@transaction.atomic
def transition_order_status(*, order, to_status, actor, notes=""):
    """Enforce strict order fulfillment state-machine transitions."""
    valid_transitions = {
        Order.Status.PAID: {Order.Status.CONFIRMED},
        Order.Status.CONFIRMED: {Order.Status.PACKED},
        Order.Status.PACKED: {Order.Status.SHIPPED},
        Order.Status.SHIPPED: {Order.Status.OUT_FOR_DELIVERY, Order.Status.DELIVERED},
        Order.Status.OUT_FOR_DELIVERY: {Order.Status.DELIVERED},
        Order.Status.DELIVERED: {Order.Status.COMPLETED, Order.Status.RETURNED},
    }
    if to_status not in valid_transitions.get(order.status, set()):
        raise ValidationError({"status": f"Invalid order transition from {order.status} to {to_status}."})

    prev = order.status
    order.status = to_status
    order.save(update_fields=["status", "updated_at"])
    order.items.update(item_status=to_status)
    OrderStatusHistory.objects.create(
        order=order, from_status=prev, to_status=to_status, changed_by=actor, notes=notes
    )
    return order
