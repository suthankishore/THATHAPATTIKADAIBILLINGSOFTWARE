from datetime import datetime, timezone
from flask import Blueprint, request, jsonify
from app.services.dashboard_service import get_dashboard_summary
from app.utils.auth_helpers import login_required

dashboard_bp = Blueprint("dashboard", __name__, url_prefix="/api/dashboard")

@dashboard_bp.route("", methods=["GET"])
@login_required
def get_dashboard():
    date_str = request.args.get("date")
    if date_str:
        try:
            target_date = datetime.strptime(date_str, "%Y-%m-%d").date()
        except ValueError:
            return jsonify({"error": "Invalid date format. Expected YYYY-MM-DD"}), 400
    else:
        target_date = datetime.now(timezone.utc).date()

    try:
        summary = get_dashboard_summary(target_date)
        return jsonify(summary), 200
    except Exception as e:
        return jsonify({"error": f"Failed to compute dashboard metrics: {str(e)}"}), 500
