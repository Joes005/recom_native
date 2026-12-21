from decimal import Decimal
from django.conf import settings
from django.db import models
from core.models import UUIDTimeStampedModel


class Order(UUIDTimeStampedModel):
    """Customer purchase order with monetary totals and state machine."""

    class Status(models.TextChoices):
        PENDING_PAYMENT = "PENDING_PAYMENT", "Pending Payment"
        PAID = "PAID", "Paid"
        CONFIRMED = "CONFIRMED", "Confirmed"
        PACKED = "PACKED", "Packed"
        SHIPPED = "SHIPPED", "Shipped"
        OUT_FOR_DELIVERY = "OUT_FOR_DELIVERY", "Out for Delivery"
        DELIVERED = "DELIVERED", "Delivered"
        COMPLETED = "COMPLETED", "Completed"
        CANCELLED = "CANCELLED", "Cancelled"
        RETURNED = "RETURNED", "Returned"

    order_number = models.CharField(max_length=32, unique=True, db_index=True)
    buyer = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="orders")
    coupon = models.ForeignKey(
        "shopping.Coupon", on_delete=models.SET_NULL, null=True, blank=True, related_name="orders"
    )
    subtotal_amount = models.DecimalField(max_digits=12, decimal_places=2)
    discount_amount = models.DecimalField(max_digits=12, decimal_places=2, default=Decimal("0.00"))
    shipping_amount = models.DecimalField(max_digits=12, decimal_places=2, default=Decimal("0.00"))
    tax_amount = models.DecimalField(max_digits=12, decimal_places=2, default=Decimal("0.00"))
    total_amount = models.DecimalField(max_digits=12, decimal_places=2)
    currency = models.CharField(max_length=3, default="INR")
    status = models.CharField(max_length=25, choices=Status.choices, default=Status.PENDING_PAYMENT, db_index=True)
    reservation_expires_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = "orders_orders"
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.order_number} ({self.status})"


class OrderItem(UUIDTimeStampedModel):
    """Immutable line-item snapshot preserving product, condition, seller, and price at checkout."""

    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name="items")
    product = models.ForeignKey("catalog.Product", on_delete=models.PROTECT, related_name="order_items")
    seller = models.ForeignKey("sellers.SellerProfile", on_delete=models.PROTECT, related_name="order_items")

    # Immutable snapshots
    product_title_snapshot = models.CharField(max_length=220)
    condition_grade_snapshot = models.CharField(max_length=10)
    seller_name_snapshot = models.CharField(max_length=150)

    quantity = models.PositiveIntegerField(default=1)
    unit_price = models.DecimalField(max_digits=12, decimal_places=2)
    total_price = models.DecimalField(max_digits=12, decimal_places=2)
    item_status = models.CharField(max_length=25, choices=Order.Status.choices, default=Order.Status.PENDING_PAYMENT)

    class Meta:
        db_table = "orders_items"


class OrderAddress(UUIDTimeStampedModel):
    """Immutable shipping/billing address snapshot for an order."""

    class AddressType(models.TextChoices):
        SHIPPING = "SHIPPING", "Shipping"
        BILLING = "BILLING", "Billing"

    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name="addresses")
    address_type = models.CharField(max_length=15, choices=AddressType.choices, default=AddressType.SHIPPING)
    recipient_name = models.CharField(max_length=150)
    phone = models.CharField(max_length=15)
    full_address_snapshot = models.JSONField(default=dict)

    class Meta:
        db_table = "orders_addresses"


class OrderStatusHistory(UUIDTimeStampedModel):
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name="status_history")
    from_status = models.CharField(max_length=25, blank=True)
    to_status = models.CharField(max_length=25)
    changed_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True)
    notes = models.TextField(blank=True)

    class Meta:
        db_table = "orders_status_history"
        ordering = ["-created_at"]
