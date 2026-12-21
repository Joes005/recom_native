from django.urls import path
from apps.sellers.views import (
    IndividualSellerRegisterView,
    PublicSellerStoreDetailView,
    SellerDocumentListCreateView,
    SellerMeView,
    SellerSubscriptionListView,
    SellerVerifyAdminView,
)

urlpatterns = [
    path("register/", IndividualSellerRegisterView.as_view(), name="seller-register"),
    path("me/", SellerMeView.as_view(), name="seller-me"),
    path("documents/", SellerDocumentListCreateView.as_view(), name="seller-documents"),
    path("subscriptions/", SellerSubscriptionListView.as_view(), name="seller-subscriptions"),
    path("stores/<slug:slug>/", PublicSellerStoreDetailView.as_view(), name="seller-store-public"),
    path("<uuid:pk>/verify/", SellerVerifyAdminView.as_view(), name="seller-verify-admin"),
]
