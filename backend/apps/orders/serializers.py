from rest_framework import serializers
from .models import Order, OrderAddress, OrderItem, OrderStatusHistory


class OrderItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderItem
        fields = (
            "id",
            "product",
            "seller",
            "product_title_snapshot",
            "condition_grade_snapshot",
            "seller_name_snapshot",
            "quantity",
            "unit_price",
            "total_price",
            "item_status",
        )


class OrderAddressSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderAddress
        fields = ("address_type", "recipient_name", "phone", "full_address_snapshot")


class OrderStatusHistorySerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderStatusHistory
        fields = ("from_status", "to_status", "notes", "created_at")


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    addresses = OrderAddressSerializer(many=True, read_only=True)
    status_history = OrderStatusHistorySerializer(many=True, read_only=True)

    class Meta:
        model = Order
        fields = (
            "id",
            "order_number",
            "subtotal_amount",
            "discount_amount",
            "shipping_amount",
            "tax_amount",
            "total_amount",
            "currency",
            "status",
            "reservation_expires_at",
            "items",
            "addresses",
            "status_history",
            "created_at",
        )


class CheckoutSummaryRequestSerializer(serializers.Serializer):
    coupon_code = serializers.CharField(required=False, allow_blank=True, default="")


class CheckoutConfirmSerializer(serializers.Serializer):
    address_id = serializers.UUIDField()
    coupon_code = serializers.CharField(required=False, allow_blank=True, default="")
