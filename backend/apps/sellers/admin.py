from django.contrib import admin
from .models import (
    BusinessAccount,
    BusinessMember,
    SellerDocument,
    SellerProfile,
    SellerStore,
    SellerSubscription,
    SellerVerification,
)

admin.site.register(BusinessAccount)
admin.site.register(BusinessMember)
admin.site.register(SellerProfile)
admin.site.register(SellerStore)
admin.site.register(SellerDocument)
admin.site.register(SellerVerification)
admin.site.register(SellerSubscription)
