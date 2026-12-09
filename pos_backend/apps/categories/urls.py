from django.urls import path
from apps.categories.views import CategoryListCreateView

urlpatterns = [
    path("categories", CategoryListCreateView.as_view(), name="category-list-create"),
]
