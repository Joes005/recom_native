from django.shortcuts import get_object_or_404
from rest_framework import generics, permissions, status
from rest_framework.exceptions import PermissionDenied
from rest_framework.views import APIView
from core.permissions import HasAnyRole
from core.responses import success_response
from apps.catalog.models import Product
from apps.sellers.services import get_seller_for_user
from .models import InspectionAssignment, InspectionRequest, InspectionResult, Inspector
from .serializers import (
    AssignInspectorSerializer,
    InspectionAssignmentSerializer,
    InspectionRequestSerializer,
    InspectionResultSerializer,
    SubmitInspectionResultSerializer,
)
from .services import assign_inspector, submit_inspection_result


class InspectionRequestListCreateView(generics.ListCreateAPIView):
    serializer_class = InspectionRequestSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        if self.request.user.has_any_role(("OPERATIONS", "ADMIN", "SUPER_ADMIN")):
            return InspectionRequest.objects.select_related("product")
        seller = get_seller_for_user(self.request.user)
        if not seller:
            return InspectionRequest.objects.none()
        return InspectionRequest.objects.select_related("product").filter(seller=seller)

    def perform_create(self, serializer):
        seller = get_seller_for_user(self.request.user)
        product = serializer.validated_data["product"]
        if not seller or product.seller_id != seller.id:
            raise PermissionDenied("You can only request inspections for your own products.")
        serializer.save(seller=seller)


class AssignInspectorView(APIView):
    permission_classes = [HasAnyRole]
    required_roles = ("OPERATIONS", "ADMIN", "SUPER_ADMIN")

    def post(self, request, pk):
        req = get_object_or_404(InspectionRequest, pk=pk)
        serializer = AssignInspectorSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        inspector = get_object_or_404(Inspector, pk=serializer.validated_data["inspector_id"], is_active=True)
        assignment = assign_inspector(inspection_request=req, inspector=inspector, assigned_by=request.user)
        return success_response(data=InspectionAssignmentSerializer(assignment).data)


class InspectorAssignmentListView(generics.ListAPIView):
    serializer_class = InspectionAssignmentSerializer
    permission_classes = [HasAnyRole]
    required_roles = ("INSPECTOR", "ADMIN", "SUPER_ADMIN")

    def get_queryset(self):
        if self.request.user.has_any_role(("ADMIN", "SUPER_ADMIN")):
            return InspectionAssignment.objects.select_related("request__product", "result")
        return InspectionAssignment.objects.select_related("request__product", "result").filter(
            inspector__user=self.request.user
        )


class SubmitInspectionResultView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        assignment = get_object_or_404(InspectionAssignment.objects.select_related("inspector", "request__product"), pk=pk)
        serializer = SubmitInspectionResultSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        result = submit_inspection_result(assignment=assignment, actor=request.user, **serializer.validated_data)
        return success_response(data=InspectionResultSerializer(result).data, http_status=status.HTTP_201_CREATED)


class ProductInspectionReportView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request, product_id):
        product = get_object_or_404(Product, pk=product_id)
        result = (
            InspectionResult.objects.filter(assignment__request__product=product)
            .order_by("-submitted_at")
            .first()
        )
        if not result:
            return success_response(data={"is_inspected": False, "report": None})
        return success_response(data={"is_inspected": True, "report": InspectionResultSerializer(result).data})
