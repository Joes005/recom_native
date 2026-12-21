from django.contrib import admin
from .models import (
    Brand,
    Category,
    CategoryAttribute,
    Product,
    ProductAttribute,
    ProductCondition,
    ProductConditionReport,
    ProductFavorite,
    ProductImage,
    ProductStatusHistory,
    ProductVariant,
)

admin.site.register(Category)
admin.site.register(Brand)
admin.site.register(CategoryAttribute)
admin.site.register(Product)
admin.site.register(ProductVariant)
admin.site.register(ProductAttribute)
admin.site.register(ProductImage)
admin.site.register(ProductCondition)
admin.site.register(ProductConditionReport)
admin.site.register(ProductStatusHistory)
admin.site.register(ProductFavorite)
