import os
from decimal import Decimal
from sqlalchemy import text
from app import create_app
from app.extensions import db
from app.models.admin import Admin
from app.models.category import Category
from app.models.product import Product
from app.models.setting import Setting

CATEGORIES = [
    {"name": "Main Dish", "display_order": 1},
    {"name": "Chicken", "display_order": 2},
    {"name": "Beef", "display_order": 3},
    {"name": "Egg", "display_order": 4},
]

PRODUCTS = [
    # Main Dish
    {"category": "Main Dish", "name": "Parotta", "price": "7.00", "display_order": 1, "image_url": "https://images.unsplash.com/photo-1626074353765-517a681e40be?w=600&auto=format&fit=crop&q=80"},
    {"category": "Main Dish", "name": "Chapathi", "price": "5.00", "display_order": 2, "image_url": "https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=600&auto=format&fit=crop&q=80"},
    {"category": "Main Dish", "name": "Kal Dosa", "price": "10.00", "display_order": 3, "image_url": "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=600&auto=format&fit=crop&q=80"},
    {"category": "Main Dish", "name": "Nice Dosa", "price": "30.00", "display_order": 4, "image_url": "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600&auto=format&fit=crop&q=80"},
    {"category": "Main Dish", "name": "Egg Kothu Parotta", "price": "80.00", "display_order": 5, "image_url": "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=600&auto=format&fit=crop&q=80"},
    {"category": "Main Dish", "name": "Chicken Kothu Parotta", "price": "100.00", "display_order": 6, "image_url": "https://images.unsplash.com/photo-1606471191009-63994c53433b?w=600&auto=format&fit=crop&q=80"},
    # Chicken
    {"category": "Chicken", "name": "Chicken Fry", "price": "50.00", "display_order": 1, "image_url": "https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=600&auto=format&fit=crop&q=80"},
    {"category": "Chicken", "name": "Chicken Chops", "price": "50.00", "display_order": 2, "image_url": "https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?w=600&auto=format&fit=crop&q=80"},
    {"category": "Chicken", "name": "Chicken Oil Chops", "price": "60.00", "display_order": 3, "image_url": "https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?w=600&auto=format&fit=crop&q=80"},
    {"category": "Chicken", "name": "Kothu Kozhi", "price": "60.00", "display_order": 4, "image_url": "https://images.unsplash.com/photo-1588166524941-3bf61a9c41db?w=600&auto=format&fit=crop&q=80"},
    # Beef
    {"category": "Beef", "name": "Beef Curry", "price": "70.00", "display_order": 1, "image_url": "https://images.unsplash.com/photo-1545247181-516773cae754?w=600&auto=format&fit=crop&q=80"},
    {"category": "Beef", "name": "Beef Roast", "price": "80.00", "display_order": 2, "image_url": "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=600&auto=format&fit=crop&q=80"},
    # Egg
    {"category": "Egg", "name": "Omelette", "price": "15.00", "display_order": 1, "image_url": "https://images.unsplash.com/photo-1510693206972-df098062cb71?w=600&auto=format&fit=crop&q=80"},
    {"category": "Egg", "name": "Egg Varuval", "price": "30.00", "display_order": 2, "image_url": "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=600&auto=format&fit=crop&q=80"},
    {"category": "Egg", "name": "Half Boil Set", "price": "20.00", "display_order": 3, "image_url": "https://images.unsplash.com/photo-1525351484163-7529414344d8?w=600&auto=format&fit=crop&q=80"},
]

DEFAULT_SETTINGS = {
    "shop_name": "Thatha Patti Kadai",
    "tagline": "சாப்பிடலாம் வாங்க",
    "address": "No. 12, South Street, Madurai, Tamil Nadu",
    "phone": "+91 98765 43210",
    "bill_prefix": "TPK-",
    "receipt_footer": "Thank you for dining with us! Visit again!",
    "upi_id": "thathapattikadai@upi"
}

def seed_database():
    app = create_app()
    with app.app_context():
        print("Creating tables...")
        db.create_all()

        # Try to create PostgreSQL sequence for bill numbering
        try:
            db.session.execute(text("CREATE SEQUENCE IF NOT EXISTS bill_number_seq START WITH 1 INCREMENT BY 1;"))
            db.session.commit()
            print("PostgreSQL bill_number_seq sequence ensured.")
        except Exception as e:
            db.session.rollback()
            print(f"Note: Sequence creation notice (normal for non-PostgreSQL): {e}")

        # Seed Admin
        admin = Admin.query.filter_by(username="admin").first()
        if not admin:
            admin = Admin(username="admin", is_active=True)
            admin.set_password("admin123")
            db.session.add(admin)
            print("Admin account created: username='admin', password='admin123'")
        else:
            print("Admin account already exists.")

        # Seed Categories
        cat_map = {}
        for c in CATEGORIES:
            cat = Category.query.filter_by(name=c["name"]).first()
            if not cat:
                cat = Category(name=c["name"], display_order=c["display_order"], is_active=True)
                db.session.add(cat)
                db.session.flush()
                print(f"Created category: {c['name']}")
            cat_map[c["name"]] = cat

        # Seed Products
        for p in PRODUCTS:
            cat = cat_map.get(p["category"])
            if not cat:
                continue
            prod = Product.query.filter_by(name=p["name"]).first()
            if not prod:
                prod = Product(
                    category_id=cat.id,
                    name=p["name"],
                    current_price=Decimal(p["price"]),
                    image_url=p.get("image_url"),
                    display_order=p["display_order"],
                    is_active=True
                )
                db.session.add(prod)
                print(f"Created product: {p['name']} (Rs. {p['price']}) in {p['category']}")
            elif not prod.image_url and p.get("image_url"):
                prod.image_url = p.get("image_url")
                print(f"Updated product image for: {p['name']}")

        # Seed Settings
        for key, val in DEFAULT_SETTINGS.items():
            setting = Setting.query.filter_by(key=key).first()
            if not setting:
                setting = Setting(key=key, value=val)
                db.session.add(setting)

        db.session.commit()
        print("Database seeding completed successfully!")

if __name__ == "__main__":
    seed_database()
