from flask import Flask, abort, g, render_template, request

from config import Config
from extensions import db, migrate
from routes import register_blueprints
from utils import format_vnd, get_csrf_token, get_current_user, validate_csrf


def create_app(config_class=Config) -> Flask:
    app = Flask(__name__)
    app.config.from_object(config_class)

    db.init_app(app)
    migrate.init_app(app, db)

    # Import models so Flask-Migrate detects all 17 tables
    import models  # noqa: F401

    register_blueprints(app)

    @app.before_request
    def load_user_and_protect_csrf():
        g.user = get_current_user()
        if request.method in ("POST", "PUT", "PATCH", "DELETE"):
            if not request.path.startswith("/static/"):
                if not validate_csrf():
                    abort(400, description="Phiên làm việc hoặc mã CSRF không hợp lệ.")

    @app.context_processor
    def inject_template_globals():
        cart_count = 0
        if g.user and g.user.cart:
            cart_count = sum(item.quantity for item in g.user.cart.items)
        return {
            "current_user": g.user,
            "csrf_token": get_csrf_token,
            "format_vnd": format_vnd,
            "cart_count": cart_count,
        }

    @app.errorhandler(400)
    def handle_400(err):
        return render_template("error.html", code=400, title="Yêu cầu không hợp lệ", message=str(err)), 400

    @app.errorhandler(403)
    def handle_403(err):
        return render_template("error.html", code=403, title="Không có quyền truy cập", message=str(err)), 403

    @app.errorhandler(404)
    def handle_404(err):
        return render_template("error.html", code=404, title="Không tìm thấy trang", message="Trang bạn tìm không tồn tại."), 404

    return app


app = create_app()
