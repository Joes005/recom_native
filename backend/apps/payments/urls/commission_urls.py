from django.urls import path
from apps.payments.views import CommissionListView

urlpatterns = [
    path("", CommissionListView.as_view(), name="commission-list"),
]
