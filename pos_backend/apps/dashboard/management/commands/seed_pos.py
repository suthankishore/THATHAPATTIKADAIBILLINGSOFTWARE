from decimal import Decimal
from django.core.management.base import BaseCommand
from django.db import connection

from apps.categories.models import Category
from apps.dashboard.models import Setting
from apps.dashboard.views import DEFAULT_SETTINGS
from apps.products.models import Product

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


class Command(BaseCommand):
    help = "Idempotently seed categories, products, default shop settings, and PostgreSQL bill_number_seq."

    def handle(self, *args, **options):
        if connection.vendor == "postgresql":
            with connection.cursor() as cursor:
                cursor.execute(
                    "CREATE SEQUENCE IF NOT EXISTS bill_number_seq START WITH 1 INCREMENT BY 1;"
                )
            self.stdout.write(self.style.SUCCESS("PostgreSQL bill_number_seq sequence ensured."))

        cat_map = {}
        for cat_data in CATEGORIES:
            cat, created = Category.objects.get_or_create(
                name=cat_data["name"],
                defaults={
                    "display_order": cat_data["display_order"],
                    "is_active": True,
                },
            )
            cat_map[cat_data["name"]] = cat
            if created:
                self.stdout.write(f"Created category: {cat.name}")

        for prod_data in PRODUCTS:
            cat = cat_map.get(prod_data["category"])
            if not cat:
                continue
            prod = Product.objects.filter(name=prod_data["name"]).first()
            if not prod:
                Product.objects.create(
                    category=cat,
                    name=prod_data["name"],
                    current_price=Decimal(prod_data["price"]),
                    image_url=prod_data["image_url"],
                    display_order=prod_data["display_order"],
                    is_active=True,
                )
                self.stdout.write(
                    f"Created product: {prod_data['name']} (Rs. {prod_data['price']}) in {prod_data['category']}"
                )
            elif not prod.image_url and prod_data.get("image_url"):
                prod.image_url = prod_data["image_url"]
                prod.save(update_fields=["image_url"])
                self.stdout.write(f"Updated product image for: {prod.name}")

        for key, val in DEFAULT_SETTINGS.items():
            Setting.objects.get_or_create(key=key, defaults={"value": val})

        self.stdout.write(self.style.SUCCESS("POS database seeding completed successfully!"))
