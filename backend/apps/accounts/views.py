from django.conf import settings
from rest_framework import generics, permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenRefreshView
from core.responses import error_response, success_response
from .models import UserAddress, UserVerification
from .serializers import (
    LoginSerializer,
    LogoutSerializer,
    OTPSendSerializer,
    OTPVerifySerializer,
    RegisterSerializer,
    UserAddressSerializer,
    UserMeUpdateSerializer,
    UserSerializer,
    UserVerificationSerializer,
)
from .services import issue_otp, register_user, set_default_address, verify_otp


class RegisterView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = register_user(**serializer.validated_data)
        refresh = RefreshToken.for_user(user)
        return success_response(
            data={
                "user": UserSerializer(user).data,
                "tokens": {
                    "access": str(refresh.access_token),
                    "refresh": str(refresh),
                },
            },
            http_status=status.HTTP_201_CREATED,
        )


class LoginView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        validated = serializer.validated_data
        return success_response(
            data={
                "user": UserSerializer(validated["user"]).data,
                "tokens": {
                    "access": validated["access"],
                    "refresh": validated["refresh"],
                },
            }
        )


class CustomTokenRefreshView(TokenRefreshView):
    permission_classes = [permissions.AllowAny]


class LogoutView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = LogoutSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            token = RefreshToken(serializer.validated_data["refresh"])
            token.blacklist()
        except TokenError:
            return error_response("INVALID_TOKEN", "Refresh token is invalid or expired.")
        return success_response(data={"message": "Logged out successfully."})


class OTPSendView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "otp"

    def post(self, request):
        serializer = OTPSendSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        v_type = serializer.validated_data["verification_type"]
        otp_code = issue_otp(user=request.user, verification_type=v_type)
        payload = {"message": f"OTP sent for {v_type.lower()} verification."}
        if settings.DEBUG:
            payload["debug_otp"] = otp_code
        return success_response(data=payload)


class OTPVerifyView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "otp"

    def post(self, request):
        serializer = OTPVerifySerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = verify_otp(
            user=request.user,
            verification_type=serializer.validated_data["verification_type"],
            code=serializer.validated_data["code"],
        )
        return success_response(data={"user": UserSerializer(user).data})


class MeView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        return success_response(data=UserSerializer(request.user).data)

    def patch(self, request):
        serializer = UserMeUpdateSerializer(data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        user = request.user
        profile = user.profile

        if "phone" in data:
            user.phone = data["phone"] or None
            user.save(update_fields=["phone", "updated_at"])

        profile_fields = []
        for field in ("full_name", "preferred_language", "date_of_birth"):
            if field in data:
                setattr(profile, field, data[field])
                profile_fields.append(field)
        if profile_fields:
            profile.save(update_fields=profile_fields + ["updated_at"])

        return success_response(data=UserSerializer(user).data)


class UserAddressViewSet(viewsets.ModelViewSet):
    serializer_class = UserAddressSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return UserAddress.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        address = serializer.save(user=self.request.user)
        if address.is_default or not UserAddress.objects.filter(user=self.request.user).exclude(id=address.id).exists():
            set_default_address(user=self.request.user, address=address)

    @action(detail=True, methods=["post"], url_path="set-default")
    def make_default(self, request, pk=None):
        address = self.get_object()
        set_default_address(user=request.user, address=address)
        return success_response(data=UserAddressSerializer(address).data)


class UserVerificationListView(generics.ListAPIView):
    serializer_class = UserVerificationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return UserVerification.objects.filter(user=self.request.user).order_by("-created_at")
