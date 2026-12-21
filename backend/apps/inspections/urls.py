from django.urls import path
from apps.inspections.views import (
    AssignInspectorView,
    InspectionRequestListCreateView,
    InspectorAssignmentListView,
    ProductInspectionReportView,
    SubmitInspectionResultView,
)

urlpatterns = [
    path("requests/", InspectionRequestListCreateView.as_view(), name="inspection-request-list"),
    path("requests/<uuid:pk>/assign/", AssignInspectorView.as_view(), name="inspection-assign"),
    path("assignments/", InspectorAssignmentListView.as_view(), name="inspection-assignment-list"),
    path("assignments/<uuid:pk>/submit-result/", SubmitInspectionResultView.as_view(), name="inspection-submit"),
    path("products/<uuid:product_id>/report/", ProductInspectionReportView.as_view(), name="inspection-report"),
]
