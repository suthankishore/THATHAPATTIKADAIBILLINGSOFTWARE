import pytest
from decimal import Decimal
from datetime import datetime, timezone
from app import create_app
from app.config import Config
from app.extensions import db
from app.models.admin import Admin
from app.models.category import Category
from app.models.product import Product
from app.models.bill import Bill
from app.models.bill_item import BillItem
from app.models.setting import Setting

class TestConfig(Config):
    TESTING = True
    SQLALCHEMY_DATABASE_URI = "sqlite:///:memory:"
    WTF_CSRF_ENABLED = False

@pytest.fixture
def app():
    app = create_app(TestConfig)
    with app.app_context():
        db.create_all()
        # Seed test admin
        admin = Admin(username="admin", is_active=True)
        admin.set_password("admin123")
        db.session.add(admin)

        # Seed categories
        cat1 = Category(name="Main Dish", display_order=1)
        cat2 = Category(name="Chicken", display_order=2)
        db.session.add_all([cat1, cat2])
        db.session.flush()

        # Seed products
        p1 = Product(name="Parotta", category_id=cat1.id, current_price=Decimal("7.00"), display_order=1)
        p2 = Product(name="Chicken Fry", category_id=cat2.id, current_price=Decimal("50.00"), display_order=2)
        db.session.add_all([p1, p2])

        db.session.commit()
        yield app
        db.session.remove()
        db.drop_all()

@pytest.fixture
def client(app):
    return app.test_client()

@pytest.fixture
def auth_headers(client):
    res = client.post("/api/auth/login", json={"username": "admin", "password": "admin123"})
    token = res.get_json()["token"]
    return {"Authorization": f"Bearer {token}"}
