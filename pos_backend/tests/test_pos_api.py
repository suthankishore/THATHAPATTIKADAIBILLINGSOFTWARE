from decimal import Decimal
from io import StringIO
from unittest.mock import patch

from django.core.files.uploadedfile import SimpleUploadedFile
from django.core.management import call_command
from django.core.management.base import CommandError
from django.test import TestCase, override_settings
from django.utils import timezone
from rest_framework.test import APIClient

from apps.categories.models import Category
from apps.dashboard.models import Setting
from apps.orders.models import Bill
from apps.products.models import Product
from apps.users.models import User


@override_settings(
    DATABASES={
        "default": {
            "ENGINE": "django.db.backends.sqlite3",
            "NAME": ":memory:",
        }
    }
)
class POSBackendMigrationTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.admin = User.objects.create_superuser(username="admin", password="admin123")
        self.cat_main = Category.objects.create(name="Main Dish", display_order=1)
        self.cat_chicken = Category.objects.create(name="Chicken", display_order=2)
        self.parotta = Product.objects.create(
            category=self.cat_main,
            name="Parotta",
            current_price=Decimal("7.00"),
            display_order=1,
            is_active=True,
        )
        self.chicken_fry = Product.objects.create(
            category=self.cat_chicken,
            name="Chicken Fry",
            current_price=Decimal("50.00"),
            display_order=1,
            is_active=True,
        )

    def _auth_header(self):
        res = self.client.post(
            "/api/auth/login",
            {"username": "admin", "password": "admin123"},
            format="json",
        )
        self.assertEqual(res.status_code, 200)
        return res.json()

    def test_health_and_public_vs_protected_routes(self):
        self.assertEqual(self.client.get("/api/health").status_code, 200)
        self.assertEqual(self.client.get("/api/categories").status_code, 200)
        self.assertEqual(self.client.get("/api/products").status_code, 200)
        self.assertEqual(self.client.get("/api/settings").status_code, 200)

        # Protected endpoints must return 401 with standard {"error": ...}
        for method, path in [
            ("post", "/api/categories"),
            ("post", "/api/products"),
            ("get", "/api/bills"),
            ("post", "/api/bills"),
            ("get", "/api/dashboard"),
            ("get", "/api/reports/sales"),
            ("put", "/api/settings"),
        ]:
            res = getattr(self.client, method)(path, {}, format="json")
            self.assertEqual(res.status_code, 401, f"Expected 401 on {method.upper()} {path}")
            self.assertIn("error", res.json())

    def test_auth_login_refresh_me_and_change_password(self):
        login_data = self._auth_header()
        self.assertIn("token", login_data)
        self.assertIn("access", login_data)
        self.assertIn("refresh", login_data)
        self.assertEqual(login_data["admin"]["username"], "admin")

        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {login_data['token']}")
        me_res = self.client.get("/api/auth/me")
        self.assertEqual(me_res.status_code, 200)
        self.assertEqual(me_res.json()["admin"]["username"], "admin")

        refresh_res = self.client.post(
            "/api/auth/refresh",
            {"refresh": login_data["refresh"]},
            format="json",
        )
        self.assertEqual(refresh_res.status_code, 200)
        self.assertIn("access", refresh_res.json())
        self.assertIn("token", refresh_res.json())

        pwd_res = self.client.post(
            "/api/auth/change-password",
            {"current_password": "admin123", "new_password": "newpass123"},
            format="json",
        )
        self.assertEqual(pwd_res.status_code, 200)

        self.client.credentials()
        relogin = self.client.post(
            "/api/auth/login",
            {"username": "admin", "password": "newpass123"},
            format="json",
        )
        self.assertEqual(relogin.status_code, 200)

    def test_billing_numeric_types_cash_change_and_price_snapshot(self):
        token = self._auth_header()["token"]
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")

        res = self.client.post(
            "/api/bills",
            {
                "payment_method": "CASH",
                "cash_received": 150,
                "discount": 10,
                "items": [
                    {"product_id": self.parotta.id, "quantity": 3},      # 21
                    {"product_id": self.chicken_fry.id, "quantity": 2},  # 100
                ],
            },
            format="json",
        )
        self.assertEqual(res.status_code, 201)
        bill = res.json()["bill"]
        self.assertIsInstance(bill["subtotal"], (int, float))
        self.assertIsInstance(bill["total"], (int, float))
        self.assertEqual(bill["subtotal"], 121.0)
        self.assertEqual(bill["discount"], 10.0)
        self.assertEqual(bill["total"], 111.0)
        self.assertEqual(bill["cash_received"], 150.0)
        self.assertEqual(bill["change_amount"], 39.0)
        self.assertEqual(bill["bill_number_formatted"], "#000001")

        # Update Parotta price; historical bill must stay unchanged
        upd = self.client.put(
            f"/api/products/{self.parotta.id}",
            {"current_price": 15.0},
            format="json",
        )
        self.assertEqual(upd.status_code, 200)
        self.assertIsInstance(upd.json()["product"]["current_price"], (int, float))

        hist = self.client.get(f"/api/bills/{bill['id']}").json()["bill"]
        parotta_item = [i for i in hist["items"] if i["product_name"] == "Parotta"][0]
        self.assertEqual(parotta_item["unit_price"], 7.0)
        self.assertEqual(parotta_item["line_total"], 21.0)

    def test_insufficient_cash_and_bill_cancel_dashboard_exclusion(self):
        token = self._auth_header()["token"]
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")

        bad = self.client.post(
            "/api/bills",
            {
                "payment_method": "CASH",
                "cash_received": 5,
                "items": [{"product_id": self.parotta.id, "quantity": 1}],
            },
            format="json",
        )
        self.assertEqual(bad.status_code, 400)
        self.assertIn("error", bad.json())

        b1 = self.client.post(
            "/api/bills",
            {
                "payment_method": "UPI",
                "items": [{"product_id": self.chicken_fry.id, "quantity": 1}],
            },
            format="json",
        ).json()["bill"]

        b2 = self.client.post(
            "/api/bills",
            {
                "payment_method": "CASH",
                "cash_received": 50,
                "items": [{"product_id": self.chicken_fry.id, "quantity": 1}],
            },
            format="json",
        ).json()["bill"]

        cancel_res = self.client.post(
            f"/api/bills/{b2['id']}/cancel",
            {"reason": "Customer changed order"},
            format="json",
        )
        self.assertEqual(cancel_res.status_code, 200)
        self.assertEqual(cancel_res.json()["bill"]["status"], "CANCELLED")

        today_ist = timezone.localdate().isoformat()
        dash = self.client.get(f"/api/dashboard?date={today_ist}").json()
        self.assertEqual(dash["total_sales"], 50.0)
        self.assertEqual(dash["total_bills"], 1)
        self.assertEqual(dash["upi_sales"], 50.0)
        self.assertEqual(dash["cash_sales"], 0.0)
        self.assertEqual(dash["cancelled_summary"]["count"], 1)
        self.assertEqual(dash["cancelled_summary"]["amount"], 50.0)
        self.assertEqual(b1["status"], "COMPLETED")

    @patch("apps.products.views.upload_image_to_cloudinary")
    def test_product_cloudinary_multipart_upload(self, mock_upload):
        mock_upload.return_value = "https://res.cloudinary.com/demo/image/upload/v1/parotta.jpg"
        token = self._auth_header()["token"]
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")

        img = SimpleUploadedFile("dish.jpg", b"fake-image-bytes", content_type="image/jpeg")
        res = self.client.post(
            "/api/products",
            {
                "name": "Special Parotta",
                "category_id": self.cat_main.id,
                "current_price": "25.00",
                "display_order": "10",
                "image_file": img,
            },
            format="multipart",
        )
        self.assertEqual(res.status_code, 201)
        self.assertEqual(
            res.json()["product"]["image_url"],
            "https://res.cloudinary.com/demo/image/upload/v1/parotta.jpg",
        )
        mock_upload.assert_called_once()

    def test_management_commands_seed_and_create_admin(self):
        out = StringIO()
        call_command("seed_pos", stdout=out)
        self.assertEqual(Category.objects.count(), 4)
        self.assertEqual(Product.objects.count(), 15)
        self.assertEqual(Setting.objects.count(), 7)

        # Idempotent re-run
        call_command("seed_pos", stdout=out)
        self.assertEqual(Category.objects.count(), 4)
        self.assertEqual(Product.objects.count(), 15)

        # create_admin strictly requires env vars
        with patch.dict("os.environ", {"ADMIN_USERNAME": "", "ADMIN_PASSWORD": ""}):
            with self.assertRaises(CommandError):
                call_command("create_admin", stdout=out)

        with patch.dict("os.environ", {"ADMIN_USERNAME": "superpos", "ADMIN_PASSWORD": "StrongPassword123"}):
            call_command("create_admin", stdout=out)
            self.assertTrue(User.objects.filter(username="superpos", is_superuser=True).exists())
