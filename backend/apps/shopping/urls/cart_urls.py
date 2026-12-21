from django.urls import path
from apps.shopping.views import CartApplyCouponView, CartDetailView, CartItemAddView, CartItemDetailView

urlpatterns = [
    path("", CartDetailView.as_view(), name="cart-detail"),
    path("items/", CartItemAddView.as_view(), name="cart-item-add"),
    path("items/<uuid:pk>/", CartItemDetailView.as_view(), name="cart-item-detail"),
    path("apply-coupon/", CartApplyCouponView.as_view(), name="cart-apply-coupon"),
]
