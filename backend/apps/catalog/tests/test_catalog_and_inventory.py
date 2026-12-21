from django.contrib.auth import get_user_model
from django.core.management import call_command
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase
from apps.accounts.models import Role, UserRole
from apps.catalog.models import Category, CategoryAttribute, Product
from apps.sellers.models import SellerProfile

User = get_user_model()


class CatalogAndInventoryAPITestCase(APITestCase):
    def setUp(self):
        call_command("seed_categories")
        self.seller_user = User.objects.create_user(email="seller1@tn.in", password="StrongPassword!123")
        self.seller = SellerProfile.objects.create(
            user=self.seller_user,
            seller_type=SellerProfile.SellerType.INDIVIDUAL,
            display_name="Coimbatore Tech",
            city="Coimbatore",
        )
        self.other_user = User.objects.create_user(email="seller2@tn.in", password="StrongPassword!123")
        self.other_seller = SellerProfile.objects.create(
            user=self.other_user,
            seller_type=SellerProfile.SellerType.INDIVIDUAL,
            display_name="Salem Gadgets",
            city="Salem",
        )
        self.products_url = reverse("product-list")

    def test_seed_categories_creates_15_categories(self):
        self.assertEqual(Category.objects.count(), 15)
        res = self.client.get(reverse("category-attributes", args=["mobiles-and-tablets"]))
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertGreaterEqual(len(res.data["data"]), 5)

    def test_prohibited_category_rejected(self):
        prohibited = Category.objects.create(name="Weapons", slug="weapons", is_prohibited=True)
        self.client.force_authenticate(user=self.seller_user)
        res = self.client.post(
            self.products_url,
            {
                "category": str(prohibited.id),
                "title": "Restricted Item",
                "description": "Should fail",
                "condition_grade": "A",
                "selling_price": "1000.00",
                "location_city": "Chennai",
                "postal_code": "600001",
            },
            format="json",
        )
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)

    def test_dynamic_attributes_moderation_gate_and_cross_seller_denial(self):
        mobile_cat = Category.objects.get(slug="mobiles-and-tablets")
        required_attrs = CategoryAttribute.objects.filter(category=mobile_cat, is_required=True)

        self.client.force_authenticate(user=self.seller_user)
        # Missing required attributes -> 400
        bad_res = self.client.post(
            self.products_url,
            {
                "category": str(mobile_cat.id),
                "title": "iPhone 14 128GB",
                "description": "Mint condition",
                "condition_grade": "A",
                "selling_price": "42000.00",
                "location_city": "Coimbatore",
                "postal_code": "641001",
                "quantity": 1,
            },
            format="json",
        )
        self.assertEqual(bad_res.status_code, status.HTTP_400_BAD_REQUEST)

        # Provide all required dynamic attributes
        attrs_payload = [{"attribute": str(attr.id), "value_text": "8GB"} for attr in required_attrs]
        ok_res = self.client.post(
            self.products_url,
            {
                "category": str(mobile_cat.id),
                "title": "iPhone 14 128GB",
                "description": "Mint condition",
                "condition_grade": "A",
                "original_price": "69900.00",
                "selling_price": "42000.00",
                "location_city": "Coimbatore",
                "postal_code": "641001",
                "quantity": 1,
                "attributes": attrs_payload,
            },
            format="json",
        )
        self.assertEqual(ok_res.status_code, status.HTTP_201_CREATED)
        product_id = ok_res.data["data"]["id"]

        # Public marketplace does NOT show DRAFT product
        self.client.force_authenticate(user=None)
        pub_list = self.client.get(self.products_url)
        self.assertEqual(pub_list.data["meta"]["total"], 0)

        # Seller submits for moderation
        self.client.force_authenticate(user=self.seller_user)
        sub_res = self.client.post(reverse("product-submit-for-moderation", args=[product_id]))
        self.assertEqual(sub_res.status_code, status.HTTP_200_OK)
        self.assertEqual(sub_res.data["data"]["status"], "PENDING")

        # Other seller cannot submit/modify
        self.client.force_authenticate(user=self.other_user)
        denied_res = self.client.post(reverse("product-submit-for-moderation", args=[product_id]))
        self.assertEqual(denied_res.status_code, status.HTTP_403_FORBIDDEN)

        # Moderator approves -> now visible on public marketplace
        mod_user = User.objects.create_user(email="mod@recommerce.in", password="StrongPassword!123")
        mod_role, _ = Role.objects.get_or_create(code="MODERATOR", defaults={"name": "Moderator"})
        UserRole.objects.create(user=mod_user, role=mod_role)
        self.client.force_authenticate(user=mod_user)
        mod_res = self.client.post(
            reverse("product-moderate", args=[product_id]),
            {"action": "APPROVE", "reason": "Verified listing"},
            format="json",
        )
        self.assertEqual(mod_res.status_code, status.HTTP_200_OK)
        self.assertEqual(mod_res.data["data"]["status"], "ACTIVE")

        self.client.force_authenticate(user=None)
        pub_list_after = self.client.get(self.products_url)
        self.assertEqual(pub_list_after.data["meta"]["total"], 1)
        self.assertEqual(Product.objects.get(id=product_id).inventory.available_qty, 1)

        # Dynamic attribute filter (?attr_ram=8GB matches, ?attr_ram=16GB returns 0)
        match_attr = self.client.get(self.products_url, {"attr_ram": "8GB"})
        self.assertEqual(match_attr.data["meta"]["total"], 1)
        no_match_attr = self.client.get(self.products_url, {"attr_ram": "16GB"})
        self.assertEqual(no_match_attr.data["meta"]["total"], 0)
