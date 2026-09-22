from datetime import datetime, timezone
from flask import Blueprint, request, jsonify
from app.extensions import db
from app.models.bill import Bill
from app.services.billing_service import create_bill_transaction
from app.utils.auth_helpers import login_required

bills_bp = Blueprint("bills", __name__, url_prefix="/api/bills")

@bills_bp.route("", methods=["POST"])
@login_required
def create_bill():
    data = request.get_json() or {}
    try:
        bill = create_bill_transaction(data, admin_id=request.current_admin.id)
        return jsonify({
            "message": "Bill created successfully",
            "bill": bill.to_dict(include_items=True)
        }), 201
    except ValueError as ve:
        return jsonify({"error": str(ve)}), 400
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": f"Failed to complete bill: {str(e)}"}), 500

@bills_bp.route("", methods=["GET"])
@login_required
def get_bills():
    query = Bill.query

    # Filters
    date_str = request.args.get("date")
    from_date = request.args.get("from_date")
    to_date = request.args.get("to_date")
    payment_method = request.args.get("payment_method")
    status = request.args.get("status")
    bill_number = request.args.get("bill_number")

    if date_str:
        try:
            target_date = datetime.strptime(date_str, "%Y-%m-%d").date()
            query = query.filter(Bill.bill_date == target_date)
        except ValueError:
            pass

    if from_date:
        try:
            f_date = datetime.strptime(from_date, "%Y-%m-%d").date()
            query = query.filter(Bill.bill_date >= f_date)
        except ValueError:
            pass

    if to_date:
        try:
            t_date = datetime.strptime(to_date, "%Y-%m-%d").date()
            query = query.filter(Bill.bill_date <= t_date)
        except ValueError:
            pass

    if payment_method and payment_method.upper() in ["CASH", "UPI"]:
        query = query.filter(Bill.payment_method == payment_method.upper())

    if status and status.upper() in ["COMPLETED", "CANCELLED"]:
        query = query.filter(Bill.status == status.upper())

    if bill_number:
        clean_num = bill_number.strip().replace("#", "")
        if clean_num.isdigit():
            query = query.filter(Bill.bill_number == int(clean_num))

    # Pagination or limit
    limit = min(int(request.args.get("limit", 100)), 500)
    bills = query.order_by(Bill.id.desc()).limit(limit).all()

    return jsonify({
        "bills": [b.to_dict(include_items=True) for b in bills],
        "count": len(bills)
    }), 200

@bills_bp.route("/<int:bill_id>", methods=["GET"])
@login_required
def get_bill(bill_id):
    bill = Bill.query.get_or_404(bill_id)
    return jsonify({"bill": bill.to_dict(include_items=True)}), 200

@bills_bp.route("/<int:bill_id>/cancel", methods=["POST"])
@login_required
def cancel_bill(bill_id):
    bill = Bill.query.get_or_404(bill_id)
    if bill.status == "CANCELLED":
        return jsonify({"error": "This bill is already cancelled"}), 400

    data = request.get_json() or {}
    reason = str(data.get("reason", "")).strip()
    if not reason:
        return jsonify({"error": "Cancellation reason is required"}), 400

    bill.status = "CANCELLED"
    bill.cancelled_at = datetime.now(timezone.utc)
    bill.cancelled_by = request.current_admin.id
    bill.cancellation_reason = reason

    db.session.commit()
    return jsonify({
        "message": f"Bill #{bill.bill_number:06d} has been cancelled",
        "bill": bill.to_dict(include_items=True)
    }), 200
