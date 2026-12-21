from rest_framework import serializers
from .models import Conversation, Message, Notification, NotificationPreference, SupportMessage, SupportTicket


class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = ("id", "channel", "title", "body", "is_read", "created_at")


class NotificationPreferenceSerializer(serializers.ModelSerializer):
    class Meta:
        model = NotificationPreference
        fields = ("email_enabled", "sms_enabled", "in_app_enabled")


class SupportMessageSerializer(serializers.ModelSerializer):
    sender_email = serializers.EmailField(source="sender.email", read_only=True)

    class Meta:
        model = SupportMessage
        fields = ("id", "sender_email", "body", "created_at")


class SupportTicketSerializer(serializers.ModelSerializer):
    messages = SupportMessageSerializer(many=True, read_only=True)

    class Meta:
        model = SupportTicket
        fields = (
            "id",
            "ticket_number",
            "subject",
            "category",
            "priority",
            "status",
            "messages",
            "created_at",
        )
        read_only_fields = ("id", "ticket_number", "status", "created_at")


class MessageSerializer(serializers.ModelSerializer):
    sender_email = serializers.EmailField(source="sender.email", read_only=True)

    class Meta:
        model = Message
        fields = ("id", "sender_email", "body", "is_read", "created_at")


class ConversationSerializer(serializers.ModelSerializer):
    product_title = serializers.CharField(source="product.title", read_only=True)
    seller_name = serializers.CharField(source="seller.display_name", read_only=True)
    messages = MessageSerializer(many=True, read_only=True)

    class Meta:
        model = Conversation
        fields = ("id", "product", "product_title", "seller_name", "messages", "created_at")
