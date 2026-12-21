import uuid
from django.db.models import Q
from django.shortcuts import get_object_or_404
from rest_framework import generics, permissions, status
from rest_framework.exceptions import PermissionDenied
from rest_framework.views import APIView
from core.responses import success_response
from apps.catalog.models import Product
from apps.sellers.services import get_seller_for_user
from .models import Conversation, Message, Notification, NotificationPreference, SupportMessage, SupportTicket
from .serializers import (
    ConversationSerializer,
    MessageSerializer,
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


class ConversationListView(generics.ListAPIView):
    serializer_class = ConversationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        seller = get_seller_for_user(self.request.user)
        q = Q(buyer=self.request.user)
        if seller:
            q |= Q(seller=seller)
        return Conversation.objects.filter(q).select_related("product", "seller").prefetch_related("messages__sender")


class ConversationStartView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        product = get_object_or_404(Product.objects.select_related("seller"), pk=request.data.get("product_id"))
        conv, _ = Conversation.objects.get_or_create(
            product=product,
            buyer=request.user,
            defaults={"seller": product.seller},
        )
        body = (request.data.get("body") or "").strip()
        if body:
            Message.objects.create(conversation=conv, sender=request.user, body=body)
        return success_response(data=ConversationSerializer(conv).data, http_status=status.HTTP_201_CREATED)


class ConversationMessageCreateView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        conv = get_object_or_404(Conversation.objects.select_related("seller"), pk=pk)
        seller = get_seller_for_user(request.user)
        is_participant = conv.buyer_id == request.user.id or (seller and conv.seller_id == seller.id)
        if not is_participant:
            raise PermissionDenied("Not authorized for this conversation.")
        msg = Message.objects.create(conversation=conv, sender=request.user, body=request.data.get("body", ""))
        return success_response(data=MessageSerializer(msg).data, http_status=status.HTTP_201_CREATED)
