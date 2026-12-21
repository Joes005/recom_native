from django.urls import path
from apps.shopping.views import WishlistDetailView, WishlistItemAddView, WishlistItemDeleteView

urlpatterns = [
    path("", WishlistDetailView.as_view(), name="wishlist-detail"),
    path("items/", WishlistItemAddView.as_view(), name="wishlist-item-add"),
    path("items/<uuid:pk>/", WishlistItemDeleteView.as_view(), name="wishlist-item-delete"),
]
