from rest_framework import serializers
from .models import Dispute, DisputeMessage, FraudReport, Review, SellerReview


class ReviewSerializer(serializers.ModelSerializer):
    reviewer_email = serializers.EmailField(source="reviewer.email", read_only=True)

    class Meta:
        model = Review
        fields = ("id", "order_item", "product", "reviewer_email", "rating", "comment", "created_at")
        read_only_fields = ("id", "product", "reviewer_email", "created_at")


class SellerReviewSerializer(serializers.ModelSerializer):
    class Meta:
        model = SellerReview
        fields = ("id", "order", "seller", "rating", "comment", "created_at")
        read_only_fields = ("id", "created_at")


class DisputeMessageSerializer(serializers.ModelSerializer):
    sender_email = serializers.EmailField(source="sender.email", read_only=True)

    class Meta:
        model = DisputeMessage
        fields = ("id", "sender_email", "body", "created_at")


class DisputeSerializer(serializers.ModelSerializer):
    messages = DisputeMessageSerializer(many=True, read_only=True)

    class Meta:
        model = Dispute
        fields = (
            "id",
            "order",
            "reason",
            "description",
            "status",
            "resolution_notes",
            "messages",
            "created_at",
        )
        read_only_fields = ("id", "status", "resolution_notes", "created_at")


class FraudReportSerializer(serializers.ModelSerializer):
    class Meta:
        model = FraudReport
        fields = ("id", "product", "reason", "details", "status", "created_at")
        read_only_fields = ("id", "status", "created_at")
