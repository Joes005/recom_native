from decimal import Decimal
from django.conf import settings
from django.core.validators import RegexValidator
from django.db import models
from core.models import UUIDTimeStampedModel


class BusinessAccount(UUIDTimeStampedModel):
    """Registered B2C business entity (reseller, refurbisher, or retailer)."""

    class BusinessType(models.TextChoices):
        RESELLER = "RESELLER", "Reseller"
        REFURBISHER = "REFURBISHER", "Refurbisher"
        RETAILER = "RETAILER", "Retailer"

    class Status(models.TextChoices):
        PENDING = "PENDING", "Pending Verification"
        VERIFIED = "VERIFIED", "Verified"
        SUSPENDED = "SUSPENDED", "Suspended"
        REJECTED = "REJECTED", "Rejected"

    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="owned_businesses"
    )
    legal_name = models.CharField(max_length=200)
    trade_name = models.CharField(max_length=200, blank=True)
    business_type = models.CharField(
        max_length=20, choices=BusinessType.choices, default=BusinessType.RESELLER
    )
    gstin = models.CharField(
        max_length=15,
        unique=True,
        null=True,
        blank=True,
        validators=[
            RegexValidator(
                r"^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$",
                "Enter a valid 15-character Indian GSTIN.",
            )
        ],
    )
    pan = models.CharField(
        max_length=10,
        blank=True,
        validators=[RegexValidator(r"^[A-Z]{5}[0-9]{4}[A-Z]{1}$", "Enter a valid 10-character PAN.")],
    )
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PENDING, db_index=True)

    class Meta:
        db_table = "sellers_business_accounts"
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.legal_name} ({self.business_type})"


class BusinessMember(UUIDTimeStampedModel):
    """Employee or manager belonging to a BusinessAccount with scoped permissions."""

    class MemberRole(models.TextChoices):
        OWNER = "OWNER", "Owner"
        MANAGER = "MANAGER", "Store Manager"
        INVENTORY = "INVENTORY", "Inventory Staff"
        ORDERS = "ORDERS", "Order Fulfillment"
        FINANCE = "FINANCE", "Finance Viewer"

    business = models.ForeignKey(BusinessAccount, on_delete=models.CASCADE, related_name="members")
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="business_memberships"
    )
    role_title = models.CharField(max_length=20, choices=MemberRole.choices, default=MemberRole.INVENTORY)
    permissions_json = models.JSONField(default=list, blank=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = "sellers_business_members"
        constraints = [
            models.UniqueConstraint(fields=["business", "user"], name="uniq_business_member"),
        ]

    def __str__(self):
        return f"{self.user.email} @ {self.business.legal_name} ({self.role_title})"


class SellerProfile(UUIDTimeStampedModel):
    """Unified seller identity for both C2C Individual and B2C Business sellers."""

    class SellerType(models.TextChoices):
        INDIVIDUAL = "INDIVIDUAL", "Individual (C2C)"
        BUSINESS = "BUSINESS", "Business (B2C)"

    class VerificationStatus(models.TextChoices):
        UNVERIFIED = "UNVERIFIED", "Unverified"
        PENDING = "PENDING", "Pending Review"
        VERIFIED = "VERIFIED", "Verified"
        REJECTED = "REJECTED", "Rejected"
        SUSPENDED = "SUSPENDED", "Suspended"

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        null=True,
        blank=True,
        related_name="seller_profile",
    )
    business = models.OneToOneField(
        BusinessAccount,
        on_delete=models.PROTECT,
        null=True,
        blank=True,
        related_name="seller_profile",
    )
    seller_type = models.CharField(max_length=20, choices=SellerType.choices, db_index=True)
    display_name = models.CharField(max_length=150)
    verification_status = models.CharField(
        max_length=20,
        choices=VerificationStatus.choices,
        default=VerificationStatus.UNVERIFIED,
        db_index=True,
    )
    city = models.CharField(max_length=100, blank=True)
    state = models.CharField(max_length=100, default="Tamil Nadu")
    rating_avg = models.DecimalField(max_digits=3, decimal_places=2, default=Decimal("0.00"))
    total_sales = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = "sellers_profiles"
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.display_name} ({self.seller_type})"


