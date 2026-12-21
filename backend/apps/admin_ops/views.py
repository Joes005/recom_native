from decimal import Decimal
from django.contrib.auth import get_user_model
from django.db.models import Sum
from rest_framework import generics, permissions, viewsets
from rest_framework.views import APIView
from core.permissions import HasAnyRole
from core.responses import success_response
from apps.catalog.models import Product
from apps.orders.models import Order
from apps.payments.models import Commission
from apps.sellers.models import SellerProfile
from .models import AdminAuditLog, Banner, PlatformSetting, PromotionalCampaign
from .serializers import (
    AdminAuditLogSerializer,
    BannerSerializer,
    PlatformSettingSerializer,
    PromotionalCampaignSerializer,
)

User = get_user_model()


class AdminDashboardKPIView(APIView):
    permission_classes = [HasAnyRole]
    required_roles = ("ADMIN", "SUPER_ADMIN", "FINANCE", "OPERATIONS", "MODERATOR")

    def get(self, request):
        gmv = Order.objects.filter(
            status__in=[Order.Status.PAID, Order.Status.CONFIRMED, Order.Status.DELIVERED, Order.Status.COMPLETED]
        ).aggregate(total=Sum("total_amount"))["total"] or Decimal("0.00")

        platform_commission = Commission.objects.filter(is_reversed=False).aggregate(
            total=Sum("commission_amount")
        )["total"] or Decimal("0.00")

        return success_response(
            data={
                "total_users": User.objects.count(),
                "total_sellers": SellerProfile.objects.count(),
                "business_sellers": SellerProfile.objects.filter(seller_type="BUSINESS").count(),
                "active_listings": Product.objects.filter(status=Product.Status.ACTIVE).count(),
                "pending_approvals": Product.objects.filter(status=Product.Status.PENDING).count(),
                "total_orders": Order.objects.count(),
                "gmv": str(gmv),
                "platform_commission": str(platform_commission),
            }
        )


class PlatformSettingViewSet(viewsets.ModelViewSet):
    queryset = PlatformSetting.objects.all()
    serializer_class = PlatformSettingSerializer
    permission_classes = [HasAnyRole]
    required_roles = ("SUPER_ADMIN", "ADMIN")

    def perform_create(self, serializer):
        instance = serializer.save(updated_by=self.request.user)
        AdminAuditLog.objects.create(
            actor=self.request.user,
            action="SETTING_CREATED",
            target_model="PlatformSetting",
            target_id=str(instance.id),
            after_state=instance.value_json,
            ip_address=self.request.META.get("REMOTE_ADDR"),
        )


class AdminAuditLogListView(generics.ListAPIView):
    queryset = AdminAuditLog.objects.select_related("actor")
    serializer_class = AdminAuditLogSerializer
    permission_classes = [HasAnyRole]
    required_roles = ("SUPER_ADMIN",)


class PromotionalCampaignViewSet(viewsets.ModelViewSet):
    queryset = PromotionalCampaign.objects.all()
    serializer_class = PromotionalCampaignSerializer
    permission_classes = [HasAnyRole]
    required_roles = ("ADMIN", "SUPER_ADMIN")


class BannerViewSet(viewsets.ModelViewSet):
    queryset = Banner.objects.all()
    serializer_class = BannerSerializer
    permission_classes = [HasAnyRole]
    required_roles = ("ADMIN", "SUPER_ADMIN")


class PublicBannerListView(generics.ListAPIView):
    queryset = Banner.objects.filter(is_active=True).order_by("sort_order")
    serializer_class = BannerSerializer
    permission_classes = [permissions.AllowAny]
    pagination_class = None
