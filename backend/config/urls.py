from django.contrib import admin
from django.http import JsonResponse
from django.urls import include, path
from drf_spectacular.views import SpectacularAPIView, SpectacularRedocView, SpectacularSwaggerView


def health_check(request):
    return JsonResponse({"success": True, "data": {"status": "ok", "service": "recommerce-api"}})


urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/v1/health/", health_check, name="api-health"),
    path("api/v1/schema/", SpectacularAPIView.as_view(), name="schema"),
    path("api/v1/docs/", SpectacularSwaggerView.as_view(url_name="schema"), name="swagger-ui"),
    path("api/v1/redoc/", SpectacularRedocView.as_view(url_name="schema"), name="redoc"),
    path("api/v1/auth/", include("apps.accounts.urls.auth_urls")),
    path("api/v1/users/", include("apps.accounts.urls.user_urls")),
    path("api/v1/sellers/", include("apps.sellers.urls.seller_urls")),
    path("api/v1/businesses/", include("apps.sellers.urls.business_urls")),
    path("api/v1/categories/", include("apps.catalog.urls.category_urls")),
    path("api/v1/products/", include("apps.catalog.urls.product_urls")),
    path("api/v1/inventory/", include("apps.inventory.urls")),
    path("api/v1/cart/", include("apps.shopping.urls.cart_urls")),
    path("api/v1/wishlist/", include("apps.shopping.urls.wishlist_urls")),
    path("api/v1/checkout/", include("apps.orders.urls.checkout_urls")),
    path("api/v1/orders/", include("apps.orders.urls.order_urls")),
    path("api/v1/payments/", include("apps.payments.urls.payment_urls")),
    path("api/v1/refunds/", include("apps.payments.urls.refund_urls")),
    path("api/v1/commissions/", include("apps.payments.urls.commission_urls")),
    path("api/v1/settlements/", include("apps.payments.urls.settlement_urls")),
    path("api/v1/inspections/", include("apps.inspections.urls")),
    path("api/v1/shipments/", include("apps.logistics.urls")),
    path("api/v1/reviews/", include("apps.trust.urls.review_urls")),
    path("api/v1/disputes/", include("apps.trust.urls.dispute_urls")),
    path("api/v1/support/", include("apps.communications.urls.support_urls")),
    path("api/v1/notifications/", include("apps.communications.urls.notification_urls")),
    path("api/v1/conversations/", include("apps.communications.urls.conversation_urls")),
    path("api/v1/admin/", include("apps.admin_ops.urls")),
]
