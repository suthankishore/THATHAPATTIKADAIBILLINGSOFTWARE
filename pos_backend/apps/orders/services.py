from decimal import Decimal, InvalidOperation
from django.db import connection, transaction
from django.db.models import Max
from django.utils import timezone

from apps.orders.models import Bill, BillItem
from apps.products.models import Product


def get_next_bill_number():
    """
    Get sequential bill number using PostgreSQL sequence bill_number_seq,
    with an atomic fallback to max(bill_number) + 1 for SQLite/other engines.
    """
    if connection.vendor == "postgresql":
        with connection.cursor() as cursor:
            cursor.execute("SELECT nextval('bill_number_seq')")
            row = cursor.fetchone()
            if row and row[0]:
                return int(row[0])

    max_num = Bill.objects.select_for_update().aggregate(max_val=Max("bill_number"))["max_val"]
    return (max_num or 0) + 1


@transaction.atomic
def create_bill_transaction(data, user=None):
    """
    Atomic creation of a completed bill with historical product price/name snapshots.
    """
    if not isinstance(data, dict):
        raise ValueError("Invalid request payload")

    items_data = data.get("items")
    if not items_data or not isinstance(items_data, list):
        raise ValueError("Cart cannot be empty")

    payment_method = str(data.get("payment_method", "")).strip().upper()
    if payment_method not in (Bill.PAYMENT_CASH, Bill.PAYMENT_UPI):
        raise ValueError("Payment method must be either 'CASH' or 'UPI'")

    subtotal = Decimal("0.00")
    prepared_items = []

    for item in items_data:
        if not isinstance(item, dict):
            raise ValueError("Invalid cart item format")

        product_id = item.get("product_id")
        try:
            quantity = int(item.get("quantity", 0))
        except (TypeError, ValueError) as exc:
            raise ValueError("Quantity must be a valid integer") from exc

        if quantity <= 0:
            raise ValueError("Quantity must be greater than zero for all items")

        product = Product.objects.filter(id=product_id).first()
        if not product:
            raise ValueError(f"Product ID {product_id} not found")
        if not product.is_active:
            raise ValueError(f"Product '{product.name}' is currently unavailable/disabled")

        unit_price = Decimal(str(product.current_price)).quantize(Decimal("0.01"))
        line_total = (unit_price * quantity).quantize(Decimal("0.01"))
        subtotal += line_total

        prepared_items.append(
            {
                "product": product,
                "product_name_snapshot": product.name,
                "quantity": quantity,
                "unit_price": unit_price,
                "line_total": line_total,
            }
        )

    raw_discount = data.get("discount", 0)
    try:
        discount_val = Decimal(str(0 if raw_discount in (None, "") else raw_discount)).quantize(
            Decimal("0.01")
        )
    except (InvalidOperation, TypeError, ValueError) as exc:
        raise ValueError("Invalid discount amount") from exc

    if discount_val < 0:
        raise ValueError("Discount cannot be negative")
    if discount_val > subtotal:
        discount_val = subtotal

    total = (subtotal - discount_val).quantize(Decimal("0.01"))

    cash_received = None
    change_amount = Decimal("0.00")

    if payment_method == Bill.PAYMENT_CASH:
        cash_received_input = data.get("cash_received")
        if cash_received_input is None or cash_received_input == "":
            raise ValueError("Cash received amount is required for CASH payment")
        try:
            cash_received = Decimal(str(cash_received_input)).quantize(Decimal("0.01"))
        except (InvalidOperation, TypeError, ValueError) as exc:
            raise ValueError("Invalid cash received amount") from exc

        if cash_received < total:
            raise ValueError(
                f"Cash received (₹{cash_received}) is less than total bill amount (₹{total})"
            )
        change_amount = (cash_received - total).quantize(Decimal("0.01"))

    now_utc = timezone.now()
    bill_date_ist = timezone.localtime(now_utc).date()
    bill_number = get_next_bill_number()

    bill = Bill.objects.create(
        bill_number=bill_number,
        bill_date=bill_date_ist,
        completed_at=now_utc,
        subtotal=subtotal,
        discount=discount_val,
        total=total,
        payment_method=payment_method,
        cash_received=cash_received,
        change_amount=change_amount,
        status=Bill.STATUS_COMPLETED,
        created_by=user if user and user.is_authenticated else None,
    )

    BillItem.objects.bulk_create(
        [
            BillItem(
                bill=bill,
                product=p_item["product"],
                product_name_snapshot=p_item["product_name_snapshot"],
                quantity=p_item["quantity"],
                unit_price=p_item["unit_price"],
                line_total=p_item["line_total"],
            )
            for p_item in prepared_items
        ]
    )

    return Bill.objects.prefetch_related("items").get(id=bill.id)
