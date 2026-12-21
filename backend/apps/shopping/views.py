from decimal import Decimal
from django.shortcuts import get_object_or_404
from rest_framework import permissions, status
from rest_framework.exceptions import ValidationError
from rest_framework.views import APIView
from core.responses import success_response
from apps.catalog.models import Product
from .models import CartItem, WishlistItem
from .serializers import (
    CartItemAddSerializer,
    CartItemUpdateSerializer,
    CartSerializer,
    WishlistSerializer,
)
from .services import get_or_create_cart, get_or_create_wishlist, validate_and_calculate_coupon


class CartDetailView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        cart = get_or_create_cart(request.user)
        return success_response(data=CartSerializer(cart).data)


class CartItemAddView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = CartItemAddSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        product = get_object_or_404(Product, pk=serializer.validated_data["product_id"], status=Product.Status.ACTIVE)
        qty = serializer.validated_data["quantity"]

        if product.inventory.available_qty < qty:
            raise ValidationError({"quantity": "Requested quantity exceeds available stock."})

        cart = get_or_create_cart(request.user)
        item, created = CartItem.objects.get_or_create(cart=cart, product=product, defaults={"quantity": qty})
        if not created:
            new_qty = item.quantity + qty
            if product.inventory.available_qty < new_qty:
                raise ValidationError({"quantity": "Requested quantity exceeds available stock."})
            item.quantity = new_qty
            item.save(update_fields=["quantity", "updated_at"])

        return success_response(data=CartSerializer(cart).data, http_status=status.HTTP_201_CREATED)


class CartItemDetailView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def patch(self, request, pk):
        cart = get_or_create_cart(request.user)
        item = get_object_or_404(CartItem, pk=pk, cart=cart)
        serializer = CartItemUpdateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        qty = serializer.validated_data["quantity"]
        if item.product.inventory.available_qty < qty:
            raise ValidationError({"quantity": "Insufficient stock."})
        item.quantity = qty
        item.save(update_fields=["quantity", "updated_at"])
        return success_response(data=CartSerializer(cart).data)

    def delete(self, request, pk):
        cart = get_or_create_cart(request.user)
        item = get_object_or_404(CartItem, pk=pk, cart=cart)
        item.delete()
        return success_response(data=CartSerializer(cart).data)


class CartApplyCouponView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        cart = get_or_create_cart(request.user)
        subtotal = sum((i.product.selling_price * i.quantity for i in cart.items.select_related("product")), Decimal("0.00"))
        coupon, discount = validate_and_calculate_coupon(code=request.data.get("code", ""), subtotal=subtotal)
        return success_response(
            data={
                "code": coupon.code,
                "subtotal": str(subtotal.quantize(Decimal("0.01"))),
                "discount_amount": str(discount),
                "total": str((subtotal - discount).quantize(Decimal("0.01"))),
            }
        )


class WishlistDetailView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        wishlist = get_or_create_wishlist(request.user)
        return success_response(data=WishlistSerializer(wishlist).data)


class WishlistItemAddView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        product = get_object_or_404(Product, pk=request.data.get("product_id"), status=Product.Status.ACTIVE)
        wishlist = get_or_create_wishlist(request.user)
        WishlistItem.objects.get_or_create(wishlist=wishlist, product=product)
        return success_response(data=WishlistSerializer(wishlist).data, http_status=status.HTTP_201_CREATED)


class WishlistItemDeleteView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def delete(self, request, pk):
        wishlist = get_or_create_wishlist(request.user)
        item = get_object_or_404(WishlistItem, pk=pk, wishlist=wishlist)
        item.delete()
        return success_response(data=WishlistSerializer(wishlist).data)
