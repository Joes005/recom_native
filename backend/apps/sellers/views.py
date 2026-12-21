from django.shortcuts import get_object_or_404
from rest_framework import generics, permissions, status, viewsets
from rest_framework.exceptions import NotFound, PermissionDenied
from rest_framework.views import APIView
from core.permissions import HasAnyRole
from core.responses import success_response
from .models import BusinessAccount, BusinessMember, SellerDocument, SellerProfile, SellerStore, SellerSubscription
from .serializers import (
    BusinessAccountSerializer,
    BusinessMemberInviteSerializer,
    BusinessMemberSerializer,
    BusinessRegisterSerializer,
    IndividualSellerRegisterSerializer,
    SellerDocumentSerializer,
    SellerProfileSerializer,
    SellerStorePublicSerializer,
    SellerSubscriptionSerializer,
    SellerVerificationSerializer,
    SellerVerifyActionSerializer,
)
from .services import (
    add_business_member,
    get_seller_for_user,
    register_business_seller,
    register_individual_seller,
    review_seller_verification,
)


class IndividualSellerRegisterView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = IndividualSellerRegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        seller = register_individual_seller(user=request.user, **serializer.validated_data)
        return success_response(data=SellerProfileSerializer(seller).data, http_status=status.HTTP_201_CREATED)


class SellerMeView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        seller = get_seller_for_user(request.user)
        if not seller:
            raise NotFound("No seller profile found for this account.")
        return success_response(data=SellerProfileSerializer(seller).data)

    def patch(self, request):
        seller = get_seller_for_user(request.user)
        if not seller:
            raise NotFound("No seller profile found for this account.")
        serializer = SellerProfileSerializer(seller, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return success_response(data=serializer.data)


class SellerDocumentListCreateView(generics.ListCreateAPIView):
    serializer_class = SellerDocumentSerializer
    permission_classes = [permissions.IsAuthenticated]

    def _get_seller(self):
        seller = get_seller_for_user(self.request.user)
        if not seller:
            raise NotFound("Seller profile required.")
        return seller

    def get_queryset(self):
        return SellerDocument.objects.filter(seller=self._get_seller())

    def perform_create(self, serializer):
        serializer.save(seller=self._get_seller())


class SellerSubscriptionListView(generics.ListAPIView):
    serializer_class = SellerSubscriptionSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        seller = get_seller_for_user(self.request.user)
        if not seller:
            return SellerSubscription.objects.none()
        return SellerSubscription.objects.filter(seller=seller)


class PublicSellerStoreDetailView(generics.RetrieveAPIView):
    serializer_class = SellerStorePublicSerializer
    permission_classes = [permissions.AllowAny]
    lookup_field = "slug"
    queryset = SellerStore.objects.select_related("seller").filter(is_active=True)


class SellerVerifyAdminView(APIView):
    permission_classes = [HasAnyRole]
    required_roles = ("ADMIN", "SUPER_ADMIN", "MODERATOR")

    def post(self, request, pk):
        seller = get_object_or_404(SellerProfile, pk=pk)
        serializer = SellerVerifyActionSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        verification = review_seller_verification(
            seller=seller,
            reviewer=request.user,
            status_value=serializer.validated_data["status"],
            notes=serializer.validated_data["notes"],
        )
        return success_response(data=SellerVerificationSerializer(verification).data)


class BusinessCreateView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = BusinessRegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        business = register_business_seller(user=request.user, **serializer.validated_data)
        return success_response(data=BusinessAccountSerializer(business).data, http_status=status.HTTP_201_CREATED)


class BusinessMeView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def _get_business(self, user):
        membership = BusinessMember.objects.select_related("business").filter(user=user, is_active=True).first()
        if not membership:
            raise NotFound("No active business account found.")
        return membership.business

    def get(self, request):
        business = self._get_business(request.user)
        return success_response(data=BusinessAccountSerializer(business).data)


class BusinessMemberViewSet(viewsets.ModelViewSet):
    serializer_class = BusinessMemberSerializer
    permission_classes = [permissions.IsAuthenticated]

    def _get_business(self):
        membership = BusinessMember.objects.select_related("business").filter(user=self.request.user, is_active=True).first()
        if not membership:
            raise PermissionDenied("You are not a member of any business account.")
        return membership.business

    def get_queryset(self):
        return BusinessMember.objects.select_related("user__profile").filter(business=self._get_business())

    def create(self, request, *args, **kwargs):
        business = self._get_business()
        serializer = BusinessMemberInviteSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        member = add_business_member(actor=request.user, business=business, **serializer.validated_data)
        return success_response(data=BusinessMemberSerializer(member).data, http_status=status.HTTP_201_CREATED)
