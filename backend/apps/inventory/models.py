from django.db import models
from django.db.models import Q
from core.models import UUIDTimeStampedModel


class Inventory(UUIDTimeStampedModel):
    """Atomic stock record for a product or variant."""

    product = models.OneToOneField("catalog.Product", on_delete=models.CASCADE, related_name="inventory")
    variant = models.OneToOneField(
        "catalog.ProductVariant", on_delete=models.CASCADE, null=True, blank=True, related_name="inventory"
    )
    available_qty = models.PositiveIntegerField(default=1)
    reserved_qty = models.PositiveIntegerField(default=0)
    sold_qty = models.PositiveIntegerField(default=0)

    class Meta:
        db_table = "inventory_records"
        constraints = [
            models.CheckConstraint(condition=Q(available_qty__gte=0), name="chk_inv_available_gte_0"),
            models.CheckConstraint(condition=Q(reserved_qty__gte=0), name="chk_inv_reserved_gte_0"),
            models.CheckConstraint(condition=Q(sold_qty__gte=0), name="chk_inv_sold_gte_0"),
        ]

    def __str__(self):
        return f"Inventory({self.product.title}: avail={self.available_qty}, res={self.reserved_qty})"


class InventoryMovement(UUIDTimeStampedModel):
    """Immutable stock ledger recording every reservation, release, commit, or adjustment."""

    class MovementType(models.TextChoices):
        INIT = "INIT", "Initial Stock"
        RESERVE = "RESERVE", "Checkout Reservation"
        RELEASE = "RELEASE", "Reservation Released"
        COMMIT = "COMMIT", "Order Committed"
        RETURN = "RETURN", "Customer Return Restock"
        ADJUST = "ADJUST", "Seller/Admin Adjustment"

    inventory = models.ForeignKey(Inventory, on_delete=models.CASCADE, related_name="movements")
    movement_type = models.CharField(max_length=20, choices=MovementType.choices, db_index=True)
    quantity_delta = models.IntegerField()
    reference_type = models.CharField(max_length=50, blank=True)
    reference_id = models.UUIDField(null=True, blank=True)
    notes = models.CharField(max_length=255, blank=True)

    class Meta:
        db_table = "inventory_movements"
        ordering = ["-created_at"]
