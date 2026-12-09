from django.urls import path
from apps.products.views import (
    ProductListCreateView,
    ProductStatusToggleView,
    ProductUpdateView,
)

urlpatterns = [
    path("products", ProductListCreateView.as_view(), name="product-list-create"),
    path("products/<int:product_id>", ProductUpdateView.as_view(), name="product-update"),
    path(
        "products/<int:product_id>/status",
        ProductStatusToggleView.as_view(),
        name="product-status-toggle",
    ),
]
