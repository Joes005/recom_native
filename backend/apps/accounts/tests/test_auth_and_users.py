from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase
from apps.accounts.models import User, UserAddress


class AuthAndUsersAPITestCase(APITestCase):
    def setUp(self):
        self.register_url = reverse("auth-register")
        self.login_url = reverse("auth-login")
        self.refresh_url = reverse("auth-refresh")
        self.logout_url = reverse("auth-logout")
        self.me_url = reverse("user-me")
        self.otp_send_url = reverse("auth-otp-send")
        self.otp_verify_url = reverse("auth-otp-verify")
        self.addresses_url = reverse("user-address-list")

    def test_register_login_and_me(self):
        payload = {
            "email": "buyer@recommerce.in",
            "password": "StrongPassword!123",
            "full_name": "Karthik Subramanian",
            "phone": "+919876543210",
        }
        res = self.client.post(self.register_url, payload, format="json")
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertTrue(res.data["success"])
        self.assertIn("CUSTOMER", res.data["data"]["user"]["roles"])
        access = res.data["data"]["tokens"]["access"]
        refresh = res.data["data"]["tokens"]["refresh"]

        # Access /users/me/
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {access}")
        me_res = self.client.get(self.me_url)
        self.assertEqual(me_res.status_code, status.HTTP_200_OK)
        self.assertEqual(me_res.data["data"]["profile"]["full_name"], "Karthik Subramanian")

        # Refresh token rotation
        refresh_res = self.client.post(self.refresh_url, {"refresh": refresh}, format="json")
        self.assertEqual(refresh_res.status_code, status.HTTP_200_OK)
        new_refresh = refresh_res.data["refresh"]
        self.assertNotEqual(new_refresh, refresh)

        # Logout blacklists new refresh token
        logout_res = self.client.post(self.logout_url, {"refresh": new_refresh}, format="json")
        self.assertEqual(logout_res.status_code, status.HTTP_200_OK)
        reuse_res = self.client.post(self.refresh_url, {"refresh": new_refresh}, format="json")
        self.assertEqual(reuse_res.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_otp_verification_flow(self):
        user = User.objects.create_user(email="otp@recommerce.in", password="StrongPassword!123")
        self.client.force_authenticate(user=user)

        with self.settings(DEBUG=True):
            send_res = self.client.post(self.otp_send_url, {"verification_type": "EMAIL"}, format="json")
            self.assertEqual(send_res.status_code, status.HTTP_200_OK)
            otp_code = send_res.data["data"]["debug_otp"]

        verify_res = self.client.post(
            self.otp_verify_url,
            {"verification_type": "EMAIL", "code": otp_code},
            format="json",
        )
        self.assertEqual(verify_res.status_code, status.HTTP_200_OK)
        user.refresh_from_db()
        self.assertTrue(user.is_email_verified)

    def test_address_crud_and_isolation(self):
        user1 = User.objects.create_user(email="u1@recommerce.in", password="StrongPassword!123")
        user2 = User.objects.create_user(email="u2@recommerce.in", password="StrongPassword!123")

        self.client.force_authenticate(user=user1)
        create_res = self.client.post(
            self.addresses_url,
            {
                "label": "HOME",
                "recipient_name": "Priya Natarajan",
                "phone": "+919840012345",
                "line1": "12 Anna Salai",
                "city": "Chennai",
                "district": "Chennai",
                "state": "Tamil Nadu",
                "postal_code": "600002",
            },
            format="json",
        )
        self.assertEqual(create_res.status_code, status.HTTP_201_CREATED)
        addr_id = create_res.data["id"]
        self.assertTrue(UserAddress.objects.get(id=addr_id).is_default)

        # User 2 cannot access User 1's address
        self.client.force_authenticate(user=user2)
        detail_res = self.client.get(reverse("user-address-detail", args=[addr_id]))
        self.assertEqual(detail_res.status_code, status.HTTP_404_NOT_FOUND)
