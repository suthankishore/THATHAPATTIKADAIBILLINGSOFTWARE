from django.urls import path
from apps.orders.views import BillCancelView, BillDetailView, BillListCreateView

urlpatterns = [
    path("bills", BillListCreateView.as_view(), name="bill-list-create"),
    path("bills/<int:bill_id>", BillDetailView.as_view(), name="bill-detail"),
    path("bills/<int:bill_id>/cancel", BillCancelView.as_view(), name="bill-cancel"),
]
