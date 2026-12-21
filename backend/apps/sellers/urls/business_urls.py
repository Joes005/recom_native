from django.urls import include, path
from rest_framework.routers import DefaultRouter
from apps.sellers.views import BusinessCreateView, BusinessMeView, BusinessMemberViewSet

router = DefaultRouter()
router.register("members", BusinessMemberViewSet, basename="business-member")

urlpatterns = [
    path("create/", BusinessCreateView.as_view(), name="business-create"),
    path("me/", BusinessMeView.as_view(), name="business-me"),
    path("", include(router.urls)),
]
