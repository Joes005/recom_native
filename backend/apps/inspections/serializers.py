from rest_framework import serializers
from .models import (
    InspectionAssignment,
    InspectionMedia,
    InspectionRequest,
    InspectionResult,
    Inspector,
)


class InspectionMediaSerializer(serializers.ModelSerializer):
    class Meta:
        model = InspectionMedia
        fields = ("id", "media_key", "media_type", "caption")


class InspectionResultSerializer(serializers.ModelSerializer):
    media = InspectionMediaSerializer(many=True, read_only=True)

    class Meta:
        model = InspectionResult
        fields = (
            "id",
            "checklist_answers",
            "defects_found",
            "recommended_grade",
            "summary_notes",
            "media",
            "submitted_at",
        )


class InspectionRequestSerializer(serializers.ModelSerializer):
    product_title = serializers.CharField(source="product.title", read_only=True)

    class Meta:
        model = InspectionRequest
        fields = ("id", "product", "product_title", "status", "fee_amount", "scheduled_at", "created_at")
        read_only_fields = ("id", "status", "fee_amount", "created_at")


class InspectionAssignmentSerializer(serializers.ModelSerializer):
    product_title = serializers.CharField(source="request.product.title", read_only=True)
    request_status = serializers.CharField(source="request.status", read_only=True)
    result = InspectionResultSerializer(read_only=True)

    class Meta:
        model = InspectionAssignment
        fields = ("id", "request", "product_title", "request_status", "inspector", "assigned_at", "result")


class AssignInspectorSerializer(serializers.Serializer):
    inspector_id = serializers.UUIDField()


class SubmitInspectionResultSerializer(serializers.Serializer):
    checklist_answers = serializers.DictField(default=dict)
    defects_found = serializers.ListField(child=serializers.CharField(), required=False, default=list)
    recommended_grade = serializers.ChoiceField(choices=["A", "B", "C", "D", "PARTS"])
    summary_notes = serializers.CharField(required=False, allow_blank=True, default="")
    media_items = InspectionMediaSerializer(many=True, required=False, default=list)
