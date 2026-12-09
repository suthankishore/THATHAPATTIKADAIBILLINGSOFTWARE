from decimal import Decimal, InvalidOperation
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.categories.models import Category
from apps.products.models import Product
from apps.products.serializers import ProductSerializer
from core.cloudinary_utils import upload_image_to_cloudinary


def _parse_bool(value):
    if isinstance(value, bool):
        return value
    return str(value).strip().lower() in ("true", "1", "yes")


def _parse_price(value):
    try:
        price = Decimal(str(value)).quantize(Decimal("0.01"))
    except (InvalidOperation, TypeError, ValueError) as exc:
        raise ValueError("Invalid price value") from exc
    if price < 0:
        raise ValueError("Price cannot be negative")
    return price


class ProductListCreateView(APIView):
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get_permissions(self):
        if self.request.method == "GET":
            return [AllowAny()]
        return [IsAuthenticated()]

    def get(self, request):
        category_id = request.query_params.get("category_id")
        include_inactive = (
            str(request.query_params.get("include_inactive", "false")).lower() == "true"
        )

        queryset = Product.objects.select_related("category").all()
        if not include_inactive:
            queryset = queryset.filter(is_active=True)
        if category_id:
            queryset = queryset.filter(category_id=category_id)

        products = queryset.order_by("display_order", "id")
        return Response(
            {"products": ProductSerializer(products, many=True).data},
            status=status.HTTP_200_OK,
        )

    def post(self, request):
        data = request.data
        name = str(data.get("name", "")).strip()
        category_id = data.get("category_id")
        price_val = data.get("current_price")

        if not name:
            return Response(
                {"error": "Product name is required"},
                status=status.HTTP_400_BAD_REQUEST,
            )
        if not category_id:
            return Response(
                {"error": "Category ID is required"},
                status=status.HTTP_400_BAD_REQUEST,
            )
        if price_val is None or price_val == "":
            return Response(
                {"error": "Current price is required"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            current_price = _parse_price(price_val)
        except ValueError as err:
            return Response({"error": str(err)}, status=status.HTTP_400_BAD_REQUEST)

        category = Category.objects.filter(id=category_id).first()
        if not category:
            return Response(
                {"error": "Category does not exist"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            display_order = int(data.get("display_order", 0) or 0)
        except (TypeError, ValueError):
            return Response(
                {"error": "Invalid display_order value"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        image_file = request.FILES.get("image_file")
        if image_file:
            try:
                image_url = upload_image_to_cloudinary(image_file)
            except ValueError as err:
                return Response({"error": str(err)}, status=status.HTTP_400_BAD_REQUEST)
        else:
            raw_image = data.get("image_url")
            image_url = str(raw_image).strip() if raw_image else None

        product = Product.objects.create(
            name=name,
            category=category,
            current_price=current_price,
            image_url=image_url,
            display_order=display_order,
            is_active=True,
        )
        return Response(
            {
                "message": "Product created successfully",
                "product": ProductSerializer(product).data,
            },
            status=status.HTTP_201_CREATED,
        )


class ProductUpdateView(APIView):
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def put(self, request, product_id):
        product = get_object_or_404(Product, id=product_id)
        data = request.data

        if "name" in data:
            name = str(data.get("name", "")).strip()
            if not name:
                return Response(
                    {"error": "Product name cannot be empty"},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            product.name = name

        if "category_id" in data:
            category = Category.objects.filter(id=data.get("category_id")).first()
            if not category:
                return Response(
                    {"error": "Invalid category ID"},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            product.category = category

        if "current_price" in data:
            try:
                product.current_price = _parse_price(data.get("current_price"))
            except ValueError as err:
                return Response({"error": str(err)}, status=status.HTTP_400_BAD_REQUEST)

        image_file = request.FILES.get("image_file")
        if image_file:
            try:
                product.image_url = upload_image_to_cloudinary(image_file)
            except ValueError as err:
                return Response({"error": str(err)}, status=status.HTTP_400_BAD_REQUEST)
        elif "image_url" in data:
            raw_img = data.get("image_url")
            product.image_url = str(raw_img).strip() if raw_img else None

        if "display_order" in data:
            try:
                product.display_order = int(data.get("display_order") or 0)
            except (TypeError, ValueError):
                return Response(
                    {"error": "Invalid display_order value"},
                    status=status.HTTP_400_BAD_REQUEST,
                )

        if "is_active" in data:
            product.is_active = _parse_bool(data.get("is_active"))

        product.save()
        return Response(
            {
                "message": "Product updated successfully",
                "product": ProductSerializer(product).data,
            },
            status=status.HTTP_200_OK,
        )


class ProductStatusToggleView(APIView):
    def patch(self, request, product_id):
        product = get_object_or_404(Product, id=product_id)
        data = request.data if isinstance(request.data, dict) else {}

        if "is_active" in data:
            product.is_active = _parse_bool(data.get("is_active"))
        else:
            product.is_active = not product.is_active

        product.save(update_fields=["is_active", "updated_at"])
        state_label = "activated" if product.is_active else "disabled"
        return Response(
            {
                "message": f"Product {state_label} successfully",
                "product": ProductSerializer(product).data,
            },
            status=status.HTTP_200_OK,
        )
