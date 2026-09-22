from datetime import datetime, date
from decimal import Decimal
from sqlalchemy import func, case
from app.extensions import db
from app.models.bill import Bill
from app.models.bill_item import BillItem

def get_dashboard_summary(target_date):
    """
    Computes real-time dashboard metrics for a specific target_date (YYYY-MM-DD).
    Only COMPLETED bills are included in normal sales totals.
    """
    if isinstance(target_date, str):
        target_date = datetime.strptime(target_date, "%Y-%m-%d").date()

    # Query completed bills for the date
    completed_stats = db.session.query(
        func.count(Bill.id).label("total_bills"),
        func.coalesce(func.sum(Bill.total), 0).label("total_sales"),
        func.coalesce(
            func.sum(case((Bill.payment_method == "CASH", Bill.total), else_=0)),
            0
        ).label("cash_sales"),
        func.coalesce(
            func.sum(case((Bill.payment_method == "UPI", Bill.total), else_=0)),
            0
        ).label("upi_sales")
    ).filter(
        Bill.bill_date == target_date,
        Bill.status == "COMPLETED"
    ).first()

    total_bills = completed_stats.total_bills or 0
    total_sales = float(completed_stats.total_sales or 0)
    cash_sales = float(completed_stats.cash_sales or 0)
    upi_sales = float(completed_stats.upi_sales or 0)
    average_bill = round(total_sales / total_bills, 2) if total_bills > 0 else 0.0

    # Query cancelled bills for that date for audit/reference
    cancelled_stats = db.session.query(
        func.count(Bill.id).label("cancelled_count"),
        func.coalesce(func.sum(Bill.total), 0).label("cancelled_amount")
    ).filter(
        Bill.bill_date == target_date,
        Bill.status == "CANCELLED"
    ).first()

    cancelled_count = cancelled_stats.cancelled_count or 0
    cancelled_amount = float(cancelled_stats.cancelled_amount or 0)

    # Top selling products on selected date (only from completed bills)
    top_products_query = db.session.query(
        BillItem.product_name_snapshot.label("name"),
        func.sum(BillItem.quantity).label("total_quantity"),
        func.sum(BillItem.line_total).label("total_amount")
    ).join(
        Bill, Bill.id == BillItem.bill_id
    ).filter(
        Bill.bill_date == target_date,
        Bill.status == "COMPLETED"
    ).group_by(
        BillItem.product_name_snapshot
    ).order_by(
        func.sum(BillItem.quantity).desc()
    ).limit(10).all()

    top_products = [
        {
            "name": row.name,
            "quantity_sold": int(row.total_quantity or 0),
            "total_revenue": float(row.total_amount or 0),
        }
        for row in top_products_query
    ]

    return {
        "date": target_date.isoformat(),
        "total_sales": total_sales,
        "total_bills": total_bills,
        "total_orders": total_bills,
        "cash_sales": cash_sales,
        "upi_sales": upi_sales,
        "average_bill": average_bill,
        "top_selling_products": top_products,
        "cancelled_summary": {
            "count": cancelled_count,
            "amount": cancelled_amount,
        }
    }
