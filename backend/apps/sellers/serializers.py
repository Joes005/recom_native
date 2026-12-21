from rest_framework import serializers
from .models import (
    BusinessAccount,
    BusinessMember,
    SellerDocument,
    SellerProfile,
    SellerStore,
    SellerSubscription,
    SellerVerification,
)


class SellerStorePublicSerializer(serializers.ModelSerializer):
    seller_type = serializers.CharField(source="seller.seller_type", read_only=True)
    verification_status = serializers.CharField(source="seller.verification_status", read_only=True)
    rating_avg = serializers.DecimalField(source="seller.rating_avg", max_digits=3, decimal_places=2, read_only=True)
    total_sales = serializers.IntegerField(source="seller.total_sales", read_only=True)

    class Meta:
        model = SellerStore
        fields = (
            "id",
            "store_name",
            "slug",
            "logo_key",
            "banner_key",
            "description",
            "city",
            "state",
            "seller_type",
            "verification_status",
            "rating_avg",
            "total_sales",
        )


class SellerProfileSerializer(serializers.ModelSerializer):
    store = SellerStorePublicSerializer(read_only=True)

    class Meta:
        model = SellerProfile
        fields = (
            "id",
            "seller_type",
            "display_name",
            "verification_status",
            "city",
            "state",
            "rating_avg",
            "total_sales",
            "is_active",
            "store",
            "created_at",
        )
        read_only_fields = ("id", "seller_type", "verification_status", "rating_avg", "total_sales", "created_at")


class IndividualSellerRegisterSerializer(serializers.Serializer):
    display_name = serializers.CharField(max_length=150)
    city = serializers.CharField(max_length=100, required=False, allow_blank=True, default="")
    state = serializers.CharField(max_length=100, required=False, default="Tamil Nadu")


class BusinessRegisterSerializer(serializers.Serializer):
    legal_name = serializers.CharField(max_length=200)
    trade_name = serializers.CharField(max_length=200, required=False, allow_blank=True, default="")
    business_type = serializers.ChoiceField(
        choices=BusinessAccount.BusinessType.choices, default=BusinessAccount.BusinessType.RESELLER
    )
    gstin = serializers.CharField(max_length=15, required=False, allow_blank=True, allow_null=True)
    pan = serializers.CharField(max_length=10, required=False, allow_blank=True, default="")
    store_name = serializers.CharField(max_length=150, required=False, allow_blank=True, default="")
    city = serializers.CharField(max_length=100, required=False, allow_blank=True, default="")
    state = serializers.CharField(max_length=100, required=False, default="Tamil Nadu")
    description = serializers.CharField(required=False, allow_blank=True, default="")


class BusinessAccountSerializer(serializers.ModelSerializer):
    seller_profile = SellerProfileSerializer(read_only=True)

    class Meta:
        model = BusinessAccount
        fields = (
            "id",
            "legal_name",
            "trade_name",
            "business_type",
            "gstin",
            "pan",
            "status",
            "seller_profile",
            "created_at",
        )
        read_only_fields = ("id", "status", "created_at")


class BusinessMemberSerializer(serializers.ModelSerializer):
    user_email = serializers.EmailField(source="user.email", read_only=True)
    full_name = serializers.CharField(source="user.profile.full_name", read_only=True)

    class Meta:
        model = BusinessMember
        fields = ("id", "user_email", "full_name", "role_title", "permissions_json", "is_active", "created_at")
        read_only_fields = ("id", "user_email", "full_name", "created_at")


class BusinessMemberInviteSerializer(serializers.Serializer):
    email = serializers.EmailField()
    role_title = serializers.ChoiceField(
        choices=[c for c in BusinessMember.MemberRole.choices if c[0] != BusinessMember.MemberRole.OWNER]
    )
    permissions_json = serializers.ListField(child=serializers.CharField(), required=False, default=list)


class SellerDocumentSerializer(serializers.ModelSerializer):
    ALLOWED_EXTENSIONS = (".pdf", ".jpg", ".jpeg", ".png", ".webp")

    class Meta:
        model = SellerDocument
        fields = (
            "id",
            "document_type",
            "document_number_masked",
            "file_key",
            "review_status",
            "rejection_reason",
            "created_at",
        )
        read_only_fields = ("id", "review_status", "rejection_reason", "created_at")

    def validate_file_key(self, value):
        lower = value.lower().strip()
        if not any(lower.endswith(ext) for ext in self.ALLOWED_EXTENSIONS):
            raise serializers.ValidationError("Only PDF, JPG, PNG, or WEBP files are permitted.")
        return value.strip()


class SellerVerificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = SellerVerification
        fields = ("id", "status", "notes", "reviewed_at", "created_at")


class SellerVerifyActionSerializer(serializers.Serializer):
    status = serializers.ChoiceField(
        choices=[
            SellerProfile.VerificationStatus.VERIFIED,
            SellerProfile.VerificationStatus.REJECTED,
            SellerProfile.VerificationStatus.SUSPENDED,
        ]
    )
    notes = serializers.CharField(required=False, allow_blank=True, default="")


class SellerSubscriptionSerializer(serializers.ModelSerializer):
    class Meta:
        model = SellerSubscription
        fields = ("id", "plan_tier", "monthly_fee", "commission_discount_pct", "status", "starts_at", "ends_at")
