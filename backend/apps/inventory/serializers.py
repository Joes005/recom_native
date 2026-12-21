from rest_framework import serializers
from .models import Inventory, InventoryMovement


class InventoryMovementSerializer(serializers.ModelSerializer):
    class Meta:
        model = InventoryMovement
        fields = ("id", "movement_type", "quantity_delta", "reference_type", "notes", "created_at")


class InventorySerializer(serializers.ModelSerializer):
    product_title = serializers.CharField(source="product.title", read_only=True)

    class Meta:
        model = Inventory
        fields = ("id", "product", "product_title", "available_qty", "reserved_qty", "sold_qty", "updated_at")
        read_only_fields = ("id", "product", "reserved_qty", "sold_qty", "updated_at")
