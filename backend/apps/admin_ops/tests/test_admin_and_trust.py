from decimal import Decimal
from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase
from apps.accounts.models import Role, UserAddress, UserRole
from apps.admin_ops.models import AdminAuditLog
from apps.catalog.models import Category, Product
from apps.inventory.models import Inventory
from apps.logistics.models import DeliveryPartner, Shipment
from apps.orders.models import Order
from apps.orders.services import confirm_checkout
from apps.sellers.models import SellerProfile
from apps.shopping.models import Cart, CartItem

User = get_user_model()


class AdminOpsLogisticsTrustAPITestCase(APITestCase):
    def setUp(self):
        self.seller_user = User.objects.create_user(email="seller@ops.in", password="StrongPassword!123")
        self.seller = SellerProfile.objects.create(
            user=self.seller_user, seller_type=SellerProfile.SellerType.INDIVIDUAL, display_name="Salem Seller"
        )
        self.buyer = User.objects.create_user(email="buyer@ops.in", password="StrongPassword!123")
        self.addr = UserAddress.objects.create(
            user=self.buyer,
            recipient_name="Bala",
            phone="+919876543210",
            line1="5 Five Roads",
            city="Salem",
            postal_code="636004",
        )
        self.category = Category.objects.create(name="Audio", slug="audio-ops")
        self.product = Product.objects.create(
            seller=self.seller,
            category=self.category,
            title="JBL Flip 6",
            slug="jbl-flip-6-ops",
            description="Good speaker",
            condition_grade=Product.ConditionGrade.GRADE_A,
            selling_price=Decimal("7000.00"),
            location_city="Salem",
            postal_code="636004",
            status=Product.Status.ACTIVE,
        )
        Inventory.objects.create(product=self.product, available_qty=1)
        cart = Cart.objects.create(user=self.buyer)
        CartItem.objects.create(cart=cart, product=self.product, quantity=1)
        self.order = confirm_checkout(user=self.buyer, address_id=self.addr.id)
        self.order_item = self.order.items.first()

    def test_logistics_review_dispute_support_and_admin_audit(self):
        # Buyer cannot review before delivery
        self.client.force_authenticate(user=self.buyer)
        review_url = reverse("product-review-list", args=[self.product.id])
        early_rev = self.client.post(
            review_url, {"order_item": str(self.order_item.id), "rating": 5, "comment": "Great"}, format="json"
        )
        self.assertEqual(early_rev.status_code, status.HTTP_400_BAD_REQUEST)

        # Operations creates shipment tracking & marks order DELIVERED
        ops_user = User.objects.create_user(email="ops@recommerce.in", password="StrongPassword!123")
        ops_role, _ = Role.objects.get_or_create(code="OPERATIONS", defaults={"name": "Operations"})
        UserRole.objects.create(user=ops_user, role=ops_role)

        partner = DeliveryPartner.objects.create(name="Delhivery TN", code="delhivery-tn")
        shipment = Shipment.objects.create(order=self.order, partner=partner, awb_number="AWB123456")

        self.client.force_authenticate(user=ops_user)
        trk_res = self.client.post(
            reverse("shipment-tracking-add", args=[shipment.id]),
            {"status": "DELIVERED", "location": "Salem Hub", "description": "Delivered to recipient"},
            format="json",
        )
        self.assertEqual(trk_res.status_code, status.HTTP_201_CREATED)

        self.order.status = Order.Status.DELIVERED
        self.order.save()

        # Now buyer CAN review
        self.client.force_authenticate(user=self.buyer)
        ok_rev = self.client.post(
            review_url, {"order_item": str(self.order_item.id), "rating": 5, "comment": "Works great"}, format="json"
        )
        self.assertEqual(ok_rev.status_code, status.HTTP_201_CREATED)

        # Buyer raises dispute & support resolves it
        disp_res = self.client.post(
            reverse("dispute-list"),
            {"order": str(self.order.id), "reason": "Missing cable", "description": "USB cable missing"},
            format="json",
        )
        self.assertEqual(disp_res.status_code, status.HTTP_201_CREATED)
        dispute_id = disp_res.data["id"]

        support_user = User.objects.create_user(email="support@recommerce.in", password="StrongPassword!123")
        sup_role, _ = Role.objects.get_or_create(code="SUPPORT", defaults={"name": "Support"})
        UserRole.objects.create(user=support_user, role=sup_role)
        self.client.force_authenticate(user=support_user)
        res_disp = self.client.post(
            reverse("dispute-resolve", args=[dispute_id]),
            {"resolution_notes": "Partial credit issued"},
            format="json",
        )
        self.assertEqual(res_disp.status_code, status.HTTP_200_OK)

        # Super Admin creates PlatformSetting -> creates AdminAuditLog
        super_user = User.objects.create_superuser(email="super@recommerce.in", password="StrongPassword!123")
        self.client.force_authenticate(user=super_user)
        set_res = self.client.post(
            reverse("admin-setting-list"),
            {"key": "default_return_window_days", "value_json": {"days": 7}},
            format="json",
        )
        self.assertEqual(set_res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(AdminAuditLog.objects.count(), 1)

        kpi_res = self.client.get(reverse("admin-dashboard"))
        self.assertEqual(kpi_res.status_code, status.HTTP_200_OK)
        self.assertIn("gmv", kpi_res.data["data"])

        # Buyer starts conversation with seller, seller replies, outsider gets 403
        self.client.force_authenticate(user=self.buyer)
        conv_res = self.client.post(
            reverse("conversation-start"),
            {"product_id": str(self.product.id), "body": "Is warranty bill included?"},
            format="json",
        )
        self.assertEqual(conv_res.status_code, status.HTTP_201_CREATED)
        conv_id = conv_res.data["data"]["id"]

        self.client.force_authenticate(user=self.seller_user)
        reply_res = self.client.post(
            reverse("conversation-message-add", args=[conv_id]),
            {"body": "Yes, original invoice included."},
            format="json",
        )
        self.assertEqual(reply_res.status_code, status.HTTP_201_CREATED)

        outsider = User.objects.create_user(email="outsider@ops.in", password="StrongPassword!123")
        self.client.force_authenticate(user=outsider)
        denied = self.client.post(
            reverse("conversation-message-add", args=[conv_id]),
            {"body": "Spam"},
            format="json",
        )
        self.assertEqual(denied.status_code, status.HTTP_403_FORBIDDEN)
