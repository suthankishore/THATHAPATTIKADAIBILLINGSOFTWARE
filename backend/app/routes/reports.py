from datetime import datetime, timezone, timedelta
from flask import Blueprint, request, jsonify
from sqlalchemy import func, case
from app.extensions import db
from app.models.bill import Bill
from app.models.bill_item import BillItem
from app.utils.auth_helpers import login_required

reports_bp = Blueprint("reports", __name__, url_prefix="/api/reports")

@reports_bp.route("/sales", methods=["GET"])
@login_required
def get_sales_report():
    today = datetime.now(timezone.utc).date()
    from_date_str = request.args.get("from_date")
    to_date_str = request.args.get("to_date")

    try:
        from_date = datetime.strptime(from_date_str, "%Y-%m-%d").date() if from_date_str else (today - timedelta(days=30))
        to_date = datetime.strptime(to_date_str, "%Y-%m-%d").date() if to_date_str else today
    except ValueError:
        return jsonify({"error": "Invalid date format. Expected YYYY-MM-DD"}), 400

    # Summary query for completed bills
    completed_stats = db.session.query(
        func.count(Bill.id).label("total_bills"),
        func.coalesce(func.sum(Bill.total), 0).label("total_sales"),
        func.coalesce(
            func.sum(case((Bill.payment_method == "CASH", Bill.total), else_=0)), 0
        ).label("cash_sales"),
        func.coalesce(
            func.sum(case((Bill.payment_method == "UPI", Bill.total), else_=0)), 0
        ).label("upi_sales")
    ).filter(
        Bill.bill_date >= from_date,
        Bill.bill_date <= to_date,
        Bill.status == "COMPLETED"
    ).first()

    total_bills = completed_stats.total_bills or 0
    total_sales = float(completed_stats.total_sales or 0)
    cash_sales = float(completed_stats.cash_sales or 0)
    upi_sales = float(completed_stats.upi_sales or 0)
    average_bill = round(total_sales / total_bills, 2) if total_bills > 0 else 0.0

    # Cancelled bills summary
    cancelled_stats = db.session.query(
        func.count(Bill.id).label("count"),
        func.coalesce(func.sum(Bill.total), 0).label("amount")
    ).filter(
        Bill.bill_date >= from_date,
        Bill.bill_date <= to_date,
        Bill.status == "CANCELLED"
    ).first()

    # Day-wise breakdown
    daily_records = db.session.query(
        Bill.bill_date,
        func.count(Bill.id).label("bills_count"),
        func.sum(Bill.total).label("daily_total"),
        func.sum(case((Bill.payment_method == "CASH", Bill.total), else_=0)).label("cash_total"),
        func.sum(case((Bill.payment_method == "UPI", Bill.total), else_=0)).label("upi_total")
    ).filter(
        Bill.bill_date >= from_date,
        Bill.bill_date <= to_date,
        Bill.status == "COMPLETED"
    ).group_by(
        Bill.bill_date
    ).order_by(
        Bill.bill_date.desc()
    ).all()

    breakdown = [
        {
            "date": row.bill_date.isoformat(),
            "bills_count": row.bills_count,
            "daily_total": float(row.daily_total or 0),
            "cash_total": float(row.cash_total or 0),
            "upi_total": float(row.upi_total or 0),
        }
        for row in daily_records
    ]

    return jsonify({
        "from_date": from_date.isoformat(),
        "to_date": to_date.isoformat(),
        "total_sales": total_sales,
        "total_bills": total_bills,
        "cash_sales": cash_sales,
        "upi_sales": upi_sales,
        "average_bill": average_bill,
        "cancelled_bills": {
            "count": cancelled_stats.count or 0,
            "amount": float(cancelled_stats.amount or 0),
        },
        "daily_breakdown": breakdown,
    }), 200

@reports_bp.route("/top-products", methods=["GET"])
@login_required
def get_top_products_report():
    today = datetime.now(timezone.utc).date()
    from_date_str = request.args.get("from_date")
    to_date_str = request.args.get("to_date")

    try:
        from_date = datetime.strptime(from_date_str, "%Y-%m-%d").date() if from_date_str else (today - timedelta(days=30))
        to_date = datetime.strptime(to_date_str, "%Y-%m-%d").date() if to_date_str else today
    except ValueError:
        return jsonify({"error": "Invalid date format. Expected YYYY-MM-DD"}), 400

    query = db.session.query(
        BillItem.product_name_snapshot.label("name"),
        func.sum(BillItem.quantity).label("total_quantity"),
        func.sum(BillItem.line_total).label("total_revenue")
    ).join(
        Bill, Bill.id == BillItem.bill_id
    ).filter(
        Bill.bill_date >= from_date,
        Bill.bill_date <= to_date,
        Bill.status == "COMPLETED"
    ).group_by(
        BillItem.product_name_snapshot
    ).order_by(
        func.sum(BillItem.quantity).desc()
    ).limit(50).all()

    top_products = [
        {
            "name": row.name,
            "quantity_sold": int(row.total_quantity or 0),
            "total_revenue": float(row.total_revenue or 0),
        }
        for row in query
    ]

    return jsonify({
        "from_date": from_date.isoformat(),
        "to_date": to_date.isoformat(),
        "top_products": top_products
    }), 200
