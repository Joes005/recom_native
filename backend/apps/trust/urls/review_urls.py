from django.urls import path
from apps.trust.views import ProductReviewListCreateView

urlpatterns = [
    path("products/<uuid:product_id>/", ProductReviewListCreateView.as_view(), name="product-review-list"),
]
