from django.urls import path
from apps.payments.views import PaymentInitiateView, PaymentVerifyView, RazorpayWebhookView

urlpatterns = [
    path("initiate/", PaymentInitiateView.as_view(), name="payment-initiate"),
    path("verify/", PaymentVerifyView.as_view(), name="payment-verify"),
    path("webhook/razorpay/", RazorpayWebhookView.as_view(), name="payment-webhook-razorpay"),
]
