from app.routes.auth import auth_bp
from app.routes.products import products_bp
from app.routes.bills import bills_bp
from app.routes.dashboard import dashboard_bp
from app.routes.reports import reports_bp
from app.routes.settings import settings_bp

__all__ = [
    "auth_bp",
    "products_bp",
    "bills_bp",
    "dashboard_bp",
    "reports_bp",
    "settings_bp"
]
