from django.urls import path
from apps.payments.views import GenerateSettlementView, SellerSettlementListView

urlpatterns = [
    path("", SellerSettlementListView.as_view(), name="settlement-list"),
    path("generate/", GenerateSettlementView.as_view(), name="settlement-generate"),
]
