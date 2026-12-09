from datetime import datetime, timedelta
from decimal import Decimal
from django.db.models import Case, Count, DecimalField, F, Q, Sum, Value, When
from django.db.models.functions import Coalesce
from django.utils import timezone
from rest_framework import status
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.dashboard.models import Setting
from apps.orders.models import Bill, BillItem
from core.cloudinary_utils import upload_image_to_cloudinary

DEFAULT_SETTINGS = {
    "shop_name": "Thatha Patti Kadai",
    "tagline": "சாப்பிடலாம் வாங்க",
    "address": "No. 12, South Street, Madurai, Tamil Nadu",
    "phone": "+91 98765 43210",
    "bill_prefix": "TPK-",
    "receipt_footer": "Thank you for dining with us! Visit again!",
    "upi_id": "thathapattikadai@upi",
}


def _get_merged_settings():
    stored = {s.key: s.value for s in Setting.objects.all()}
    result = {k: stored.get(k, v) for k, v in DEFAULT_SETTINGS.items()}
    if "logo_url" in stored:
        result["logo_url"] = stored["logo_url"]
    return result


class DashboardView(APIView):
    def get(self, request):
        date_str = request.query_params.get("date")
        if date_str:
            try:
                target_date = datetime.strptime(date_str, "%Y-%m-%d").date()
            except ValueError:
                return Response(
                    {"error": "Invalid date format. Expected YYYY-MM-DD"},
                    status=status.HTTP_400_BAD_REQUEST,
                )
        else:
            target_date = timezone.localdate()

        zero = Value(Decimal("0.00"), output_field=DecimalField(max_digits=10, decimal_places=2))

        completed_stats = Bill.objects.filter(
            bill_date=target_date, status=Bill.STATUS_COMPLETED
        ).aggregate(
            total_bills=Count("id"),
            total_sales=Coalesce(Sum("total"), zero),
            cash_sales=Coalesce(
                Sum(
                    Case(
                        When(payment_method=Bill.PAYMENT_CASH, then="total"),
                        default=zero,
                        output_field=DecimalField(max_digits=10, decimal_places=2),
                    )
                ),
                zero,
            ),
            upi_sales=Coalesce(
                Sum(
                    Case(
                        When(payment_method=Bill.PAYMENT_UPI, then="total"),
                        default=zero,
                        output_field=DecimalField(max_digits=10, decimal_places=2),
                    )
                ),
                zero,
            ),
        )

        total_bills = completed_stats["total_bills"] or 0
        total_sales = float(completed_stats["total_sales"] or 0)
        cash_sales = float(completed_stats["cash_sales"] or 0)
        upi_sales = float(completed_stats["upi_sales"] or 0)
        average_bill = round(total_sales / total_bills, 2) if total_bills > 0 else 0.0

        cancelled_stats = Bill.objects.filter(
            bill_date=target_date, status=Bill.STATUS_CANCELLED
        ).aggregate(
            cancelled_count=Count("id"),
            cancelled_amount=Coalesce(Sum("total"), zero),
        )

        top_products_qs = (
            BillItem.objects.filter(
                bill__bill_date=target_date,
                bill__status=Bill.STATUS_COMPLETED,
            )
            .values(name=F("product_name_snapshot"))
            .annotate(
                total_quantity=Sum("quantity"),
                total_amount=Sum("line_total"),
            )
            .order_by("-total_quantity")[:10]
        )

        top_products = [
            {
                "name": row["name"],
                "quantity_sold": int(row["total_quantity"] or 0),
                "total_revenue": float(row["total_amount"] or 0),
            }
            for row in top_products_qs
        ]

        return Response(
            {
                "date": target_date.isoformat(),
                "total_sales": total_sales,
                "total_bills": total_bills,
                "total_orders": total_bills,
                "cash_sales": cash_sales,
                "upi_sales": upi_sales,
                "average_bill": average_bill,
                "top_selling_products": top_products,
                "cancelled_summary": {
                    "count": cancelled_stats["cancelled_count"] or 0,
                    "amount": float(cancelled_stats["cancelled_amount"] or 0),
                },
            },
            status=status.HTTP_200_OK,
        )


