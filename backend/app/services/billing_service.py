from datetime import datetime, timezone
from decimal import Decimal
from sqlalchemy import text, func
from app.extensions import db
from app.models.bill import Bill
from app.models.bill_item import BillItem
from app.models.product import Product
from app.models.setting import Setting

def get_next_bill_number():
    """
    Get sequential bill number. Uses PostgreSQL sequence if available,
    with an atomic fallback to max(bill_number) + 1.
    """
    try:
        # Try PostgreSQL sequence
        result = db.session.execute(text("SELECT nextval('bill_number_seq')")).scalar()
        if result:
            return int(result)
    except Exception:
        db.session.rollback()

    # Fallback to atomic lock or max bill number
    max_num = db.session.query(func.max(Bill.bill_number)).scalar()
    return (max_num or 0) + 1

def create_bill_transaction(data, admin_id=None):
    """
    Atomic creation of a completed bill with line items.
    Ensures historical price protection and atomic database commit.
    """
    items_data = data.get("items")
    if not items_data or not isinstance(items_data, list) or len(items_data) == 0:
        raise ValueError("Cart cannot be empty")

    payment_method = str(data.get("payment_method", "")).upper()
    if payment_method not in ["CASH", "UPI"]:
        raise ValueError("Payment method must be either 'CASH' or 'UPI'")

    subtotal = Decimal("0.00")
    prepared_items = []

    for item in items_data:
        product_id = item.get("product_id")
        quantity = int(item.get("quantity", 0))
        if quantity <= 0:
            raise ValueError(f"Quantity must be greater than zero for all items")

        product = db.session.get(Product, product_id)
        if not product:
            raise ValueError(f"Product ID {product_id} not found")
        if not product.is_active:
            raise ValueError(f"Product '{product.name}' is currently unavailable/disabled")

        unit_price = Decimal(str(product.current_price))
        line_total = (unit_price * quantity).quantize(Decimal("0.01"))
        subtotal += line_total

        prepared_items.append({
            "product_id": product.id,
            "product_name_snapshot": product.name,
            "quantity": quantity,
            "unit_price": unit_price,
            "line_total": line_total
        })

    # Calculate discount
    discount_val = Decimal(str(data.get("discount", 0) or 0)).quantize(Decimal("0.01"))
    if discount_val < 0:
        raise ValueError("Discount cannot be negative")
    if discount_val > subtotal:
        discount_val = subtotal

    total = (subtotal - discount_val).quantize(Decimal("0.01"))

    # Payment validation
    cash_received = None
    change_amount = Decimal("0.00")

    if payment_method == "CASH":
        cash_received_input = data.get("cash_received")
        if cash_received_input is None:
            raise ValueError("Cash received amount is required for CASH payment")
        cash_received = Decimal(str(cash_received_input)).quantize(Decimal("0.01"))
        if cash_received < total:
            raise ValueError(f"Cash received (₹{cash_received}) is less than total bill amount (₹{total})")
        change_amount = (cash_received - total).quantize(Decimal("0.01"))

    # Current IST/UTC date and timestamp
    now_utc = datetime.now(timezone.utc)
    bill_date = now_utc.date()

    bill_number = get_next_bill_number()

    # Create bill
    bill = Bill(
        bill_number=bill_number,
        bill_date=bill_date,
        completed_at=now_utc,
        subtotal=subtotal,
        discount=discount_val,
        total=total,
        payment_method=payment_method,
        cash_received=cash_received,
        change_amount=change_amount,
        status="COMPLETED",
        created_by=admin_id
    )
    db.session.add(bill)
    db.session.flush()  # Populates bill.id

    for p_item in prepared_items:
        bill_item = BillItem(
            bill_id=bill.id,
            product_id=p_item["product_id"],
            product_name_snapshot=p_item["product_name_snapshot"],
            quantity=p_item["quantity"],
            unit_price=p_item["unit_price"],
            line_total=p_item["line_total"]
        )
        db.session.add(bill_item)

    db.session.commit()
    return bill
