from decimal import Decimal
from flask import Blueprint, request, jsonify
from app.extensions import db
from app.models.product import Product
from app.models.category import Category
from app.utils.auth_helpers import login_required

products_bp = Blueprint("products", __name__, url_prefix="/api")

@products_bp.route("/categories", methods=["GET"])
def get_categories():
    categories = Category.query.order_by(Category.display_order.asc()).all()
    return jsonify({"categories": [c.to_dict() for c in categories]}), 200

@products_bp.route("/categories", methods=["POST"])
@login_required
def create_category():
    data = request.get_json() or {}
    name = str(data.get("name", "")).strip()
    if not name:
        return jsonify({"error": "Category name is required"}), 400

    existing = Category.query.filter(Category.name.ilike(name)).first()
    if existing:
        return jsonify({"error": "Category with this name already exists"}), 400

    display_order = int(data.get("display_order", 0))
    category = Category(name=name, display_order=display_order)
    db.session.add(category)
    db.session.commit()
    return jsonify({"message": "Category created", "category": category.to_dict()}), 201

@products_bp.route("/products", methods=["GET"])
def get_products():
    category_id = request.args.get("category_id")
    include_inactive = request.args.get("include_inactive", "false").lower() == "true"

    query = Product.query
    if not include_inactive:
        query = query.filter_by(is_active=True)
    if category_id:
        query = query.filter_by(category_id=category_id)

    products = query.order_by(Product.display_order.asc(), Product.id.asc()).all()
    return jsonify({"products": [p.to_dict() for p in products]}), 200

@products_bp.route("/products", methods=["POST"])
@login_required
def create_product():
    data = request.get_json() or {}
    name = str(data.get("name", "")).strip()
    category_id = data.get("category_id")
    price_val = data.get("current_price")
    display_order = int(data.get("display_order", 0))

    if not name:
        return jsonify({"error": "Product name is required"}), 400
    if not category_id:
        return jsonify({"error": "Category ID is required"}), 400
    if price_val is None:
        return jsonify({"error": "Current price is required"}), 400

    try:
        current_price = Decimal(str(price_val)).quantize(Decimal("0.01"))
        if current_price < 0:
            return jsonify({"error": "Price cannot be negative"}), 400
    except Exception:
        return jsonify({"error": "Invalid price value"}), 400

    category = Category.query.get(category_id)
    if not category:
        return jsonify({"error": "Category does not exist"}), 400

    raw_image = data.get("image_url")
    image_url = str(raw_image).strip() if raw_image else None

    product = Product(
        name=name,
        category_id=category_id,
        current_price=current_price,
        image_url=image_url,
        display_order=display_order,
        is_active=True
    )
    db.session.add(product)
    db.session.commit()
    return jsonify({"message": "Product created successfully", "product": product.to_dict()}), 201

@products_bp.route("/products/<int:product_id>", methods=["PUT"])
@login_required
def update_product(product_id):
    product = Product.query.get_or_404(product_id)
    data = request.get_json() or {}

    if "name" in data:
        name = str(data["name"]).strip()
        if not name:
            return jsonify({"error": "Product name cannot be empty"}), 400
        product.name = name

    if "category_id" in data:
        category = Category.query.get(data["category_id"])
        if not category:
            return jsonify({"error": "Invalid category ID"}), 400
        product.category_id = data["category_id"]

    if "current_price" in data:
        try:
            price = Decimal(str(data["current_price"])).quantize(Decimal("0.01"))
            if price < 0:
                return jsonify({"error": "Price cannot be negative"}), 400
            product.current_price = price
        except Exception:
            return jsonify({"error": "Invalid price"}), 400

    if "image_url" in data:
        raw_img = data.get("image_url")
        product.image_url = str(raw_img).strip() if raw_img else None

    if "display_order" in data:
        product.display_order = int(data["display_order"])

    if "is_active" in data:
        product.is_active = bool(data["is_active"])

    db.session.commit()
    return jsonify({"message": "Product updated successfully", "product": product.to_dict()}), 200

@products_bp.route("/products/<int:product_id>/status", methods=["PATCH"])
@login_required
def toggle_product_status(product_id):
    product = Product.query.get_or_404(product_id)
    data = request.get_json() or {}

    if "is_active" in data:
        product.is_active = bool(data["is_active"])
    else:
        product.is_active = not product.is_active

    db.session.commit()
    return jsonify({
        "message": f"Product {'activated' if product.is_active else 'disabled'} successfully",
        "product": product.to_dict()
    }), 200
