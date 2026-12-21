from django.urls import path
from apps.trust.views import (
    DisputeListCreateView,
    DisputeMessageCreateView,
    DisputeResolveView,
    FraudReportCreateView,
)

urlpatterns = [
    path("", DisputeListCreateView.as_view(), name="dispute-list"),
    path("<uuid:pk>/messages/", DisputeMessageCreateView.as_view(), name="dispute-message-add"),
    path("<uuid:pk>/resolve/", DisputeResolveView.as_view(), name="dispute-resolve"),
    path("fraud-reports/", FraudReportCreateView.as_view(), name="fraud-report-create"),
]
