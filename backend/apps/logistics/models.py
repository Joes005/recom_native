from django.db import models
from core.models import UUIDTimeStampedModel


class DeliveryPartner(UUIDTimeStampedModel):
    name = models.CharField(max_length=120, unique=True)
    code = models.SlugField(max_length=50, unique=True)
    tracking_url_template = models.CharField(max_length=300, blank=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = "logistics_delivery_partners"

    def __str__(self):
        return self.name


class PickupRequest(UUIDTimeStampedModel):
    class Status(models.TextChoices):
        REQUESTED = "REQUESTED", "Requested"
        SCHEDULED = "SCHEDULED", "Scheduled"
        PICKED_UP = "PICKED_UP", "Picked Up"
        CANCELLED = "CANCELLED", "Cancelled"

    order = models.ForeignKey("orders.Order", on_delete=models.CASCADE, related_name="pickup_requests")
    seller = models.ForeignKey("sellers.SellerProfile", on_delete=models.PROTECT, related_name="pickup_requests")
    pickup_address_json = models.JSONField(default=dict)
    scheduled_date = models.DateField(null=True, blank=True)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.REQUESTED)

    class Meta:
        db_table = "logistics_pickup_requests"
        ordering = ["-created_at"]


class Shipment(UUIDTimeStampedModel):
    class Status(models.TextChoices):
        CREATED = "CREATED", "Label Created"
        IN_TRANSIT = "IN_TRANSIT", "In Transit"
        OUT_FOR_DELIVERY = "OUT_FOR_DELIVERY", "Out for Delivery"
        DELIVERED = "DELIVERED", "Delivered"
        RETURN_IN_TRANSIT = "RETURN_IN_TRANSIT", "Return In Transit"
        RETURNED = "RETURNED", "Returned"

    order = models.ForeignKey("orders.Order", on_delete=models.CASCADE, related_name="shipments")
    partner = models.ForeignKey(DeliveryPartner, on_delete=models.SET_NULL, null=True, blank=True)
    awb_number = models.CharField(max_length=100, unique=True, db_index=True)
    status = models.CharField(max_length=25, choices=Status.choices, default=Status.CREATED)
    shipped_at = models.DateTimeField(null=True, blank=True)
    delivered_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = "logistics_shipments"
        ordering = ["-created_at"]


class ShipmentItem(UUIDTimeStampedModel):
    shipment = models.ForeignKey(Shipment, on_delete=models.CASCADE, related_name="items")
    order_item = models.ForeignKey("orders.OrderItem", on_delete=models.PROTECT, related_name="shipment_items")
    quantity = models.PositiveIntegerField(default=1)

    class Meta:
        db_table = "logistics_shipment_items"


class TrackingEvent(UUIDTimeStampedModel):
    shipment = models.ForeignKey(Shipment, on_delete=models.CASCADE, related_name="tracking_events")
    status = models.CharField(max_length=50)
    location = models.CharField(max_length=150, blank=True)
    description = models.CharField(max_length=255)
    event_time = models.DateTimeField()

    class Meta:
        db_table = "logistics_tracking_events"
        ordering = ["-event_time"]