class SalesReportView(APIView):
    def get(self, request):
        today = timezone.localdate()
        from_date_str = request.query_params.get("from_date")
        to_date_str = request.query_params.get("to_date")

        try:
            from_date = (
                datetime.strptime(from_date_str, "%Y-%m-%d").date()
                if from_date_str
                else (today - timedelta(days=30))
            )
            to_date = (
                datetime.strptime(to_date_str, "%Y-%m-%d").date()
                if to_date_str
                else today
            )
        except ValueError:
            return Response(
                {"error": "Invalid date format. Expected YYYY-MM-DD"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        zero = Value(Decimal("0.00"), output_field=DecimalField(max_digits=10, decimal_places=2))

        completed_stats = Bill.objects.filter(
            bill_date__gte=from_date,
            bill_date__lte=to_date,
            status=Bill.STATUS_COMPLETED,
        ).aggregate(
            total_bills=Count("id"),
            total_sales=Coalesce(Sum("total"), zero),
            cash_sales=Coalesce(
                Sum(
                    Case(
                        When(payment_method=Bill.PAYMENT_CASH, then="total"),
                        default=zero,
                        output_field=DecimalField(max_digits=10, decimal_places=2),
                    )
                ),
                zero,
            ),
            upi_sales=Coalesce(
                Sum(
                    Case(
                        When(payment_method=Bill.PAYMENT_UPI, then="total"),
                        default=zero,
                        output_field=DecimalField(max_digits=10, decimal_places=2),
                    )
                ),
                zero,
            ),
        )

        total_bills = completed_stats["total_bills"] or 0
        total_sales = float(completed_stats["total_sales"] or 0)
        cash_sales = float(completed_stats["cash_sales"] or 0)
        upi_sales = float(completed_stats["upi_sales"] or 0)
        average_bill = round(total_sales / total_bills, 2) if total_bills > 0 else 0.0

        cancelled_stats = Bill.objects.filter(
            bill_date__gte=from_date,
            bill_date__lte=to_date,
            status=Bill.STATUS_CANCELLED,
        ).aggregate(
            count=Count("id"),
            amount=Coalesce(Sum("total"), zero),
        )

        daily_records = (
            Bill.objects.filter(
                bill_date__gte=from_date,
                bill_date__lte=to_date,
                status=Bill.STATUS_COMPLETED,
            )
            .values("bill_date")
            .annotate(
                bills_count=Count("id"),
                daily_total=Coalesce(Sum("total"), zero),
                cash_total=Coalesce(
                    Sum(
                        Case(
                            When(payment_method=Bill.PAYMENT_CASH, then="total"),
                            default=zero,
                            output_field=DecimalField(max_digits=10, decimal_places=2),
                        )
                    ),
                    zero,
                ),
                upi_total=Coalesce(
                    Sum(
                        Case(
                            When(payment_method=Bill.PAYMENT_UPI, then="total"),
                            default=zero,
                            output_field=DecimalField(max_digits=10, decimal_places=2),
                        )
                    ),
                    zero,
                ),
            )
            .order_by("-bill_date")
        )

        breakdown = [
            {
                "date": row["bill_date"].isoformat(),
                "bills_count": row["bills_count"],
                "daily_total": float(row["daily_total"] or 0),
                "cash_total": float(row["cash_total"] or 0),
                "upi_total": float(row["upi_total"] or 0),
            }
            for row in daily_records
        ]

        return Response(
            {
                "from_date": from_date.isoformat(),
                "to_date": to_date.isoformat(),
                "total_sales": total_sales,
                "total_bills": total_bills,
                "cash_sales": cash_sales,
                "upi_sales": upi_sales,
                "average_bill": average_bill,
                "cancelled_bills": {
                    "count": cancelled_stats["count"] or 0,
                    "amount": float(cancelled_stats["amount"] or 0),
                },
                "daily_breakdown": breakdown,
            },
            status=status.HTTP_200_OK,
        )


class TopProductsReportView(APIView):
    def get(self, request):
        today = timezone.localdate()
        from_date_str = request.query_params.get("from_date")
        to_date_str = request.query_params.get("to_date")

        try:
            from_date = (
                datetime.strptime(from_date_str, "%Y-%m-%d").date()
                if from_date_str
                else (today - timedelta(days=30))
            )
            to_date = (
                datetime.strptime(to_date_str, "%Y-%m-%d").date()
                if to_date_str
                else today
            )
        except ValueError:
            return Response(
                {"error": "Invalid date format. Expected YYYY-MM-DD"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        qs = (
            BillItem.objects.filter(
                bill__bill_date__gte=from_date,
                bill__bill_date__lte=to_date,
                bill__status=Bill.STATUS_COMPLETED,
            )
            .values(name=F("product_name_snapshot"))
            .annotate(
                total_quantity=Sum("quantity"),
                total_revenue=Sum("line_total"),
            )
            .order_by("-total_quantity")[:50]
        )

        top_products = [
            {
                "name": row["name"],
                "quantity_sold": int(row["total_quantity"] or 0),
                "total_revenue": float(row["total_revenue"] or 0),
            }
            for row in qs
        ]

        return Response(
            {
                "from_date": from_date.isoformat(),
                "to_date": to_date.isoformat(),
                "top_products": top_products,
            },
            status=status.HTTP_200_OK,
        )


class SettingsView(APIView):
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get_permissions(self):
        if self.request.method == "GET":
            return [AllowAny()]
        return [IsAuthenticated()]

    def get(self, request):
        return Response({"settings": _get_merged_settings()}, status=status.HTTP_200_OK)

    def put(self, request):
        data = request.data

        logo_file = request.FILES.get("logo_file")
        if logo_file:
            try:
                logo_url = upload_image_to_cloudinary(logo_file, folder="thatha_patti_kadai/branding")
                Setting.set_value("logo_url", logo_url)
            except ValueError as err:
                return Response({"error": str(err)}, status=status.HTTP_400_BAD_REQUEST)
        elif "logo_url" in data and data.get("logo_url"):
            Setting.set_value("logo_url", str(data.get("logo_url")).strip())

        for key in DEFAULT_SETTINGS.keys():
            if key in data:
                Setting.set_value(key, str(data[key]).strip())

        return Response(
            {
                "message": "Settings updated successfully",
                "settings": _get_merged_settings(),
            },
            status=status.HTTP_200_OK,
        )
