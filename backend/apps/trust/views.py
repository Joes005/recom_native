from django.shortcuts import get_object_or_404
from rest_framework import generics, permissions, status
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.views import APIView
from core.permissions import HasAnyRole
from core.responses import success_response
from apps.orders.models import Order, OrderItem
from .models import Dispute, DisputeMessage, FraudReport, Review
from .serializers import (
    DisputeMessageSerializer,
    DisputeSerializer,
    FraudReportSerializer,
    ReviewSerializer,
)


class ProductReviewListCreateView(generics.ListCreateAPIView):
    serializer_class = ReviewSerializer

    def get_permissions(self):
        if self.request.method == "GET":
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]

    def get_queryset(self):
        return Review.objects.filter(product_id=self.kwargs["product_id"]).select_related("reviewer")

    def perform_create(self, serializer):
        order_item = serializer.validated_data["order_item"]
        if order_item.order.buyer_id != self.request.user.id:
            raise PermissionDenied("You can only review items you purchased.")
        if order_item.order.status not in (Order.Status.DELIVERED, Order.Status.COMPLETED):
            raise ValidationError("You can only review items after delivery.")
        serializer.save(reviewer=self.request.user, product=order_item.product)


class DisputeListCreateView(generics.ListCreateAPIView):
    serializer_class = DisputeSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        if self.request.user.has_any_role(("SUPPORT", "ADMIN", "SUPER_ADMIN")):
            return Dispute.objects.prefetch_related("messages__sender")
        return Dispute.objects.filter(raised_by=self.request.user).prefetch_related("messages__sender")

    def perform_create(self, serializer):
        order = serializer.validated_data["order"]
        if order.buyer_id != self.request.user.id:
            raise PermissionDenied("You can only raise disputes for your own orders.")
        serializer.save(raised_by=self.request.user)


class DisputeMessageCreateView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        dispute = get_object_or_404(Dispute, pk=pk)
        if dispute.raised_by_id != request.user.id and not request.user.has_any_role(
            ("SUPPORT", "ADMIN", "SUPER_ADMIN")
        ):
            raise PermissionDenied("Not authorized for this dispute.")
        msg = DisputeMessage.objects.create(dispute=dispute, sender=request.user, body=request.data.get("body", ""))
        return success_response(data=DisputeMessageSerializer(msg).data, http_status=status.HTTP_201_CREATED)


class DisputeResolveView(APIView):
    permission_classes = [HasAnyRole]
    required_roles = ("SUPPORT", "ADMIN", "SUPER_ADMIN")

    def post(self, request, pk):
        dispute = get_object_or_404(Dispute, pk=pk)
        dispute.status = Dispute.Status.RESOLVED
        dispute.resolution_notes = request.data.get("resolution_notes", "Resolved by support")
        dispute.resolved_by = request.user
        dispute.save(update_fields=["status", "resolution_notes", "resolved_by", "updated_at"])
        return success_response(data=DisputeSerializer(dispute).data)


class FraudReportCreateView(generics.CreateAPIView):
    serializer_class = FraudReportSerializer
    permission_classes = [permissions.IsAuthenticated]

    def perform_create(self, serializer):
        serializer.save(reported_by=self.request.user)
