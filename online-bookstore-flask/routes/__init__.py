from .admin import admin_bp
from .auth import auth_bp
from .shop import shop_bp


def register_blueprints(app):
    app.register_blueprint(shop_bp)
    app.register_blueprint(auth_bp)
    app.register_blueprint(admin_bp)
