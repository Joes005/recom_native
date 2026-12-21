from django.db import transaction
from django.utils import timezone
from rest_framework.exceptions import PermissionDenied, ValidationError
from apps.catalog.models import ProductConditionReport
from .models import InspectionAssignment, InspectionMedia, InspectionRequest, InspectionResult


@transaction.atomic
def assign_inspector(*, inspection_request, inspector, assigned_by):
    if inspection_request.status not in (
        InspectionRequest.Status.REQUESTED,
        InspectionRequest.Status.SCHEDULED,
    ):
        raise ValidationError({"status": "Inspection request cannot be assigned in its current state."})

    assignment, _ = InspectionAssignment.objects.update_or_create(
        request=inspection_request,
        defaults={"inspector": inspector, "assigned_by": assigned_by},
    )
    inspection_request.status = InspectionRequest.Status.SCHEDULED
    inspection_request.save(update_fields=["status", "updated_at"])
    return assignment


@transaction.atomic
def submit_inspection_result(
    *, assignment, actor, checklist_answers, defects_found, recommended_grade, summary_notes="", media_items=None
):
    if assignment.inspector.user_id != actor.id:
        raise PermissionDenied("Only the assigned inspector can submit this inspection report.")

    if hasattr(assignment, "result"):
        raise ValidationError("Inspection result has already been submitted.")

    result = InspectionResult.objects.create(
        assignment=assignment,
        checklist_answers=checklist_answers,
        defects_found=defects_found,
        recommended_grade=recommended_grade,
        summary_notes=summary_notes,
        submitted_at=timezone.now(),
    )

    for m in media_items or []:
        InspectionMedia.objects.create(
            result=result,
            media_key=m["media_key"],
            media_type=m.get("media_type", "PHOTO"),
            caption=m.get("caption", ""),
        )

    req = assignment.request
    req.status = InspectionRequest.Status.COMPLETED
    req.save(update_fields=["status", "updated_at"])

    product = req.product
    product.is_inspected = True
    product.condition_grade = recommended_grade
    product.save(update_fields=["is_inspected", "condition_grade", "updated_at"])

    ProductConditionReport.objects.create(
        product=product,
        assigned_grade=recommended_grade,
        notes=summary_notes,
        is_inspector_verified=True,
    )
    return result
