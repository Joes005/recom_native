from decimal import Decimal
from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase
from apps.accounts.models import Role, UserRole
from apps.catalog.models import Category, Product
from apps.inspections.models import Inspector
from apps.sellers.models import SellerProfile

User = get_user_model()


class InspectionsAPITestCase(APITestCase):
    def setUp(self):
        self.seller_user = User.objects.create_user(email="seller@insp.in", password="StrongPassword!123")
        self.seller = SellerProfile.objects.create(
            user=self.seller_user, seller_type=SellerProfile.SellerType.INDIVIDUAL, display_name="Trichy Seller"
        )
        self.category = Category.objects.create(name="Mobiles", slug="mobiles-insp")
        self.product = Product.objects.create(
            seller=self.seller,
            category=self.category,
            title="OnePlus 11R",
            slug="oneplus-11r-insp",
            description="Good phone",
            condition_grade=Product.ConditionGrade.GRADE_A,
            selling_price=Decimal("24000.00"),
            location_city="Tiruchirappalli",
            postal_code="620001",
            status=Product.Status.ACTIVE,
        )

        self.inspector_user = User.objects.create_user(email="insp1@recommerce.in", password="StrongPassword!123")
        insp_role, _ = Role.objects.get_or_create(code="INSPECTOR", defaults={"name": "Inspector"})
        UserRole.objects.create(user=self.inspector_user, role=insp_role)
        self.inspector = Inspector.objects.create(user=self.inspector_user, employee_code="INSP-TN-01")

        self.other_inspector_user = User.objects.create_user(email="insp2@recommerce.in", password="StrongPassword!123")
        UserRole.objects.create(user=self.other_inspector_user, role=insp_role)
        Inspector.objects.create(user=self.other_inspector_user, employee_code="INSP-TN-02")

        self.ops_user = User.objects.create_user(email="ops@recommerce.in", password="StrongPassword!123")
        ops_role, _ = Role.objects.get_or_create(code="OPERATIONS", defaults={"name": "Operations"})
        UserRole.objects.create(user=self.ops_user, role=ops_role)

    def test_inspection_workflow_and_permission_enforcement(self):
        # Seller requests inspection
        self.client.force_authenticate(user=self.seller_user)
        req_res = self.client.post(
            reverse("inspection-request-list"), {"product": str(self.product.id)}, format="json"
        )
        self.assertEqual(req_res.status_code, status.HTTP_201_CREATED)
        req_id = req_res.data["id"]

        # Operations assigns inspector 1
        self.client.force_authenticate(user=self.ops_user)
        assign_res = self.client.post(
            reverse("inspection-assign", args=[req_id]),
            {"inspector_id": str(self.inspector.id)},
            format="json",
        )
        self.assertEqual(assign_res.status_code, status.HTTP_200_OK)
        assignment_id = assign_res.data["data"]["id"]

        # Other inspector CANNOT submit result
        self.client.force_authenticate(user=self.other_inspector_user)
        denied_res = self.client.post(
            reverse("inspection-submit", args=[assignment_id]),
            {"recommended_grade": "B", "summary_notes": "Attempted hijack"},
            format="json",
        )
        self.assertEqual(denied_res.status_code, status.HTTP_403_FORBIDDEN)

        # Assigned inspector submits result -> updates product grade & is_inspected
        self.client.force_authenticate(user=self.inspector_user)
        ok_res = self.client.post(
            reverse("inspection-submit", args=[assignment_id]),
            {
                "checklist_answers": {"screen": "pass", "battery": "88%"},
                "defects_found": ["Minor bezel scratch"],
                "recommended_grade": "B",
                "summary_notes": "Verified in Trichy hub",
                "media_items": [{"media_key": "inspections/oneplus-1.jpg", "caption": "Front"}],
            },
            format="json",
        )
        self.assertEqual(ok_res.status_code, status.HTTP_201_CREATED)

        self.product.refresh_from_db()
        self.assertTrue(self.product.is_inspected)
        self.assertEqual(self.product.condition_grade, "B")
        self.assertEqual(self.product.condition_reports.count(), 1)
