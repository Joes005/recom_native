from django.contrib.auth import authenticate
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers
from rest_framework_simplejwt.tokens import RefreshToken
from .models import User, UserAddress, UserProfile, UserVerification


class UserProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserProfile
        fields = ("full_name", "avatar_key", "preferred_language", "date_of_birth")


class UserSerializer(serializers.ModelSerializer):
    profile = UserProfileSerializer(read_only=True)
    roles = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = (
            "id",
            "email",
            "phone",
            "is_email_verified",
            "is_phone_verified",
            "roles",
            "profile",
            "created_at",
        )
        read_only_fields = ("id", "is_email_verified", "is_phone_verified", "roles", "created_at")

    def get_roles(self, obj):
        return obj.get_role_codes()


class RegisterSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, min_length=8)
    full_name = serializers.CharField(max_length=150, required=False, allow_blank=True, default="")
    phone = serializers.CharField(max_length=15, required=False, allow_null=True, allow_blank=True)

    def validate_email(self, value):
        normalized = value.strip().lower()
        if User.objects.filter(email__iexact=normalized).exists():
            raise serializers.ValidationError("An account with this email already exists.")
        return normalized

    def validate_phone(self, value):
        if not value:
            return None
        cleaned = value.strip()
        if User.objects.filter(phone=cleaned).exists():
            raise serializers.ValidationError("An account with this phone number already exists.")
        return cleaned

    def validate_password(self, value):
        validate_password(value)
        return value


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        email = attrs.get("email", "").strip().lower()
        password = attrs.get("password")
        user = authenticate(email=email, password=password)
        if not user:
            raise serializers.ValidationError("Invalid email or password.")
        if not user.is_active:
            raise serializers.ValidationError("This account is disabled.")
        refresh = RefreshToken.for_user(user)
        return {
            "user": user,
            "access": str(refresh.access_token),
            "refresh": str(refresh),
        }


class LogoutSerializer(serializers.Serializer):
    refresh = serializers.CharField()


class OTPSendSerializer(serializers.Serializer):
    verification_type = serializers.ChoiceField(
        choices=[UserVerification.VerificationType.EMAIL, UserVerification.VerificationType.MOBILE]
    )


class OTPVerifySerializer(serializers.Serializer):
    verification_type = serializers.ChoiceField(
        choices=[UserVerification.VerificationType.EMAIL, UserVerification.VerificationType.MOBILE]
    )
    code = serializers.CharField(min_length=6, max_length=6)


class UserMeUpdateSerializer(serializers.Serializer):
    phone = serializers.CharField(max_length=15, required=False, allow_null=True, allow_blank=True)
    full_name = serializers.CharField(max_length=150, required=False, allow_blank=True)
    preferred_language = serializers.CharField(max_length=10, required=False)
    date_of_birth = serializers.DateField(required=False, allow_null=True)


class UserAddressSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserAddress
        fields = (
            "id",
            "label",
            "recipient_name",
            "phone",
            "line1",
            "line2",
            "landmark",
            "city",
            "district",
            "state",
            "postal_code",
            "country",
            "is_default",
            "created_at",
        )
        read_only_fields = ("id", "created_at")


class UserVerificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserVerification
        fields = ("id", "verification_type", "status", "verified_at", "created_at")
