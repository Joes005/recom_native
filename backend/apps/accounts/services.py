import secrets
from django.core.cache import cache
from django.db import transaction
from django.utils import timezone
from rest_framework.exceptions import ValidationError
from .models import Role, User, UserAddress, UserProfile, UserRole, UserVerification

OTP_TTL_SECONDS = 300


@transaction.atomic
def register_user(*, email, password, full_name="", phone=None):
    """Create a new user, profile, and assign the default CUSTOMER role."""
    user = User.objects.create_user(email=email, password=password, phone=phone)
    UserProfile.objects.create(user=user, full_name=full_name)

    customer_role, _ = Role.objects.get_or_create(
        code="CUSTOMER",
        defaults={"name": "Customer", "description": "Standard marketplace buyer account"},
    )
    UserRole.objects.get_or_create(user=user, role=customer_role)
    return user


def issue_otp(*, user, verification_type):
    """Generate a 6-digit OTP stored in cache with a 5-minute TTL."""
    otp_code = f"{secrets.randbelow(1000000):06d}"
    cache_key = f"otp:{verification_type}:{user.id}"
    cache.set(cache_key, otp_code, timeout=OTP_TTL_SECONDS)

    UserVerification.objects.update_or_create(
        user=user,
        verification_type=verification_type,
        status=UserVerification.Status.PENDING,
        defaults={"metadata": {"channel": verification_type}},
    )
    return otp_code


@transaction.atomic
def verify_otp(*, user, verification_type, code):
    """Validate OTP and mark the corresponding verification flag on User."""
    cache_key = f"otp:{verification_type}:{user.id}"
    expected_code = cache.get(cache_key)
    if not expected_code or not secrets.compare_digest(str(expected_code), str(code)):
        raise ValidationError({"code": "Invalid or expired OTP."})

    cache.delete(cache_key)
    now = timezone.now()

    UserVerification.objects.filter(
        user=user,
        verification_type=verification_type,
        status=UserVerification.Status.PENDING,
    ).update(status=UserVerification.Status.VERIFIED, verified_at=now)

    if verification_type == UserVerification.VerificationType.EMAIL:
        user.is_email_verified = True
        user.save(update_fields=["is_email_verified", "updated_at"])
    elif verification_type == UserVerification.VerificationType.MOBILE:
        user.is_phone_verified = True
        user.save(update_fields=["is_phone_verified", "updated_at"])

    return user


@transaction.atomic
def set_default_address(*, user, address):
    """Ensure only one address is marked default for a user."""
    UserAddress.objects.filter(user=user, is_default=True).exclude(id=address.id).update(is_default=False)
    if not address.is_default:
        address.is_default = True
        address.save(update_fields=["is_default", "updated_at"])
    return address
