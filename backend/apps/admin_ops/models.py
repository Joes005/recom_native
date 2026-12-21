from decimal import Decimal
from django.conf import settings
from django.db import models
from core.models import UUIDTimeStampedModel


class PlatformSetting(UUIDTimeStampedModel):
    key = models.CharField(max_length=100, unique=True, db_index=True)
    value_json = models.JSONField(default=dict)
    description = models.CharField(max_length=255, blank=True)
    updated_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True
    )

    class Meta:
        db_table = "admin_platform_settings"
        ordering = ["key"]


class AdminAuditLog(UUIDTimeStampedModel):
    """Append-only audit log for sensitive admin, finance, and moderation actions."""

    actor = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="audit_logs"
    )
    action = models.CharField(max_length=100, db_index=True)
    target_model = models.CharField(max_length=100)
    target_id = models.CharField(max_length=100)
    before_state = models.JSONField(default=dict, blank=True)
    after_state = models.JSONField(default=dict, blank=True)
    ip_address = models.GenericIPAddressField(null=True, blank=True)

    class Meta:
        db_table = "admin_audit_logs"
        ordering = ["-created_at"]


class PromotionalCampaign(UUIDTimeStampedModel):
    name = models.CharField(max_length=150)
    slug = models.SlugField(max_length=160, unique=True)
    description = models.TextField(blank=True)
    starts_at = models.DateTimeField()
    ends_at = models.DateTimeField()
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = "admin_promotional_campaigns"
        ordering = ["-starts_at"]


class Banner(UUIDTimeStampedModel):
    campaign = models.ForeignKey(
        PromotionalCampaign, on_delete=models.SET_NULL, null=True, blank=True, related_name="banners"
    )
    title = models.CharField(max_length=150)
    image_key = models.CharField(max_length=500)
    target_url = models.CharField(max_length=300, blank=True)
    placement = models.CharField(max_length=50, default="HOME_HERO")
    sort_order = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = "admin_banners"
        ordering = ["sort_order"]


class SalesReport(UUIDTimeStampedModel):
    report_date = models.DateField(unique=True, db_index=True)
    total_orders = models.PositiveIntegerField(default=0)
    gmv = models.DecimalField(max_digits=14, decimal_places=2, default=Decimal("0.00"))
    total_commission = models.DecimalField(max_digits=14, decimal_places=2, default=Decimal("0.00"))

    class Meta:
        db_table = "admin_sales_reports"
        ordering = ["-report_date"]
