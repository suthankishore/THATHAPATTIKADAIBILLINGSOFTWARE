from datetime import datetime
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.orders.models import Bill
from apps.orders.serializers import BillSerializer
from apps.orders.services import create_bill_transaction


class BillListCreateView(APIView):
    def get(self, request):
        queryset = Bill.objects.prefetch_related("items").all()

        date_str = request.query_params.get("date")
        from_date = request.query_params.get("from_date")
        to_date = request.query_params.get("to_date")
        payment_method = request.query_params.get("payment_method")
        bill_status = request.query_params.get("status")
        bill_number = request.query_params.get("bill_number")

        if date_str:
            try:
                target_date = datetime.strptime(date_str, "%Y-%m-%d").date()
                queryset = queryset.filter(bill_date=target_date)
            except ValueError:
                pass

        if from_date:
            try:
                f_date = datetime.strptime(from_date, "%Y-%m-%d").date()
                queryset = queryset.filter(bill_date__gte=f_date)
            except ValueError:
                pass

        if to_date:
            try:
                t_date = datetime.strptime(to_date, "%Y-%m-%d").date()
                queryset = queryset.filter(bill_date__lte=t_date)
            except ValueError:
                pass

        if payment_method and payment_method.upper() in (Bill.PAYMENT_CASH, Bill.PAYMENT_UPI):
            queryset = queryset.filter(payment_method=payment_method.upper())

        if bill_status and bill_status.upper() in (Bill.STATUS_COMPLETED, Bill.STATUS_CANCELLED):
            queryset = queryset.filter(status=bill_status.upper())

        if bill_number:
            clean_num = bill_number.strip().replace("#", "")
            if clean_num.isdigit():
                queryset = queryset.filter(bill_number=int(clean_num))

        try:
            limit = min(int(request.query_params.get("limit", 100)), 500)
        except (TypeError, ValueError):
            limit = 100

        bills = list(queryset.order_by("-id")[:limit])
        return Response(
            {"bills": BillSerializer(bills, many=True).data, "count": len(bills)},
            status=status.HTTP_200_OK,
        )

    def post(self, request):
        try:
            bill = create_bill_transaction(request.data, user=request.user)
            return Response(
                {
                    "message": "Bill created successfully",
                    "bill": BillSerializer(bill).data,
                },
                status=status.HTTP_201_CREATED,
            )
        except ValueError as ve:
            return Response({"error": str(ve)}, status=status.HTTP_400_BAD_REQUEST)


class BillDetailView(APIView):
    def get(self, request, bill_id):
        bill = get_object_or_404(Bill.objects.prefetch_related("items"), id=bill_id)
        return Response({"bill": BillSerializer(bill).data}, status=status.HTTP_200_OK)


class BillCancelView(APIView):
    def post(self, request, bill_id):
        bill = get_object_or_404(Bill.objects.prefetch_related("items"), id=bill_id)
        if bill.status == Bill.STATUS_CANCELLED:
            return Response(
                {"error": "This bill is already cancelled"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        data = request.data if isinstance(request.data, dict) else {}
        reason = str(data.get("reason", "")).strip()
        if not reason:
            return Response(
                {"error": "Cancellation reason is required"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        bill.status = Bill.STATUS_CANCELLED
        bill.cancelled_at = timezone.now()
        bill.cancelled_by = request.user
        bill.cancellation_reason = reason
        bill.save(
            update_fields=[
                "status",
                "cancelled_at",
                "cancelled_by",
                "cancellation_reason",
                "updated_at",
            ]
        )

        return Response(
            {
                "message": f"Bill #{bill.bill_number:06d} has been cancelled",
                "bill": BillSerializer(bill).data,
            },
            status=status.HTTP_200_OK,
        )
