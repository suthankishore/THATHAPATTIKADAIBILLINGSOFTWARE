import os
import sys
from sqlalchemy import inspect, text

# Add backend folder to sys.path if not present
backend_dir = os.path.dirname(os.path.abspath(__file__))
if backend_dir not in sys.path:
    sys.path.insert(0, backend_dir)

from app import create_app
from app.extensions import db
from app.models.product import Product

DEFAULT_PRODUCT_IMAGES = {
    "Parotta": "https://images.unsplash.com/photo-1626074353765-517a681e40be?w=600&auto=format&fit=crop&q=80",
    "Chapathi": "https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=600&auto=format&fit=crop&q=80",
    "Kal Dosa": "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=600&auto=format&fit=crop&q=80",
    "Nice Dosa": "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600&auto=format&fit=crop&q=80",
    "Egg Kothu Parotta": "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=600&auto=format&fit=crop&q=80",
    "Chicken Kothu Parotta": "https://images.unsplash.com/photo-1606471191009-63994c53433b?w=600&auto=format&fit=crop&q=80",
    "Chicken Fry": "https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=600&auto=format&fit=crop&q=80",
    "Chicken Chops": "https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?w=600&auto=format&fit=crop&q=80",
    "Chicken Oil Chops": "https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?w=600&auto=format&fit=crop&q=80",
    "Kothu Kozhi": "https://images.unsplash.com/photo-1588166524941-3bf61a9c41db?w=600&auto=format&fit=crop&q=80",
    "Beef Curry": "https://images.unsplash.com/photo-1545247181-516773cae754?w=600&auto=format&fit=crop&q=80",
    "Beef Roast": "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=600&auto=format&fit=crop&q=80",
    "Omelette": "https://images.unsplash.com/photo-1510693206972-df098062cb71?w=600&auto=format&fit=crop&q=80",
    "Egg Varuval": "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=600&auto=format&fit=crop&q=80",
    "Half Boil Set": "https://images.unsplash.com/photo-1525351484163-7529414344d8?w=600&auto=format&fit=crop&q=80",
}

def migrate_product_images(app=None):
    """
    Safely adds image_url column to products table if missing
    and updates existing products with default high-quality image URLs.
    """
    if app is None:
        app = create_app()

    with app.app_context():
        inspector = inspect(db.engine)
        columns = [col["name"] for col in inspector.get_columns("products")]
        
        if "image_url" not in columns:
            print("Adding 'image_url' column to 'products' table...")
            with db.engine.connect() as conn:
                conn.execute(text("ALTER TABLE products ADD COLUMN image_url VARCHAR(500);"))
                conn.commit()
            print("Column 'image_url' added successfully.")
        else:
            print("Column 'image_url' already exists on 'products' table.")

        # Populate missing image_urls
        updated_count = 0
        products = Product.query.all()
        for prod in products:
            if not prod.image_url and prod.name in DEFAULT_PRODUCT_IMAGES:
                prod.image_url = DEFAULT_PRODUCT_IMAGES[prod.name]
                updated_count += 1

        if updated_count > 0:
            db.session.commit()
            print(f"Updated {updated_count} products with high-quality image URLs.")
        else:
            print("All products already have image URLs or no updates needed.")

if __name__ == "__main__":
    migrate_product_images()
