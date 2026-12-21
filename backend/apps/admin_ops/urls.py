from django.urls import include, path
from rest_framework.routers import DefaultRouter
from apps.admin_ops.views import (
    AdminAuditLogListView,
    AdminDashboardKPIView,
    BannerViewSet,
    PlatformSettingViewSet,
    PromotionalCampaignViewSet,
)

router = DefaultRouter()
router.register("settings", PlatformSettingViewSet, basename="admin-setting")
router.register("campaigns", PromotionalCampaignViewSet, basename="admin-campaign")
router.register("banners", BannerViewSet, basename="admin-banner")

urlpatterns = [
    path("dashboard/", AdminDashboardKPIView.as_view(), name="admin-dashboard"),
    path("audit-logs/", AdminAuditLogListView.as_view(), name="admin-audit-logs"),
    path("", include(router.urls)),
]
