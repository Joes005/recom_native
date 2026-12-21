from datetime import timedelta
from decimal import Decimal
from django.contrib.auth import get_user_model
from django.urls import reverse
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APITestCase
from apps.accounts.models import UserAddress
from apps.catalog.models import Category, Product
from apps.inventory.models import Inventory
from apps.sellers.models import SellerProfile
from apps.shopping.models import Coupon

User = get_user_model()


class CartAndCheckoutAPITestCase(APITestCase):
    def setUp(self):
        self.seller_user = User.objects.create_user(email="seller@tn.in", password="StrongPassword!123")
        self.seller = SellerProfile.objects.create(
            user=self.seller_user, seller_type=SellerProfile.SellerType.INDIVIDUAL, display_name="Madurai Deals"
        )
        self.buyer1 = User.objects.create_user(email="buyer1@tn.in", password="StrongPassword!123")
        self.buyer2 = User.objects.create_user(email="buyer2@tn.in", password="StrongPassword!123")

        self.addr1 = UserAddress.objects.create(
            user=self.buyer1,
            recipient_name="Siva",
            phone="+919876543210",
            line1="10 Gandhi Rd",
            city="Madurai",
            postal_code="625001",
        )
        self.addr2 = UserAddress.objects.create(
            user=self.buyer2,
            recipient_name="Meena",
            phone="+919876543211",
            line1="22 Anna Nagar",
            city="Chennai",
            postal_code="600040",
        )

        self.category = Category.objects.create(name="Electronics", slug="electronics")
        self.product = Product.objects.create(
            seller=self.seller,
            category=self.category,
            title="Sony WH-1000XM5",
            slug="sony-wh-1000xm5-test",
            description="Used 3 months",
            condition_grade=Product.ConditionGrade.GRADE_A,
            selling_price=Decimal("20000.00"),
            location_city="Madurai",
            postal_code="625001",
            status=Product.Status.ACTIVE,
        )
        Inventory.objects.create(product=self.product, available_qty=1)

        self.coupon = Coupon.objects.create(
            code="TN10",
            discount_type=Coupon.DiscountType.PERCENT,
            discount_value=Decimal("10.00"),
            min_order_amount=Decimal("5000.00"),
            max_discount_amount=Decimal("1500.00"),
            valid_from=timezone.now() - timedelta(days=1),
            valid_until=timezone.now() + timedelta(days=7),
        )

    def test_prevent_duplicate_purchase_of_single_stock_and_snapshot_price(self):
        # Both buyers add the single-stock product to their cart
        self.client.force_authenticate(user=self.buyer1)
        self.client.post(reverse("cart-item-add"), {"product_id": str(self.product.id), "quantity": 1}, format="json")

        self.client.force_authenticate(user=self.buyer2)
        self.client.post(reverse("cart-item-add"), {"product_id": str(self.product.id), "quantity": 1}, format="json")

        # Buyer 1 checks out with coupon TN10 (10% of 20000 = 2000, capped at 1500 -> total 18500)
        self.client.force_authenticate(user=self.buyer1)
        res1 = self.client.post(
            reverse("checkout-confirm"),
            {"address_id": str(self.addr1.id), "coupon_code": "TN10"},
            format="json",
        )
        self.assertEqual(res1.status_code, status.HTTP_201_CREATED)
        self.assertEqual(res1.data["data"]["discount_amount"], "1500.00")
        self.assertEqual(res1.data["data"]["total_amount"], "18500.00")
        order_id = res1.data["data"]["id"]

        # Buyer 2 attempts checkout -> must fail with 409 Conflict
        self.client.force_authenticate(user=self.buyer2)
        res2 = self.client.post(
            reverse("checkout-confirm"),
            {"address_id": str(self.addr2.id)},
            format="json",
        )
        self.assertEqual(res2.status_code, status.HTTP_409_CONFLICT)

        # Mutating product price later does NOT alter order snapshot
        self.product.selling_price = Decimal("25000.00")
        self.product.save()
        self.client.force_authenticate(user=self.buyer1)
        order_res = self.client.get(reverse("order-detail", args=[order_id]))
        self.assertEqual(order_res.data["items"][0]["unit_price"], "20000.00")

        # Buyer 1 cancels order -> stock is released back to available_qty = 1
        cancel_res = self.client.post(reverse("order-cancel", args=[order_id]), {}, format="json")
        self.assertEqual(cancel_res.status_code, status.HTTP_200_OK)
        self.product.inventory.refresh_from_db()
        self.assertEqual(self.product.inventory.available_qty, 1)
        self.assertEqual(self.product.inventory.reserved_qty, 0)
