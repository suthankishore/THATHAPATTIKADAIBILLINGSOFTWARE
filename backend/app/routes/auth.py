from datetime import datetime, timezone
from flask import Blueprint, request, jsonify
from app.extensions import db
from app.models.admin import Admin
from app.utils.auth_helpers import generate_token, login_required

auth_bp = Blueprint("auth", __name__, url_prefix="/api/auth")

@auth_bp.route("/login", methods=["POST"])
def login():
    data = request.get_json() or {}
    username = str(data.get("username", "")).strip()
    password = str(data.get("password", ""))

    if not username or not password:
        return jsonify({"error": "Username and password are required"}), 400

    admin = Admin.query.filter_by(username=username).first()
    if not admin or not admin.check_password(password):
        return jsonify({"error": "Invalid username or password"}), 401

    if not admin.is_active:
        return jsonify({"error": "Account is disabled. Contact system support."}), 403

    admin.last_login_at = datetime.now(timezone.utc)
    db.session.commit()

    token = generate_token(admin.id, admin.username)
    return jsonify({
        "message": "Login successful",
        "token": token,
        "admin": admin.to_dict()
    }), 200

@auth_bp.route("/me", methods=["GET"])
@login_required
def me():
    return jsonify({
        "admin": request.current_admin.to_dict()
    }), 200

@auth_bp.route("/change-password", methods=["POST"])
@login_required
def change_password():
    data = request.get_json() or {}
    current_password = data.get("current_password", "")
    new_password = data.get("new_password", "")

    if not current_password or not new_password:
        return jsonify({"error": "Current and new password are required"}), 400

    admin = request.current_admin
    if not admin.check_password(current_password):
        return jsonify({"error": "Incorrect current password"}), 400

    if len(new_password) < 6:
        return jsonify({"error": "New password must be at least 6 characters"}), 400

    admin.set_password(new_password)
    db.session.commit()
    return jsonify({"message": "Password updated successfully"}), 200

@auth_bp.route("/logout", methods=["POST"])
def logout():
    # Client removes token
    return jsonify({"message": "Logged out successfully"}), 200
