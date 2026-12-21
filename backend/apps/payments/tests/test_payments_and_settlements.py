import hashlib
import hmac
import json
from decimal import Decimal
from django.conf import settings
from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase
from apps.accounts.models import Role, UserAddress, UserRole
from apps.catalog.models import Category, Product
from apps.inventory.models import Inventory
from apps.orders.services import confirm_checkout
from apps.payments.models import Commission, Invoice, Payment, Refund
from apps.sellers.models import SellerProfile
from apps.shopping.models import Cart, CartItem

User = get_user_model()


class PaymentsAndSettlementsAPITestCase(APITestCase):
    def setUp(self):
        self.seller_user = User.objects.create_user(email="seller@pay.in", password="StrongPassword!123")
        self.seller = SellerProfile.objects.create(
            user=self.seller_user, seller_type=SellerProfile.SellerType.INDIVIDUAL, display_name="Pay Seller"
        )
        self.buyer = User.objects.create_user(email="buyer@pay.in", password="StrongPassword!123")
        self.addr = UserAddress.objects.create(
            user=self.buyer,
            recipient_name="Ravi",
            phone="+919876543210",
            line1="15 Mount Rd",
            city="Chennai",
            postal_code="600002",
        )
        self.category = Category.objects.create(
            name="Laptops", slug="laptops", commission_rate=Decimal("10.00")
        )
        self.product = Product.objects.create(
            seller=self.seller,
            category=self.category,
            title="ThinkPad X1",
            slug="thinkpad-x1-pay",
            description="Refurbished",
            condition_grade=Product.ConditionGrade.GRADE_A,
            selling_price=Decimal("10000.00"),
            location_city="Chennai",
            postal_code="600002",
            status=Product.Status.ACTIVE,
        )
        Inventory.objects.create(product=self.product, available_qty=1)

        cart = Cart.objects.create(user=self.buyer)
        CartItem.objects.create(cart=cart, product=self.product, quantity=1)
        self.order = confirm_checkout(user=self.buyer, address_id=self.addr.id)

    def test_idempotent_payment_webhook_commission_settlement_and_order_transitions(self):
        self.client.force_authenticate(user=self.buyer)
        init_url = reverse("payment-initiate")
        res1 = self.client.post(
            init_url, {"order_id": str(self.order.id)}, format="json", HTTP_IDEMPOTENCY_KEY="idem-123"
        )
        res2 = self.client.post(
            init_url, {"order_id": str(self.order.id)}, format="json", HTTP_IDEMPOTENCY_KEY="idem-123"
        )
        self.assertEqual(res1.status_code, status.HTTP_201_CREATED)
        self.assertEqual(res1.data["data"]["gateway_order_id"], res2.data["data"]["gateway_order_id"])
        gw_order_id = res1.data["data"]["gateway_order_id"]

        # Invalid client signature rejected
        bad_verify = self.client.post(
            reverse("payment-verify"),
            {"gateway_order_id": gw_order_id, "gateway_payment_id": "pay_1", "signature": "bad_sig"},
            format="json",
        )
        self.assertEqual(bad_verify.status_code, status.HTTP_400_BAD_REQUEST)

        # Invalid webhook signature rejected
        webhook_url = reverse("payment-webhook-razorpay")
        webhook_payload = json.dumps(
            {
                "event": "payment.captured",
                "payload": {"payment": {"entity": {"id": "pay_rzp_001", "order_id": gw_order_id}}},
            }
        ).encode("utf-8")
        bad_wh = self.client.post(
            webhook_url, data=webhook_payload, content_type="application/json", HTTP_X_RAZORPAY_SIGNATURE="wrong"
        )
        self.assertEqual(bad_wh.status_code, status.HTTP_403_FORBIDDEN)

        # Valid webhook signature + replay idempotency
        valid_sig = hmac.new(
            settings.RAZORPAY_WEBHOOK_SECRET.encode("utf-8"), webhook_payload, hashlib.sha256
        ).hexdigest()
        wh1 = self.client.post(
            webhook_url, data=webhook_payload, content_type="application/json", HTTP_X_RAZORPAY_SIGNATURE=valid_sig
        )
        wh2 = self.client.post(
            webhook_url, data=webhook_payload, content_type="application/json", HTTP_X_RAZORPAY_SIGNATURE=valid_sig
        )
        self.assertEqual(wh1.status_code, status.HTTP_200_OK)
        self.assertEqual(wh2.status_code, status.HTTP_200_OK)

        self.order.refresh_from_db()
        self.product.refresh_from_db()
        self.product.inventory.refresh_from_db()
        self.assertEqual(self.order.status, "PAID")
        self.assertEqual(self.product.status, "SOLD")
        self.assertEqual(self.product.inventory.sold_qty, 1)
        self.assertEqual(Commission.objects.filter(seller=self.seller).count(), 1)
        self.assertEqual(Invoice.objects.filter(order=self.order).count(), 1)

        comm = Commission.objects.get(seller=self.seller)
        self.assertEqual(comm.commission_amount, Decimal("1000.00"))
        self.assertEqual(comm.tax_on_commission, Decimal("180.00"))
        self.assertEqual(comm.net_seller_amount, Decimal("8820.00"))

        # Seller order transition: PAID -> DELIVERED invalid; PAID -> CONFIRMED valid
        self.client.force_authenticate(user=self.seller_user)
        status_url = reverse("order-update-status", args=[self.order.id])
        bad_trans = self.client.patch(status_url, {"status": "DELIVERED"}, format="json")
        self.assertEqual(bad_trans.status_code, status.HTTP_400_BAD_REQUEST)
        ok_trans = self.client.patch(status_url, {"status": "CONFIRMED"}, format="json")
        self.assertEqual(ok_trans.status_code, status.HTTP_200_OK)

        # Finance generates settlement & processes refund
        fin_user = User.objects.create_user(email="fin@recommerce.in", password="StrongPassword!123")
        fin_role, _ = Role.objects.get_or_create(code="FINANCE", defaults={"name": "Finance"})
        UserRole.objects.create(user=fin_user, role=fin_role)
        self.client.force_authenticate(user=fin_user)

        stl_res = self.client.post(
            reverse("settlement-generate"), {"seller_id": str(self.seller.id)}, format="json"
        )
        self.assertEqual(stl_res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(stl_res.data["data"]["net_payout"], "8820.00")

        payment = Payment.objects.get(order=self.order)
        refund = Refund.objects.create(
            order=self.order,
            payment=payment,
            amount=Decimal("10000.00"),
            reason="Defective",
            idempotency_key="rfnd-test-1",
        )
        rfnd_res = self.client.post(reverse("refund-process", args=[refund.id]), {}, format="json")
        self.assertEqual(rfnd_res.status_code, status.HTTP_200_OK)
        comm.refresh_from_db()
        self.assertTrue(comm.is_reversed)
