from django.urls import include, path
from rest_framework.routers import DefaultRouter
from apps.accounts.views import MeView, UserAddressViewSet, UserVerificationListView

router = DefaultRouter()
router.register("addresses", UserAddressViewSet, basename="user-address")

urlpatterns = [
    path("me/", MeView.as_view(), name="user-me"),
    path("verifications/", UserVerificationListView.as_view(), name="user-verifications"),
    path("", include(router.urls)),
]
