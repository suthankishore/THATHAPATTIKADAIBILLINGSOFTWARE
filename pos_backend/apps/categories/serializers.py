from rest_framework import serializers
from apps.categories.models import Category


class CategorySerializer(serializers.ModelSerializer):
    products_count = serializers.SerializerMethodField()

    class Meta:
        model = Category
        fields = ["id", "name", "display_order", "is_active", "products_count"]

    def get_products_count(self, obj):
        if hasattr(obj, "active_products_count"):
            return obj.active_products_count
        return obj.products.filter(is_active=True).count()
