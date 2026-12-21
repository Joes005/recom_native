from django.urls import path
from apps.communications.views import (
    ConversationListView,
    ConversationMessageCreateView,
    ConversationStartView,
)

urlpatterns = [
    path("", ConversationListView.as_view(), name="conversation-list"),
    path("start/", ConversationStartView.as_view(), name="conversation-start"),
    path("<uuid:pk>/messages/", ConversationMessageCreateView.as_view(), name="conversation-message-add"),
]
