from rest_framework import serializers
from .models import DeliveryPartner, PickupRequest, Shipment, TrackingEvent


class TrackingEventSerializer(serializers.ModelSerializer):
    class Meta:
        model = TrackingEvent
        fields = ("id", "status", "location", "description", "event_time")


class ShipmentSerializer(serializers.ModelSerializer):
    tracking_events = TrackingEventSerializer(many=True, read_only=True)
    partner_name = serializers.CharField(source="partner.name", read_only=True)

    class Meta:
        model = Shipment
        fields = (
            "id",
            "order",
            "partner",
            "partner_name",
            "awb_number",
            "status",
            "shipped_at",
            "delivered_at",
            "tracking_events",
            "created_at",
        )


class PickupRequestSerializer(serializers.ModelSerializer):
    class Meta:
        model = PickupRequest
        fields = ("id", "order", "seller", "pickup_address_json", "scheduled_date", "status", "created_at")
        read_only_fields = ("id", "seller", "status", "created_at")


class DeliveryPartnerSerializer(serializers.ModelSerializer):
    class Meta:
        model = DeliveryPartner
        fields = ("id", "name", "code", "tracking_url_template")
