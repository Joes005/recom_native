from decimal import Decimal
from django.db import models
from core.models import UUIDTimeStampedModel


class Payment(UUIDTimeStampedModel):
    class Gateway(models.TextChoices):
        RAZORPAY = "RAZORPAY", "Razorpay"

    class Status(models.TextChoices):
        PENDING = "PENDING", "Pending"
        AUTHORIZED = "AUTHORIZED", "Authorized"
        CAPTURED = "CAPTURED", "Captured"
        FAILED = "FAILED", "Failed"
        REFUNDED = "REFUNDED", "Refunded"

    order = models.ForeignKey("orders.Order", on_delete=models.PROTECT, related_name="payments")
    gateway = models.CharField(max_length=20, choices=Gateway.choices, default=Gateway.RAZORPAY)
    gateway_order_id = models.CharField(max_length=120, unique=True)
    idempotency_key = models.CharField(max_length=120, unique=True)
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    currency = models.CharField(max_length=3, default="INR")
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PENDING, db_index=True)

    class Meta:
        db_table = "payments_payments"
        ordering = ["-created_at"]


class PaymentTransaction(UUIDTimeStampedModel):
    payment = models.ForeignKey(Payment, on_delete=models.CASCADE, related_name="transactions")
    gateway_payment_id = models.CharField(max_length=120, unique=True, null=True, blank=True)
    event_type = models.CharField(max_length=60)
    raw_payload = models.JSONField(default=dict)
    signature_verified = models.BooleanField(default=False)

    class Meta:
        db_table = "payments_transactions"
        ordering = ["-created_at"]


class Refund(UUIDTimeStampedModel):
    class Status(models.TextChoices):
        REQUESTED = "REQUESTED", "Requested"
        APPROVED = "APPROVED", "Approved"
        PROCESSED = "PROCESSED", "Processed"
        REJECTED = "REJECTED", "Rejected"

    order = models.ForeignKey("orders.Order", on_delete=models.PROTECT, related_name="refunds")
    payment = models.ForeignKey(Payment, on_delete=models.PROTECT, related_name="refunds")
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    reason = models.TextField()
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.REQUESTED, db_index=True)
    gateway_refund_id = models.CharField(max_length=120, blank=True)
    idempotency_key = models.CharField(max_length=120, unique=True)

    class Meta:
        db_table = "payments_refunds"
        ordering = ["-created_at"]


class Commission(UUIDTimeStampedModel):
    order_item = models.OneToOneField("orders.OrderItem", on_delete=models.PROTECT, related_name="commission")
    seller = models.ForeignKey("sellers.SellerProfile", on_delete=models.PROTECT, related_name="commissions")
    gross_amount = models.DecimalField(max_digits=12, decimal_places=2)
    commission_rate = models.DecimalField(max_digits=5, decimal_places=2)
    commission_amount = models.DecimalField(max_digits=12, decimal_places=2)
    tax_on_commission = models.DecimalField(max_digits=12, decimal_places=2, default=Decimal("0.00"))
    net_seller_amount = models.DecimalField(max_digits=12, decimal_places=2)
    is_reversed = models.BooleanField(default=False)

    class Meta:
        db_table = "payments_commissions"
        ordering = ["-created_at"]


class SellerSettlement(UUIDTimeStampedModel):
    class Status(models.TextChoices):
        PENDING = "PENDING", "Pending"
        APPROVED = "APPROVED", "Approved"
        PAID = "PAID", "Paid"

    seller = models.ForeignKey("sellers.SellerProfile", on_delete=models.PROTECT, related_name="settlements")
    settlement_reference = models.CharField(max_length=50, unique=True)
    gross_sales = models.DecimalField(max_digits=12, decimal_places=2)
    total_commission = models.DecimalField(max_digits=12, decimal_places=2)
    refund_adjustments = models.DecimalField(max_digits=12, decimal_places=2, default=Decimal("0.00"))
    net_payout = models.DecimalField(max_digits=12, decimal_places=2)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PENDING)

    class Meta:
        db_table = "payments_seller_settlements"
        ordering = ["-created_at"]


class PayoutTransaction(UUIDTimeStampedModel):
    settlement = models.ForeignKey(SellerSettlement, on_delete=models.PROTECT, related_name="payouts")
    reference_number = models.CharField(max_length=100, unique=True)
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    status = models.CharField(max_length=20, default="COMPLETED")
    paid_at = models.DateTimeField()

    class Meta:
        db_table = "payments_payout_transactions"


class Invoice(UUIDTimeStampedModel):
    order = models.OneToOneField("orders.Order", on_delete=models.PROTECT, related_name="invoice")
    invoice_number = models.CharField(max_length=50, unique=True)
    pdf_s3_key = models.CharField(max_length=500, blank=True)
    issued_at = models.DateTimeField()

    class Meta:
        db_table = "payments_invoices"
