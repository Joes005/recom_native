from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase
from apps.accounts.models import Role, UserRole
from apps.sellers.models import SellerProfile

User = get_user_model()


class SellersAndBusinessesAPITestCase(APITestCase):
    def setUp(self):
        self.seller_register_url = reverse("seller-register")
        self.seller_me_url = reverse("seller-me")
        self.seller_docs_url = reverse("seller-documents")
        self.business_create_url = reverse("business-create")
        self.business_members_url = reverse("business-member-list")

    def test_individual_seller_registration_and_document_upload(self):
        user = User.objects.create_user(email="c2c@recommerce.in", password="StrongPassword!123")
        self.client.force_authenticate(user=user)

        res = self.client.post(
            self.seller_register_url,
            {"display_name": "Arun Mobiles C2C", "city": "Madurai", "state": "Tamil Nadu"},
            format="json",
        )
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(res.data["data"]["seller_type"], "INDIVIDUAL")
        self.assertIn("INDIVIDUAL_SELLER", user.get_role_codes())

        # Upload valid KYC doc
        doc_res = self.client.post(
            self.seller_docs_url,
            {
                "document_type": "PAN",
                "document_number_masked": "ABCDE****F",
                "file_key": "kyc/c2c/pan_card.pdf",
            },
            format="json",
        )
        self.assertEqual(doc_res.status_code, status.HTTP_201_CREATED)

        # Reject invalid file extension
        bad_doc = self.client.post(
            self.seller_docs_url,
            {"document_type": "PAN", "file_key": "kyc/c2c/malware.exe"},
            format="json",
        )
        self.assertEqual(bad_doc.status_code, status.HTTP_400_BAD_REQUEST)

    def test_business_creation_store_slug_and_employee_permissions(self):
        owner = User.objects.create_user(email="owner@chennairefurb.in", password="StrongPassword!123")
        staff = User.objects.create_user(email="staff@chennairefurb.in", password="StrongPassword!123")
        outsider = User.objects.create_user(email="outsider@other.in", password="StrongPassword!123")

        self.client.force_authenticate(user=owner)
        biz_res = self.client.post(
            self.business_create_url,
            {
                "legal_name": "Chennai Refurbishers Pvt Ltd",
                "trade_name": "Chennai Refurb",
                "business_type": "REFURBISHER",
                "gstin": "33ABCDE1234F1Z5",
                "pan": "ABCDE1234F",
                "store_name": "Chennai Refurb Store",
                "city": "Chennai",
            },
            format="json",
        )
        self.assertEqual(biz_res.status_code, status.HTTP_201_CREATED)
        slug = biz_res.data["data"]["seller_profile"]["store"]["slug"]

        # Public store endpoint works without auth and does not expose GSTIN/PAN
        self.client.force_authenticate(user=None)
        pub_res = self.client.get(reverse("seller-store-public", args=[slug]))
        self.assertEqual(pub_res.status_code, status.HTTP_200_OK)
        self.assertNotIn("gstin", pub_res.data)
        self.assertNotIn("pan", pub_res.data)

        # Owner invites staff member
        self.client.force_authenticate(user=owner)
        invite_res = self.client.post(
            self.business_members_url,
            {"email": "staff@chennairefurb.in", "role_title": "INVENTORY", "permissions_json": ["products:write"]},
            format="json",
        )
        self.assertEqual(invite_res.status_code, status.HTTP_201_CREATED)

        # Staff member can access seller/me
        self.client.force_authenticate(user=staff)
        staff_me = self.client.get(self.seller_me_url)
        self.assertEqual(staff_me.status_code, status.HTTP_200_OK)
        self.assertEqual(staff_me.data["data"]["seller_type"], "BUSINESS")

        # Outsider cannot list business members
        self.client.force_authenticate(user=outsider)
        outsider_res = self.client.get(self.business_members_url)
        self.assertEqual(outsider_res.status_code, status.HTTP_403_FORBIDDEN)

    def test_seller_verification_requires_admin_or_moderator(self):
        seller_user = User.objects.create_user(email="seller@tn.in", password="StrongPassword!123")
        seller = SellerProfile.objects.create(
            user=seller_user, seller_type=SellerProfile.SellerType.INDIVIDUAL, display_name="TN Seller"
        )
        verify_url = reverse("seller-verify-admin", args=[seller.id])

        # Non-admin denied
        self.client.force_authenticate(user=seller_user)
        denied = self.client.post(verify_url, {"status": "VERIFIED"}, format="json")
        self.assertEqual(denied.status_code, status.HTTP_403_FORBIDDEN)

        # Admin allowed
        admin_user = User.objects.create_user(email="admin@recommerce.in", password="StrongPassword!123")
        admin_role, _ = Role.objects.get_or_create(code="ADMIN", defaults={"name": "Admin"})
        UserRole.objects.create(user=admin_user, role=admin_role)
        self.client.force_authenticate(user=admin_user)
        ok_res = self.client.post(verify_url, {"status": "VERIFIED", "notes": "KYC checked"}, format="json")
        self.assertEqual(ok_res.status_code, status.HTTP_200_OK)
        seller.refresh_from_db()
        self.assertEqual(seller.verification_status, "VERIFIED")
