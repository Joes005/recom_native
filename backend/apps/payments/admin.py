from django.contrib import admin
from .models import (
    Commission,
    Invoice,
    Payment,
    PaymentTransaction,
    PayoutTransaction,
    Refund,
    SellerSettlement,
)

admin.site.register(Payment)
admin.site.register(PaymentTransaction)
admin.site.register(Refund)
admin.site.register(Commission)
admin.site.register(SellerSettlement)
admin.site.register(PayoutTransaction)
admin.site.register(Invoice)
