from rest_framework import serializers
from .models import Commission, Invoice, Payment, Refund, SellerSettlement


class PaymentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Payment
        fields = ("id", "order", "gateway", "gateway_order_id", "amount", "currency", "status", "created_at")


class PaymentInitiateSerializer(serializers.Serializer):
    order_id = serializers.UUIDField()


class PaymentVerifySerializer(serializers.Serializer):
    gateway_order_id = serializers.CharField()
    gateway_payment_id = serializers.CharField()
    signature = serializers.CharField()


class RefundSerializer(serializers.ModelSerializer):
    class Meta:
        model = Refund
        fields = ("id", "order", "payment", "amount", "reason", "status", "gateway_refund_id", "created_at")
        read_only_fields = ("id", "status", "gateway_refund_id", "created_at")


class CommissionSerializer(serializers.ModelSerializer):
    order_number = serializers.CharField(source="order_item.order.order_number", read_only=True)

    class Meta:
        model = Commission
        fields = (
            "id",
            "order_number",
            "gross_amount",
            "commission_rate",
            "commission_amount",
            "tax_on_commission",
            "net_seller_amount",
            "is_reversed",
            "created_at",
        )


class SellerSettlementSerializer(serializers.ModelSerializer):
    class Meta:
        model = SellerSettlement
        fields = (
            "id",
            "settlement_reference",
            "gross_sales",
            "total_commission",
            "refund_adjustments",
            "net_payout",
            "status",
            "created_at",
        )


class InvoiceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Invoice
        fields = ("id", "order", "invoice_number", "pdf_s3_key", "issued_at")
