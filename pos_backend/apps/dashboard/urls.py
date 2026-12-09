from django.urls import path
from apps.dashboard.views import (
    DashboardView,
    SalesReportView,
    SettingsView,
    TopProductsReportView,
)

urlpatterns = [
    path("dashboard", DashboardView.as_view(), name="dashboard-summary"),
    path("reports/sales", SalesReportView.as_view(), name="reports-sales"),
    path("reports/top-products", TopProductsReportView.as_view(), name="reports-top-products"),
    path("settings", SettingsView.as_view(), name="shop-settings"),
]
