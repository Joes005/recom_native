from decimal import Decimal
from django.shortcuts import get_object_or_404
from rest_framework import generics, permissions, status
from rest_framework.exceptions import PermissionDenied
from rest_framework.views import APIView
from core.permissions import HasAnyRole
from core.responses import error_response, success_response
from apps.orders.models import Order
from apps.sellers.models import SellerProfile
from apps.sellers.services import get_seller_for_user
from .models import Commission, Payment, Refund, SellerSettlement
from .serializers import (
    CommissionSerializer,
    PaymentInitiateSerializer,
    PaymentSerializer,
    PaymentVerifySerializer,
    RefundSerializer,
    SellerSettlementSerializer,
)
from .services import (
    generate_seller_settlement,
    initiate_payment,
    mark_payment_captured,
    process_refund,
    verify_razorpay_signature,
    verify_webhook_signature,
)


class PaymentInitiateView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = PaymentInitiateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        order = get_object_or_404(Order, pk=serializer.validated_data["order_id"], buyer=request.user)
        idem_key = request.headers.get("Idempotency-Key") or f"pay-{order.id}"
        payment = initiate_payment(order=order, idempotency_key=idem_key)
        return success_response(data=PaymentSerializer(payment).data, http_status=status.HTTP_201_CREATED)


class PaymentVerifyView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = PaymentVerifySerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        payment = get_object_or_404(Payment, gateway_order_id=data["gateway_order_id"], order__buyer=request.user)

        if not verify_razorpay_signature(
            gateway_order_id=data["gateway_order_id"],
            gateway_payment_id=data["gateway_payment_id"],
            signature=data["signature"],
        ):
            return error_response(
                "INVALID_SIGNATURE",
                "Payment signature verification failed.",
                http_status=status.HTTP_400_BAD_REQUEST,
            )

        captured = mark_payment_captured(
            payment=payment,
            gateway_payment_id=data["gateway_payment_id"],
            event_type="payment.verified",
            raw_payload=request.data,
            actor=request.user,
        )
        return success_response(data=PaymentSerializer(captured).data)


class RazorpayWebhookView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        signature = request.headers.get("X-Razorpay-Signature", "")
        if not verify_webhook_signature(raw_body=request.body, signature=signature):
            return error_response(
                "INVALID_WEBHOOK_SIGNATURE",
                "Invalid Razorpay webhook signature.",
                http_status=status.HTTP_403_FORBIDDEN,
            )

        payload = request.data
        event = payload.get("event", "")
        if event == "payment.captured":
            entity = payload.get("payload", {}).get("payment", {}).get("entity", {})
            gw_order_id = entity.get("order_id")
            gw_payment_id = entity.get("id")
            payment = get_object_or_404(Payment, gateway_order_id=gw_order_id)
            mark_payment_captured(
                payment=payment,
                gateway_payment_id=gw_payment_id,
                event_type=event,
                raw_payload=payload,
            )
        return success_response(data={"received": True})


class RefundListCreateView(generics.ListCreateAPIView):
    serializer_class = RefundSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        if self.request.user.has_any_role(("FINANCE", "ADMIN", "SUPER_ADMIN")):
            return Refund.objects.all()
        return Refund.objects.filter(order__buyer=self.request.user)

    def perform_create(self, serializer):
        order = serializer.validated_data["order"]
        if order.buyer_id != self.request.user.id:
            raise PermissionDenied("You can only request refunds for your own orders.")
        idem_key = self.request.headers.get("Idempotency-Key") or f"rfnd-{order.id}"
        serializer.save(idempotency_key=idem_key)


class RefundProcessView(APIView):
    permission_classes = [HasAnyRole]
    required_roles = ("FINANCE", "ADMIN", "SUPER_ADMIN")

    def post(self, request, pk):
        refund = get_object_or_404(Refund, pk=pk)
        processed = process_refund(refund=refund, actor=request.user)
        return success_response(data=RefundSerializer(processed).data)


class CommissionListView(generics.ListAPIView):
    serializer_class = CommissionSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        if self.request.user.has_any_role(("FINANCE", "ADMIN", "SUPER_ADMIN")):
            return Commission.objects.select_related("order_item__order")
        seller = get_seller_for_user(self.request.user)
        if not seller:
            return Commission.objects.none()
        return Commission.objects.select_related("order_item__order").filter(seller=seller)


class SellerSettlementListView(generics.ListAPIView):
    serializer_class = SellerSettlementSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        if self.request.user.has_any_role(("FINANCE", "ADMIN", "SUPER_ADMIN")):
            return SellerSettlement.objects.all()
        seller = get_seller_for_user(self.request.user)
        if not seller:
            return SellerSettlement.objects.none()
        return SellerSettlement.objects.filter(seller=seller)


class GenerateSettlementView(APIView):
    permission_classes = [HasAnyRole]
    required_roles = ("FINANCE", "ADMIN", "SUPER_ADMIN")

    def post(self, request):
        seller = get_object_or_404(SellerProfile, pk=request.data.get("seller_id"))
        settlement = generate_seller_settlement(seller=seller)
        return success_response(data=SellerSettlementSerializer(settlement).data, http_status=status.HTTP_201_CREATED)
