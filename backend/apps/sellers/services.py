from decimal import Decimal
from django.contrib.auth import get_user_model
from django.db import transaction
from django.utils import timezone
from django.utils.text import slugify
from rest_framework.exceptions import PermissionDenied, ValidationError
from apps.accounts.models import Role, UserRole
from .models import (
    BusinessAccount,
    BusinessMember,
    SellerDocument,
    SellerProfile,
    SellerStore,
    SellerSubscription,
    SellerVerification,
)

User = get_user_model()


def _assign_role(user, role_code, role_name):
    role, _ = Role.objects.get_or_create(code=role_code, defaults={"name": role_name})
    UserRole.objects.get_or_create(user=user, role=role)


def _unique_store_slug(name):
    base = slugify(name) or "store"
    slug = base
    counter = 1
    while SellerStore.objects.filter(slug=slug).exists():
        slug = f"{base}-{counter}"
        counter += 1
    return slug


def get_seller_for_user(user):
    """Return SellerProfile for an individual seller or active business member."""
    if hasattr(user, "seller_profile"):
        return user.seller_profile
    membership = (
        BusinessMember.objects.select_related("business__seller_profile")
        .filter(user=user, is_active=True)
        .first()
    )
    if membership and hasattr(membership.business, "seller_profile"):
        return membership.business.seller_profile
    return None


@transaction.atomic
def register_individual_seller(*, user, display_name, city="", state="Tamil Nadu"):
    if get_seller_for_user(user) is not None:
        raise ValidationError("User already has an active seller or business profile.")

    seller = SellerProfile.objects.create(
        user=user,
        seller_type=SellerProfile.SellerType.INDIVIDUAL,
        display_name=display_name,
        city=city,
        state=state,
        verification_status=SellerProfile.VerificationStatus.PENDING,
    )
    SellerSubscription.objects.create(
        seller=seller,
        plan_tier=SellerSubscription.PlanTier.FREE,
        monthly_fee=Decimal("0.00"),
        starts_at=timezone.now(),
    )
    _assign_role(user, "INDIVIDUAL_SELLER", "Individual Seller")
    return seller


@transaction.atomic
def register_business_seller(
    *, user, legal_name, trade_name="", business_type="RESELLER", gstin=None, pan="", store_name="", city="", state="Tamil Nadu", description=""
):
    if get_seller_for_user(user) is not None:
        raise ValidationError("User already has an active seller or business profile.")

    business = BusinessAccount.objects.create(
        owner=user,
        legal_name=legal_name,
        trade_name=trade_name or legal_name,
        business_type=business_type,
        gstin=gstin or None,
        pan=pan,
    )
    BusinessMember.objects.create(
        business=business,
        user=user,
        role_title=BusinessMember.MemberRole.OWNER,
        permissions_json=["*"],
    )
    seller = SellerProfile.objects.create(
        business=business,
        seller_type=SellerProfile.SellerType.BUSINESS,
        display_name=trade_name or legal_name,
        city=city,
        state=state,
        verification_status=SellerProfile.VerificationStatus.PENDING,
    )
    final_store_name = store_name or trade_name or legal_name
    SellerStore.objects.create(
        seller=seller,
        store_name=final_store_name,
        slug=_unique_store_slug(final_store_name),
        city=city,
        state=state,
        description=description,
    )
    SellerSubscription.objects.create(
        seller=seller,
        plan_tier=SellerSubscription.PlanTier.FREE,
        monthly_fee=Decimal("0.00"),
        starts_at=timezone.now(),
    )
    _assign_role(user, "BUSINESS_SELLER", "Business Seller")
    return business


@transaction.atomic
def add_business_member(*, actor, business, email, role_title, permissions_json=None):
    actor_member = BusinessMember.objects.filter(business=business, user=actor, is_active=True).first()
    if not actor_member or actor_member.role_title not in (
        BusinessMember.MemberRole.OWNER,
        BusinessMember.MemberRole.MANAGER,
    ):
        raise PermissionDenied("Only business owners or managers can add team members.")

    target_user = User.objects.filter(email__iexact=email).first()
    if not target_user:
        raise ValidationError({"email": "No registered user found with this email."})

    if BusinessMember.objects.filter(business=business, user=target_user).exists():
        raise ValidationError({"email": "User is already a member of this business."})

    member = BusinessMember.objects.create(
        business=business,
        user=target_user,
        role_title=role_title,
        permissions_json=permissions_json or [],
    )
    _assign_role(target_user, "BUSINESS_SELLER", "Business Seller")
    return member


@transaction.atomic
def review_seller_verification(*, seller, reviewer, status_value, notes=""):
    seller.verification_status = status_value
    seller.save(update_fields=["verification_status", "updated_at"])

    if seller.business:
        biz_status = (
            BusinessAccount.Status.VERIFIED
            if status_value == SellerProfile.VerificationStatus.VERIFIED
            else BusinessAccount.Status.REJECTED
            if status_value == SellerProfile.VerificationStatus.REJECTED
            else BusinessAccount.Status.PENDING
        )
        seller.business.status = biz_status
        seller.business.save(update_fields=["status", "updated_at"])

    if status_value == SellerProfile.VerificationStatus.VERIFIED:
        seller.documents.filter(review_status=SellerDocument.ReviewStatus.PENDING).update(
            review_status=SellerDocument.ReviewStatus.APPROVED
        )

    return SellerVerification.objects.create(
        seller=seller,
        reviewed_by=reviewer,
        status=status_value,
        notes=notes,
        reviewed_at=timezone.now(),
    )
