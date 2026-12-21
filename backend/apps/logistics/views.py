from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import generics, permissions, status
from rest_framework.views import APIView
from core.permissions import HasAnyRole
from core.responses import success_response
from apps.sellers.services import get_seller_for_user
from .models import PickupRequest, Shipment, TrackingEvent
from .serializers import PickupRequestSerializer, ShipmentSerializer, TrackingEventSerializer


class ShipmentListCreateView(generics.ListCreateAPIView):
    serializer_class = ShipmentSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        if self.request.user.has_any_role(("OPERATIONS", "ADMIN", "SUPER_ADMIN")):
            return Shipment.objects.prefetch_related("tracking_events")
        seller = get_seller_for_user(self.request.user)
        if seller:
            return Shipment.objects.filter(order__items__seller=seller).distinct().prefetch_related("tracking_events")
        return Shipment.objects.filter(order__buyer=self.request.user).prefetch_related("tracking_events")


class ShipmentTrackingCreateView(APIView):
    permission_classes = [HasAnyRole]
    required_roles = ("OPERATIONS", "ADMIN", "SUPER_ADMIN")

    def post(self, request, pk):
        shipment = get_object_or_404(Shipment, pk=pk)
        event = TrackingEvent.objects.create(
            shipment=shipment,
            status=request.data.get("status", shipment.status),
            location=request.data.get("location", ""),
            description=request.data.get("description", "Status updated"),
            event_time=timezone.now(),
        )
        if "status" in request.data:
            shipment.status = request.data["status"]
            shipment.save(update_fields=["status", "updated_at"])
        return success_response(data=TrackingEventSerializer(event).data, http_status=status.HTTP_201_CREATED)


class PickupRequestListCreateView(generics.ListCreateAPIView):
    serializer_class = PickupRequestSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        if self.request.user.has_any_role(("OPERATIONS", "ADMIN", "SUPER_ADMIN")):
            return PickupRequest.objects.all()
        seller = get_seller_for_user(self.request.user)
        if not seller:
            return PickupRequest.objects.none()
        return PickupRequest.objects.filter(seller=seller)

    def perform_create(self, serializer):
        seller = get_seller_for_user(self.request.user)
        serializer.save(seller=seller)
