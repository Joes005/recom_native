from decimal import Decimal
from django.conf import settings
from django.db import models
from core.models import UUIDTimeStampedModel
from apps.catalog.models import Product


class Inspector(UUIDTimeStampedModel):
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="inspector_profile")
    employee_code = models.CharField(max_length=40, unique=True)
    service_pincodes = models.JSONField(default=list, blank=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = "inspections_inspectors"

    def __str__(self):
        return f"Inspector({self.employee_code})"


class InspectionRequest(UUIDTimeStampedModel):
    class Status(models.TextChoices):
        REQUESTED = "REQUESTED", "Requested"
        SCHEDULED = "SCHEDULED", "Scheduled"
        IN_PROGRESS = "IN_PROGRESS", "In Progress"
        COMPLETED = "COMPLETED", "Completed"
        CANCELLED = "CANCELLED", "Cancelled"

    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name="inspection_requests")
    seller = models.ForeignKey("sellers.SellerProfile", on_delete=models.CASCADE, related_name="inspection_requests")
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.REQUESTED, db_index=True)
    fee_amount = models.DecimalField(max_digits=10, decimal_places=2, default=Decimal("0.00"))
    scheduled_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = "inspections_requests"
        ordering = ["-created_at"]


class InspectionAssignment(UUIDTimeStampedModel):
    request = models.OneToOneField(InspectionRequest, on_delete=models.CASCADE, related_name="assignment")
    inspector = models.ForeignKey(Inspector, on_delete=models.PROTECT, related_name="assignments")
    assigned_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True
    )
    assigned_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "inspections_assignments"


class InspectionChecklist(UUIDTimeStampedModel):
    category = models.OneToOneField(
        "catalog.Category", on_delete=models.CASCADE, related_name="inspection_checklist"
    )
    title = models.CharField(max_length=150)
    checklist_schema = models.JSONField(default=list)

    class Meta:
        db_table = "inspections_checklists"


class InspectionResult(UUIDTimeStampedModel):
    assignment = models.OneToOneField(InspectionAssignment, on_delete=models.CASCADE, related_name="result")
    checklist = models.ForeignKey(
        InspectionChecklist, on_delete=models.SET_NULL, null=True, blank=True
    )
    checklist_answers = models.JSONField(default=dict)
    defects_found = models.JSONField(default=list, blank=True)
    recommended_grade = models.CharField(max_length=10, choices=Product.ConditionGrade.choices)
    summary_notes = models.TextField(blank=True)
    submitted_at = models.DateTimeField()

    class Meta:
        db_table = "inspections_results"


class InspectionMedia(UUIDTimeStampedModel):
    result = models.ForeignKey(InspectionResult, on_delete=models.CASCADE, related_name="media")
    media_key = models.CharField(max_length=500)
    media_type = models.CharField(max_length=20, default="PHOTO")
    caption = models.CharField(max_length=200, blank=True)

    class Meta:
        db_table = "inspections_media"