class SellerStore(UUIDTimeStampedModel):
    """Public branded storefront for a seller (primarily B2C, optional for C2C)."""

    seller = models.OneToOneField(SellerProfile, on_delete=models.CASCADE, related_name="store")
    store_name = models.CharField(max_length=150)
    slug = models.SlugField(max_length=160, unique=True, db_index=True)
    logo_key = models.CharField(max_length=500, blank=True)
    banner_key = models.CharField(max_length=500, blank=True)
    description = models.TextField(blank=True)
    city = models.CharField(max_length=100, blank=True)
    state = models.CharField(max_length=100, default="Tamil Nadu")
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = "sellers_stores"

    def __str__(self):
        return self.store_name


class SellerDocument(UUIDTimeStampedModel):
    """Private KYC / business verification document stored in S3."""

    class DocumentType(models.TextChoices):
        AADHAAR = "AADHAAR", "Aadhaar Card"
        PAN = "PAN", "PAN Card"
        GST_CERT = "GST_CERT", "GST Registration Certificate"
        BUSINESS_REG = "BUSINESS_REG", "Business Incorporation / Udyam"
        BANK_PROOF = "BANK_PROOF", "Cancelled Cheque / Bank Proof"

    class ReviewStatus(models.TextChoices):
        PENDING = "PENDING", "Pending"
        APPROVED = "APPROVED", "Approved"
        REJECTED = "REJECTED", "Rejected"

    seller = models.ForeignKey(SellerProfile, on_delete=models.CASCADE, related_name="documents")
    document_type = models.CharField(max_length=30, choices=DocumentType.choices)
    document_number_masked = models.CharField(max_length=50, blank=True)
    file_key = models.CharField(max_length=500)
    review_status = models.CharField(max_length=20, choices=ReviewStatus.choices, default=ReviewStatus.PENDING)
    rejection_reason = models.TextField(blank=True)

    class Meta:
        db_table = "sellers_documents"
        ordering = ["-created_at"]


class SellerVerification(UUIDTimeStampedModel):
    """Audit trail of seller verification reviews (independent of product inspection)."""

    seller = models.ForeignKey(SellerProfile, on_delete=models.CASCADE, related_name="verifications")
    reviewed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name="seller_reviews"
    )
    status = models.CharField(
        max_length=20, choices=SellerProfile.VerificationStatus.choices, default=SellerProfile.VerificationStatus.PENDING
    )
    notes = models.TextField(blank=True)
    reviewed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = "sellers_verifications"
        ordering = ["-created_at"]


class SellerSubscription(UUIDTimeStampedModel):
    """Recurring subscription plan for B2C / power sellers."""

    class PlanTier(models.TextChoices):
        FREE = "FREE", "Starter (Free)"
        GROWTH = "GROWTH", "Growth Business"
        ENTERPRISE = "ENTERPRISE", "Enterprise Refurbisher"

    class Status(models.TextChoices):
        ACTIVE = "ACTIVE", "Active"
        EXPIRED = "EXPIRED", "Expired"
        CANCELLED = "CANCELLED", "Cancelled"

    seller = models.ForeignKey(SellerProfile, on_delete=models.CASCADE, related_name="subscriptions")
    plan_tier = models.CharField(max_length=20, choices=PlanTier.choices, default=PlanTier.FREE)
    monthly_fee = models.DecimalField(max_digits=10, decimal_places=2, default=Decimal("0.00"))
    commission_discount_pct = models.DecimalField(max_digits=5, decimal_places=2, default=Decimal("0.00"))
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.ACTIVE)
    starts_at = models.DateTimeField()
    ends_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = "sellers_subscriptions"
        ordering = ["-starts_at"]
