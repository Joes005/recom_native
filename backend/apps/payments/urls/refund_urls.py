from django.urls import path
from apps.payments.views import RefundListCreateView, RefundProcessView

urlpatterns = [
    path("", RefundListCreateView.as_view(), name="refund-list"),
    path("<uuid:pk>/process/", RefundProcessView.as_view(), name="refund-process"),
]
