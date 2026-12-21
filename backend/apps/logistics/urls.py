from django.urls import path
from apps.logistics.views import PickupRequestListCreateView, ShipmentListCreateView, ShipmentTrackingCreateView

urlpatterns = [
    path("", ShipmentListCreateView.as_view(), name="shipment-list"),
    path("<uuid:pk>/tracking/", ShipmentTrackingCreateView.as_view(), name="shipment-tracking-add"),
    path("pickup-requests/", PickupRequestListCreateView.as_view(), name="pickup-request-list"),
]
