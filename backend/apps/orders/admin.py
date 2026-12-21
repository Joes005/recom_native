from django.contrib import admin
from .models import Order, OrderAddress, OrderItem, OrderStatusHistory

admin.site.register(Order)
admin.site.register(OrderItem)
admin.site.register(OrderAddress)
admin.site.register(OrderStatusHistory)
