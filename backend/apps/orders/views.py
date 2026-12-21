from django.shortcuts import get_object_or_404
from rest_framework import permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.views import APIView
from core.responses import success_response
from apps.sellers.services import get_seller_for_user
from .models import Order
from .serializers import (
    CheckoutConfirmSerializer,
    CheckoutSummaryRequestSerializer,
    OrderSerializer,
)
from .services import calculate_checkout_summary, cancel_order, confirm_checkout, transition_order_status


class CheckoutSummaryView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = CheckoutSummaryRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        summary = calculate_checkout_summary(
            user=request.user, coupon_code=serializer.validated_data["coupon_code"]
        )
        return success_response(
            data={
                "subtotal_amount": str(summary["subtotal"]),
                "discount_amount": str(summary["discount"]),
                "shipping_amount": str(summary["shipping"]),
                "total_amount": str(summary["total"]),
                "item_count": sum(i.quantity for i in summary["items"]),
            }
        )


class CheckoutConfirmView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = CheckoutConfirmSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        order = confirm_checkout(
            user=request.user,
            address_id=serializer.validated_data["address_id"],
            coupon_code=serializer.validated_data["coupon_code"],
        )
        return success_response(data=OrderSerializer(order).data, http_status=status.HTTP_201_CREATED)


class OrderViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = OrderSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        role_view = self.request.query_params.get("view", "buyer")
        if role_view == "seller":
            seller = get_seller_for_user(self.request.user)
            if not seller:
                return Order.objects.none()
            return (
                Order.objects.filter(items__seller=seller)
                .distinct()
                .prefetch_related("items", "addresses", "status_history")
            )
        return Order.objects.filter(buyer=self.request.user).prefetch_related(
            "items", "addresses", "status_history"
        )

    @action(detail=True, methods=["post"], url_path="cancel")
    def cancel(self, request, pk=None):
        order = get_object_or_404(Order, pk=pk, buyer=request.user)
        updated = cancel_order(order=order, actor=request.user, reason=request.data.get("reason", "Cancelled by buyer"))
        return success_response(data=OrderSerializer(updated).data)

    @action(detail=True, methods=["patch"], url_path="status")
    def update_status(self, request, pk=None):
        order = get_object_or_404(Order, pk=pk)
        seller = get_seller_for_user(request.user)
        is_ops = request.user.has_any_role(("OPERATIONS", "ADMIN", "SUPER_ADMIN"))
        if not is_ops and (not seller or not order.items.filter(seller=seller).exists()):
            return success_response(data={"detail": "Permission denied."}, http_status=status.HTTP_403_FORBIDDEN)
        updated = transition_order_status(
            order=order,
            to_status=request.data.get("status", ""),
            actor=request.user,
            notes=request.data.get("notes", ""),
        )
        return success_response(data=OrderSerializer(updated).data)

    @action(detail=True, methods=["get"], url_path="invoice")
    def invoice(self, request, pk=None):
        order = self.get_object()
        inv = getattr(order, "invoice", None)
        return success_response(
            data={
                "order_number": order.order_number,
                "invoice_number": inv.invoice_number if inv else f"INV-{order.order_number}",
                "issued_at": inv.issued_at if inv else order.created_at,
                "subtotal_amount": str(order.subtotal_amount),
                "discount_amount": str(order.discount_amount),
                "total_amount": str(order.total_amount),
                "currency": order.currency,
                "items": OrderSerializer(order).data["items"],
                "addresses": OrderSerializer(order).data["addresses"],
            }
        )
