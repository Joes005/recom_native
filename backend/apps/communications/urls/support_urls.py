from django.urls import path
from apps.communications.views import SupportTicketListCreateView, SupportTicketMessageCreateView

urlpatterns = [
    path("tickets/", SupportTicketListCreateView.as_view(), name="support-ticket-list"),
    path("tickets/<uuid:pk>/messages/", SupportTicketMessageCreateView.as_view(), name="support-ticket-message"),
]
