import uuid
from django.shortcuts import get_object_or_404
from rest_framework import generics, permissions, status
from rest_framework.views import APIView
from core.responses import success_response
from .models import Notification, NotificationPreference, SupportMessage, SupportTicket
from .serializers import (
    NotificationPreferenceSerializer,
    NotificationSerializer,
    SupportMessageSerializer,
    SupportTicketSerializer,
)


class NotificationListView(generics.ListAPIView):
    serializer_class = NotificationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Notification.objects.filter(user=self.request.user)


class NotificationMarkReadView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def patch(self, request, pk):
        notif = get_object_or_404(Notification, pk=pk, user=request.user)
        notif.is_read = True
        notif.save(update_fields=["is_read", "updated_at"])
        return success_response(data=NotificationSerializer(notif).data)


class NotificationPreferenceView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        pref, _ = NotificationPreference.objects.get_or_create(user=request.user)
        return success_response(data=NotificationPreferenceSerializer(pref).data)

    def patch(self, request):
        pref, _ = NotificationPreference.objects.get_or_create(user=request.user)
        serializer = NotificationPreferenceSerializer(pref, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return success_response(data=serializer.data)


class SupportTicketListCreateView(generics.ListCreateAPIView):
    serializer_class = SupportTicketSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        if self.request.user.has_any_role(("SUPPORT", "ADMIN", "SUPER_ADMIN")):
            return SupportTicket.objects.prefetch_related("messages__sender")
        return SupportTicket.objects.filter(user=self.request.user).prefetch_related("messages__sender")

    def perform_create(self, serializer):
        ticket_num = f"TKT-{uuid.uuid4().hex[:8].upper()}"
        serializer.save(user=self.request.user, ticket_number=ticket_num)


class SupportTicketMessageCreateView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        ticket = get_object_or_404(SupportTicket, pk=pk)
        msg = SupportMessage.objects.create(ticket=ticket, sender=request.user, body=request.data.get("body", ""))
        return success_response(data=SupportMessageSerializer(msg).data, http_status=status.HTTP_201_CREATED)
