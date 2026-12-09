from rest_framework import serializers
from apps.orders.models import Bill, BillItem


class BillItemSerializer(serializers.ModelSerializer):
    bill_id = serializers.IntegerField(read_only=True)
    product_id = serializers.IntegerField(read_only=True, allow_null=True)
    product_name = serializers.CharField(source="product_name_snapshot", read_only=True)
    unit_price = serializers.DecimalField(
        max_digits=10, decimal_places=2, coerce_to_string=False
    )
    line_total = serializers.DecimalField(
        max_digits=10, decimal_places=2, coerce_to_string=False
    )

    class Meta:
        model = BillItem
        fields = [
            "id",
            "bill_id",
            "product_id",
            "product_name",
            "quantity",
            "unit_price",
            "line_total",
        ]


class BillSerializer(serializers.ModelSerializer):
    bill_number_formatted = serializers.SerializerMethodField()
    subtotal = serializers.DecimalField(
        max_digits=10, decimal_places=2, coerce_to_string=False
    )
    discount = serializers.DecimalField(
        max_digits=10, decimal_places=2, coerce_to_string=False
    )
    total = serializers.DecimalField(
        max_digits=10, decimal_places=2, coerce_to_string=False
    )
    cash_received = serializers.DecimalField(
        max_digits=10, decimal_places=2, coerce_to_string=False, allow_null=True
    )
    change_amount = serializers.DecimalField(
        max_digits=10, decimal_places=2, coerce_to_string=False
    )
    created_by = serializers.IntegerField(source="created_by_id", read_only=True, allow_null=True)
    cancelled_by = serializers.IntegerField(source="cancelled_by_id", read_only=True, allow_null=True)
    items_count = serializers.SerializerMethodField()
    items = BillItemSerializer(many=True, read_only=True)

    class Meta:
        model = Bill
        fields = [
            "id",
            "bill_number",
            "bill_number_formatted",
            "bill_date",
            "completed_at",
            "subtotal",
            "discount",
            "total",
            "payment_method",
            "cash_received",
            "change_amount",
            "status",
            "created_by",
            "cancelled_at",
            "cancelled_by",
            "cancellation_reason",
            "items_count",
            "items",
        ]

    def get_bill_number_formatted(self, obj):
        return f"#{obj.bill_number:06d}"

    def get_items_count(self, obj):
        return obj.items.count() if hasattr(obj, "items") else 0
