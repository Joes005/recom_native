from django.urls import path
from apps.accounts.views import (
    CustomTokenRefreshView,
    LoginView,
    LogoutView,
    OTPSendView,
    OTPVerifyView,
    RegisterView,
)

urlpatterns = [
    path("register/", RegisterView.as_view(), name="auth-register"),
    path("login/", LoginView.as_view(), name="auth-login"),
    path("refresh/", CustomTokenRefreshView.as_view(), name="auth-refresh"),
    path("logout/", LogoutView.as_view(), name="auth-logout"),
    path("otp/send/", OTPSendView.as_view(), name="auth-otp-send"),
    path("otp/verify/", OTPVerifyView.as_view(), name="auth-otp-verify"),
]
