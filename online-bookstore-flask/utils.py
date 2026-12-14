import re
import secrets
import unicodedata
from datetime import datetime
from decimal import Decimal
from functools import wraps

from flask import current_app, flash, g, redirect, request, session, url_for

from models import Cart, Order, User


def slugify(text: str) -> str:
    value = unicodedata.normalize("NFKD", str(text or "")).encode("ascii", "ignore").decode("ascii")
    value = re.sub(r"[^a-zA-Z0-9]+", "-", value).strip("-").lower()
    return value or "item"


def format_vnd(amount) -> str:
    try:
        val = int(round(float(amount or 0)))
    except (TypeError, ValueError):
        val = 0
    return f"{val:,}₫".replace(",", ".")


def get_csrf_token() -> str:
    if "_csrf_token" not in session:
        session["_csrf_token"] = secrets.token_hex(32)
    return session["_csrf_token"]


def validate_csrf() -> bool:
    token = request.form.get("csrf_token") or request.headers.get("X-CSRF-Token")
    expected = session.get("_csrf_token")
    return bool(expected and token and secrets.compare_digest(str(token), str(expected)))


def get_current_user():
    user_id = session.get("user_id")
    if not user_id:
        return None
    user = User.query.filter(User.id == user_id, User.deleted_at.is_(None)).first()
    if not user or user.status != "active":
        session.clear()
        return None
    return user


def get_or_create_cart(user_id: int) -> Cart:
    from extensions import db

    cart = Cart.query.filter_by(user_id=user_id).first()
    if not cart:
        cart = Cart(user_id=user_id)
        db.session.add(cart)
        db.session.flush()
    return cart


def login_required(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        if not g.user:
            flash("Vui lòng đăng nhập để tiếp tục.", "warning")
            return redirect(url_for("auth.login", next=request.full_path))
        return fn(*args, **kwargs)

    return wrapper


def admin_required(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        if not g.user:
            flash("Vui lòng đăng nhập với tài khoản quản trị viên.", "warning")
            return redirect(url_for("auth.login", next=request.full_path))
        if g.user.role != "admin":
            flash("Bạn không có quyền truy cập khu vực quản trị.", "danger")
            return redirect(url_for("shop.index"))
        return fn(*args, **kwargs)

    return wrapper


def compute_voucher_discount(voucher, subtotal: Decimal, user_id: int):
    if not voucher or not voucher.is_active:
        return Decimal("0.00"), "Mã giảm giá không tồn tại hoặc đã ngừng áp dụng."
    now = datetime.utcnow()
    if voucher.expires_at and voucher.expires_at < now:
        return Decimal("0.00"), "Mã giảm giá đã hết hạn sử dụng."
    if subtotal < Decimal(voucher.min_order or 0):
        return Decimal("0.00"), f"Đơn hàng tối thiểu {format_vnd(voucher.min_order)} mới áp dụng được mã này."

    if voucher.usage_limit is not None:
        total_used = Order.query.filter(
            Order.voucher_id == voucher.id,
            Order.status != "cancelled",
        ).count()
        if total_used >= voucher.usage_limit:
            return Decimal("0.00"), "Mã giảm giá đã hết lượt sử dụng."

    user_used = Order.query.filter(
        Order.voucher_id == voucher.id,
        Order.user_id == user_id,
        Order.status != "cancelled",
    ).count()
    if user_used >= (voucher.per_user_limit or 1):
        return Decimal("0.00"), "Bạn đã sử dụng hết lượt cho mã giảm giá này."

    if voucher.discount_type == "percentage":
        discount = (subtotal * Decimal(voucher.discount_value) / Decimal("100")).quantize(Decimal("0.01"))
    else:
        discount = Decimal(voucher.discount_value)

    discount = min(subtotal, max(Decimal("0.00"), discount))
    return discount, None


def calculate_shipping_fee(subtotal: Decimal) -> Decimal:
    if subtotal <= 0:
        return Decimal("0.00")
    threshold = Decimal(str(current_app.config.get("FREE_SHIPPING_THRESHOLD", 250000)))
    fee = Decimal(str(current_app.config.get("DEFAULT_SHIPPING_FEE", 25000)))
    return Decimal("0.00") if subtotal >= threshold else fee
