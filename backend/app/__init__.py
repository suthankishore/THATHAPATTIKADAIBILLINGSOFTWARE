import os
from flask import Flask, jsonify, send_from_directory
from app.config import Config
from app.extensions import db, migrate, cors

def create_app(config_class=Config):
    app = Flask(__name__, static_folder="../static")
    app.config.from_object(config_class)

    # Initialize extensions
    db.init_app(app)
    migrate.init_app(app, db)
    cors.init_app(app, resources={r"/api/*": {"origins": "*"}})

    # Register blueprints
    from app.routes import (
        auth_bp,
        products_bp,
        bills_bp,
        dashboard_bp,
        reports_bp,
        settings_bp
    )

    app.register_blueprint(auth_bp)
    app.register_blueprint(products_bp)
    app.register_blueprint(bills_bp)
    app.register_blueprint(dashboard_bp)
    app.register_blueprint(reports_bp)
    app.register_blueprint(settings_bp)

    @app.route("/api/health", methods=["GET"])
    def health():
        db_status = "connected"
        try:
            db.session.execute(db.text("SELECT 1"))
        except Exception as e:
            db_status = f"error: {str(e)}"
        return jsonify({
            "status": "ok",
            "service": "Thatha Patti Kadai Backend API",
            "database": db_status
        }), 200

    @app.route("/static/<path:filename>")
    def serve_static(filename):
        static_dir = os.path.join(app.root_path, "..", "static")
        return send_from_directory(static_dir, filename)

    @app.errorhandler(404)
    def not_found(e):
        return jsonify({"error": "Resource not found"}), 404

    @app.errorhandler(500)
    def internal_error(e):
        return jsonify({"error": "Internal server error. Please try again later."}), 500

    return app
