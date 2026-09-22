from flask import Blueprint, request, jsonify
from app.extensions import db
from app.models.setting import Setting
from app.utils.auth_helpers import login_required

settings_bp = Blueprint("settings", __name__, url_prefix="/api/settings")

DEFAULT_SETTINGS = {
    "shop_name": "Thatha Patti Kadai",
    "tagline": "சாப்பிடலாம் வாங்க",
    "address": "No. 12, South Street, Madurai, Tamil Nadu",
    "phone": "+91 98765 43210",
    "bill_prefix": "TPK-",
    "receipt_footer": "Thank you for dining with us! Visit again!",
    "upi_id": "thathapattikadai@upi"
}

@settings_bp.route("", methods=["GET"])
def get_settings():
    settings = {}
    for key, default_val in DEFAULT_SETTINGS.items():
        val = Setting.get_value(key)
        settings[key] = val if val is not None else default_val
    return jsonify({"settings": settings}), 200

@settings_bp.route("", methods=["PUT"])
@login_required
def update_settings():
    data = request.get_json() or {}
    updated = {}
    for key in DEFAULT_SETTINGS.keys():
        if key in data:
            Setting.set_value(key, str(data[key]).strip())
            updated[key] = str(data[key]).strip()

    return jsonify({
        "message": "Settings updated successfully",
        "settings": {
            k: Setting.get_value(k, DEFAULT_SETTINGS[k]) for k in DEFAULT_SETTINGS.keys()
        }
    }), 200
