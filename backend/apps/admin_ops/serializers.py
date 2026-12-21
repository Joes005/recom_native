from rest_framework import serializers
from .models import AdminAuditLog, Banner, PlatformSetting, PromotionalCampaign


class PlatformSettingSerializer(serializers.ModelSerializer):
    class Meta:
        model = PlatformSetting
        fields = ("id", "key", "value_json", "description", "updated_at")


class AdminAuditLogSerializer(serializers.ModelSerializer):
    actor_email = serializers.EmailField(source="actor.email", read_only=True)

    class Meta:
        model = AdminAuditLog
        fields = ("id", "actor_email", "action", "target_model", "target_id", "before_state", "after_state", "created_at")


class PromotionalCampaignSerializer(serializers.ModelSerializer):
    class Meta:
        model = PromotionalCampaign
        fields = ("id", "name", "slug", "description", "starts_at", "ends_at", "is_active")


class BannerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Banner
        fields = ("id", "campaign", "title", "image_key", "target_url", "placement", "sort_order", "is_active")
