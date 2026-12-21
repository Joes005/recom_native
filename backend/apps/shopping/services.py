from decimal import Decimal, ROUND_HALF_UP
from django.utils import timezone
from rest_framework.exceptions import ValidationError
from .models import Cart, Coupon, Wishlist


def get_or_create_cart(user):
    cart, _ = Cart.objects.get_or_create(user=user)
    return cart


def get_or_create_wishlist(user):
    wishlist, _ = Wishlist.objects.get_or_create(user=user)
    return wishlist


def validate_and_calculate_coupon(*, code, subtotal):
    """Validate coupon eligibility and return (coupon, discount_amount) using Decimal math."""
    if not code:
        return None, Decimal("0.00")

    now = timezone.now()
    coupon = Coupon.objects.filter(code__iexact=code.strip(), is_active=True).first()
    if not coupon:
        raise ValidationError({"coupon_code": "Invalid or inactive coupon code."})
    if not (coupon.valid_from <= now <= coupon.valid_until):
        raise ValidationError({"coupon_code": "Coupon has expired or is not yet active."})
    if coupon.usage_limit is not None and coupon.used_count >= coupon.usage_limit:
        raise ValidationError({"coupon_code": "Coupon usage limit reached."})
    if subtotal < coupon.min_order_amount:
        raise ValidationError(
            {"coupon_code": f"Minimum order amount of ₹{coupon.min_order_amount} required for this coupon."}
        )

    if coupon.discount_type == Coupon.DiscountType.PERCENT:
        discount = (subtotal * coupon.discount_value / Decimal("100")).quantize(
            Decimal("0.01"), rounding=ROUND_HALF_UP
        )
        if coupon.max_discount_amount is not None:
            discount = min(discount, coupon.max_discount_amount)
    else:
        discount = min(coupon.discount_value, subtotal)

    return coupon, discount.quantize(Decimal("0.01"))
