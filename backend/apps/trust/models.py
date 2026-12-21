from django.conf import settings
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models
from core.models import UUIDTimeStampedModel


class Review(UUIDTimeStampedModel):
    order_item = models.OneToOneField("orders.OrderItem", on_delete=models.CASCADE, related_name="review")
    product = models.ForeignKey("catalog.Product", on_delete=models.CASCADE, related_name="reviews")
    reviewer = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="product_reviews")
    rating = models.PositiveSmallIntegerField(validators=[MinValueValidator(1), MaxValueValidator(5)])
    comment = models.TextField(blank=True)

    class Meta:
        db_table = "trust_reviews"
        ordering = ["-created_at"]


class SellerReview(UUIDTimeStampedModel):
    order = models.OneToOneField("orders.Order", on_delete=models.CASCADE, related_name="seller_review")
    seller = models.ForeignKey("sellers.SellerProfile", on_delete=models.CASCADE, related_name="reviews")
    reviewer = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="seller_reviews_given")
    rating = models.PositiveSmallIntegerField(validators=[MinValueValidator(1), MaxValueValidator(5)])
    comment = models.TextField(blank=True)

    class Meta:
        db_table = "trust_seller_reviews"
        ordering = ["-created_at"]


class Dispute(UUIDTimeStampedModel):
    class Status(models.TextChoices):
        OPEN = "OPEN", "Open"
        UNDER_REVIEW = "UNDER_REVIEW", "Under Review"
        ESCALATED = "ESCALATED", "Escalated"
        RESOLVED = "RESOLVED", "Resolved"
        CLOSED = "CLOSED", "Closed"

    order = models.ForeignKey("orders.Order", on_delete=models.PROTECT, related_name="disputes")
    raised_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="disputes_raised")
    reason = models.CharField(max_length=150)
    description = models.TextField()
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.OPEN, db_index=True)
    resolution_notes = models.TextField(blank=True)
    resolved_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name="disputes_resolved"
    )

    class Meta:
        db_table = "trust_disputes"
        ordering = ["-created_at"]


class DisputeMessage(UUIDTimeStampedModel):
    dispute = models.ForeignKey(Dispute, on_delete=models.CASCADE, related_name="messages")
    sender = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    body = models.TextField()

    class Meta:
        db_table = "trust_dispute_messages"
        ordering = ["created_at"]


class FraudReport(UUIDTimeStampedModel):
    class Status(models.TextChoices):
        OPEN = "OPEN", "Open"
        INVESTIGATING = "INVESTIGATING", "Investigating"
        ACTION_TAKEN = "ACTION_TAKEN", "Action Taken"
        DISMISSED = "DISMISSED", "Dismissed"

    product = models.ForeignKey("catalog.Product", on_delete=models.CASCADE, related_name="fraud_reports")
    reported_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    reason = models.CharField(max_length=150)
    details = models.TextField(blank=True)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.OPEN)

    class Meta:
        db_table = "trust_fraud_reports"
        ordering = ["-created_at"]


class ModerationAction(UUIDTimeStampedModel):
    actor = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="moderation_actions")
    target_type = models.CharField(max_length=50)
    target_id = models.UUIDField()
    action = models.CharField(max_length=50)
    notes = models.TextField(blank=True)

    class Meta:
        db_table = "trust_moderation_actions"
        ordering = ["-created_at"]
