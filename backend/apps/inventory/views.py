from django.db import transaction
from rest_framework import permissions, viewsets
from rest_framework.decorators import action
from core.responses import success_response
from apps.sellers.services import get_seller_for_user
from .models import Inventory, InventoryMovement
from .serializers import InventoryMovementSerializer, InventorySerializer


class InventoryViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = InventorySerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        seller = get_seller_for_user(self.request.user)
        if not seller:
            return Inventory.objects.none()
        return Inventory.objects.select_related("product").filter(product__seller=seller)

    @action(detail=True, methods=["get"], url_path="movements")
    def movements(self, request, pk=None):
        inv = self.get_object()
        return success_response(data=InventoryMovementSerializer(inv.movements.all()[:50], many=True).data)

    @action(detail=True, methods=["patch"], url_path="adjust")
    @transaction.atomic
    def adjust(self, request, pk=None):
        inv = Inventory.objects.select_for_update().get(pk=self.get_object().pk)
        new_qty = int(request.data.get("available_qty", inv.available_qty))
        if new_qty < 0:
            new_qty = 0
        delta = new_qty - inv.available_qty
        inv.available_qty = new_qty
        inv.save(update_fields=["available_qty", "updated_at"])
        InventoryMovement.objects.create(
            inventory=inv,
            movement_type=InventoryMovement.MovementType.ADJUST,
            quantity_delta=delta,
            reference_type="SELLER",
            notes="Manual stock adjustment",
        )
        return success_response(data=InventorySerializer(inv).data)
