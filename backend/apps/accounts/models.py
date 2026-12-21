import uuid
from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin
from django.core.validators import RegexValidator
from django.db import models
from core.models import TimeStampedModel, UUIDTimeStampedModel


class UserManager(BaseUserManager):
    """Custom manager for email-based authentication."""

    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError("Email address is required.")
        email = self.normalize_email(email)
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault("is_staff", True)
        extra_fields.setdefault("is_superuser", True)
        extra_fields.setdefault("is_active", True)
        if extra_fields.get("is_staff") is not True:
            raise ValueError("Superuser must have is_staff=True.")
        if extra_fields.get("is_superuser") is not True:
            raise ValueError("Superuser must have is_superuser=True.")
        return self.create_user(email, password, **extra_fields)


class User(AbstractBaseUser, PermissionsMixin, TimeStampedModel):
    """Core platform user supporting both buyer and seller capabilities."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    email = models.EmailField(unique=True, db_index=True)
    phone = models.CharField(
        max_length=15,
        unique=True,
        null=True,
        blank=True,
        db_index=True,
        validators=[RegexValidator(r"^\+?[1-9]\d{9,14}$", "Enter a valid phone number.")],
    )
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)
    is_email_verified = models.BooleanField(default=False)
    is_phone_verified = models.BooleanField(default=False)

    objects = UserManager()

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = []

    class Meta:
        db_table = "accounts_users"
        ordering = ["-created_at"]

    def __str__(self):
        return self.email

    def get_role_codes(self):
        return list(self.user_roles.values_list("role__code", flat=True))

    def has_any_role(self, role_codes):
        return self.user_roles.filter(role__code__in=role_codes).exists()


class UserProfile(UUIDTimeStampedModel):
    """Extended profile details for a user."""

    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name="profile")
    full_name = models.CharField(max_length=150, blank=True)
    avatar_key = models.CharField(max_length=500, blank=True)
    preferred_language = models.CharField(max_length=10, default="en")
    date_of_birth = models.DateField(null=True, blank=True)

    class Meta:
        db_table = "accounts_user_profiles"

    def __str__(self):
        return f"Profile({self.user.email})"


class UserAddress(UUIDTimeStampedModel):
    """Saved shipping and billing addresses for a user."""

    class AddressType(models.TextChoices):
        HOME = "HOME", "Home"
        WORK = "WORK", "Work"
        OTHER = "OTHER", "Other"

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="addresses")
    label = models.CharField(max_length=20, choices=AddressType.choices, default=AddressType.HOME)
    recipient_name = models.CharField(max_length=150)
    phone = models.CharField(max_length=15)
    line1 = models.CharField(max_length=255)
    line2 = models.CharField(max_length=255, blank=True)
    landmark = models.CharField(max_length=255, blank=True)
    city = models.CharField(max_length=100)
    district = models.CharField(max_length=100, blank=True)
    state = models.CharField(max_length=100, default="Tamil Nadu")
    postal_code = models.CharField(max_length=12, db_index=True)
    country = models.CharField(max_length=2, default="IN")
    is_default = models.BooleanField(default=False)

    class Meta:
        db_table = "accounts_user_addresses"
        ordering = ["-is_default", "-created_at"]

    def __str__(self):
        return f"{self.recipient_name} - {self.city} ({self.postal_code})"


class Role(UUIDTimeStampedModel):
    """Platform RBAC role (e.g. CUSTOMER, INDIVIDUAL_SELLER, BUSINESS_SELLER, ADMIN)."""

    code = models.CharField(max_length=50, unique=True, db_index=True)
    name = models.CharField(max_length=100)
    description = models.TextField(blank=True)

    class Meta:
        db_table = "accounts_roles"
        ordering = ["code"]

    def __str__(self):
        return self.code


class Permission(UUIDTimeStampedModel):
    """Granular capability permission."""

    code = models.CharField(max_length=100, unique=True, db_index=True)
    name = models.CharField(max_length=150)
    module = models.CharField(max_length=50, db_index=True)

    class Meta:
        db_table = "accounts_permissions"
        ordering = ["module", "code"]

    def __str__(self):
        return self.code


class UserRole(UUIDTimeStampedModel):
    """Many-to-many assignment between User and Role."""

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="user_roles")
    role = models.ForeignKey(Role, on_delete=models.CASCADE, related_name="role_users")
    assigned_by = models.ForeignKey(
        User, on_delete=models.SET_NULL, null=True, blank=True, related_name="assigned_roles"
    )

    class Meta:
        db_table = "accounts_user_roles"
        constraints = [
            models.UniqueConstraint(fields=["user", "role"], name="uniq_user_role"),
        ]


class RolePermission(UUIDTimeStampedModel):
    """Many-to-many mapping between Role and Permission."""

    role = models.ForeignKey(Role, on_delete=models.CASCADE, related_name="role_permissions")
    permission = models.ForeignKey(Permission, on_delete=models.CASCADE, related_name="permission_roles")

    class Meta:
        db_table = "accounts_role_permissions"
        constraints = [
            models.UniqueConstraint(fields=["role", "permission"], name="uniq_role_permission"),
        ]


class UserVerification(UUIDTimeStampedModel):
    """Tracks email, mobile OTP, and identity verification state."""

    class VerificationType(models.TextChoices):
        EMAIL = "EMAIL", "Email"
        MOBILE = "MOBILE", "Mobile"
        IDENTITY = "IDENTITY", "Identity"

    class Status(models.TextChoices):
        PENDING = "PENDING", "Pending"
        VERIFIED = "VERIFIED", "Verified"
        REJECTED = "REJECTED", "Rejected"

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="verifications")
    verification_type = models.CharField(max_length=20, choices=VerificationType.choices)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PENDING)
    verified_at = models.DateTimeField(null=True, blank=True)
    metadata = models.JSONField(default=dict, blank=True)

    class Meta:
        db_table = "accounts_user_verifications"
        indexes = [
            models.Index(fields=["user", "verification_type", "status"]),
        ]
