from django.urls import path
from apps.communications.views import (
    NotificationListView,
    NotificationMarkReadView,
    NotificationPreferenceView,
)

urlpatterns = [
    path("", NotificationListView.as_view(), name="notification-list"),
    path("<uuid:pk>/read/", NotificationMarkReadView.as_view(), name="notification-read"),
    path("preferences/", NotificationPreferenceView.as_view(), name="notification-preferences"),
]
