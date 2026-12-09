from django.db.models import Count, Q
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.categories.models import Category
from apps.categories.serializers import CategorySerializer


class CategoryListCreateView(APIView):
    def get_permissions(self):
        if self.request.method == "GET":
            return [AllowAny()]
        return [IsAuthenticated()]

    def get(self, request):
        categories = (
            Category.objects.annotate(
                active_products_count=Count("products", filter=Q(products__is_active=True))
            )
            .order_by("display_order", "id")
        )
        return Response(
            {"categories": CategorySerializer(categories, many=True).data},
            status=status.HTTP_200_OK,
        )

    def post(self, request):
        data = request.data if isinstance(request.data, dict) else {}
        name = str(data.get("name", "")).strip()
        if not name:
            return Response(
                {"error": "Category name is required"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if Category.objects.filter(name__iexact=name).exists():
            return Response(
                {"error": "Category with this name already exists"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            display_order = int(data.get("display_order", 0) or 0)
        except (TypeError, ValueError):
            return Response(
                {"error": "Invalid display_order value"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        category = Category.objects.create(name=name, display_order=display_order)
        return Response(
            {"message": "Category created", "category": CategorySerializer(category).data},
            status=status.HTTP_201_CREATED,
        )
