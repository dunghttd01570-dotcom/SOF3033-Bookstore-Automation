from flask import Blueprint, flash, g, redirect, render_template, request, session, url_for
from werkzeug.security import check_password_hash, generate_password_hash

from extensions import db
from models import Address, Cart, User
from utils import login_required

auth_bp = Blueprint("auth", __name__)


@auth_bp.route("/register", methods=["GET", "POST"])
def register():
    if g.user:
        return redirect(url_for("shop.index"))

    if request.method == "POST":
        full_name = (request.form.get("full_name") or "").strip()
        email = (request.form.get("email") or "").strip().lower()
        phone = (request.form.get("phone") or "").strip()
        password = request.form.get("password") or ""
        confirm_password = request.form.get("confirm_password") or ""

        if len(full_name) < 2:
            flash("Họ tên phải có ít nhất 2 ký tự.", "danger")
            return render_template("auth/register.html")
        if not email or "@" not in email:
            flash("Địa chỉ email không hợp lệ.", "danger")
            return render_template("auth/register.html")
        if len(password) < 6:
            flash("Mật khẩu phải có ít nhất 6 ký tự.", "danger")
            return render_template("auth/register.html")
        if password != confirm_password:
            flash("Mật khẩu xác nhận không khớp.", "danger")
            return render_template("auth/register.html")
        if User.query.filter_by(email=email).first():
            flash("Email này đã được đăng ký.", "danger")
            return render_template("auth/register.html")

        user = User(
            email=email,
            password_hash=generate_password_hash(password),
            full_name=full_name,
            phone=phone or None,
            role="customer",
            status="active",
        )
        db.session.add(user)
        db.session.flush()
        db.session.add(Cart(user_id=user.id))
        db.session.commit()

        session["user_id"] = user.id
        flash("Đăng ký tài khoản thành công!", "success")
        return redirect(url_for("shop.index"))

    return render_template("auth/register.html")


@auth_bp.route("/login", methods=["GET", "POST"])
def login():
    if g.user:
        return redirect(url_for("admin.dashboard" if g.user.role == "admin" else "shop.index"))

    if request.method == "POST":
        email = (request.form.get("email") or "").strip().lower()
        password = request.form.get("password") or ""

        user = User.query.filter(User.email == email, User.deleted_at.is_(None)).first()
        if not user or not check_password_hash(user.password_hash, password):
            flash("Email hoặc mật khẩu không chính xác.", "danger")
            return render_template("auth/login.html")
        if user.status != "active":
            flash("Tài khoản của bạn đã bị khóa. Vui lòng liên hệ quản trị viên.", "danger")
            return render_template("auth/login.html")

        session["user_id"] = user.id
        flash(f"Chào mừng {user.full_name} trở lại!", "success")
        next_url = request.args.get("next") or request.form.get("next")
        if next_url and next_url.startswith("/"):
            return redirect(next_url)
        return redirect(url_for("admin.dashboard" if user.role == "admin" else "shop.index"))

    return render_template("auth/login.html")


@auth_bp.route("/logout", methods=["POST"])
def logout():
    session.clear()
    flash("Bạn đã đăng xuất thành công.", "info")
    return redirect(url_for("shop.index"))


@auth_bp.route("/addresses", methods=["GET", "POST"])
@login_required
def addresses():
    if request.method == "POST":
        recipient_name = (request.form.get("recipient_name") or "").strip()
        phone = (request.form.get("phone") or "").strip()
        street = (request.form.get("street") or "").strip()
        ward = (request.form.get("ward") or "").strip()
        province = (request.form.get("province") or "").strip()
        is_default = request.form.get("is_default") == "on"

        if not all([recipient_name, phone, street, ward, province]):
            flash("Vui lòng điền đầy đủ thông tin địa chỉ giao hàng.", "danger")
            return redirect(url_for("auth.addresses"))

        if is_default:
            Address.query.filter_by(user_id=g.user.id).update({"is_default": False})

        addr = Address(
            user_id=g.user.id,
            recipient_name=recipient_name,
            phone=phone,
            street=street,
            ward=ward,
            province=province,
            is_default=is_default or (Address.query.filter_by(user_id=g.user.id).count() == 0),
        )
        db.session.add(addr)
        db.session.commit()
        flash("Đã thêm địa chỉ giao hàng mới.", "success")
        return redirect(url_for("auth.addresses"))

    user_addresses = (
        Address.query.filter_by(user_id=g.user.id)
        .order_by(Address.is_default.desc(), Address.id.desc())
        .all()
    )
    return render_template("addresses.html", addresses=user_addresses)


@auth_bp.route("/addresses/<int:address_id>/default", methods=["POST"])
@login_required
def set_default_address(address_id: int):
    addr = Address.query.filter_by(id=address_id, user_id=g.user.id).first_or_404()
    Address.query.filter_by(user_id=g.user.id).update({"is_default": False})
    addr.is_default = True
    db.session.commit()
    flash("Đã đặt địa chỉ mặc định.", "success")
    return redirect(url_for("auth.addresses"))


@auth_bp.route("/addresses/<int:address_id>/delete", methods=["POST"])
@login_required
def delete_address(address_id: int):
    addr = Address.query.filter_by(id=address_id, user_id=g.user.id).first_or_404()
    db.session.delete(addr)
    db.session.commit()
    flash("Đã xóa địa chỉ giao hàng.", "info")
    return redirect(url_for("auth.addresses"))
