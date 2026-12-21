from django.urls import path
from apps.orders.views import CheckoutConfirmView, CheckoutSummaryView

urlpatterns = [
    path("summary/", CheckoutSummaryView.as_view(), name="checkout-summary"),
    path("confirm/", CheckoutConfirmView.as_view(), name="checkout-confirm"),
]
