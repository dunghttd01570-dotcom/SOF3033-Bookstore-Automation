import secrets
from datetime import datetime
from decimal import Decimal

from flask import Blueprint, flash, g, redirect, render_template, request, url_for
from sqlalchemy import func, or_
from sqlalchemy.exc import IntegrityError

from extensions import db
from models import (
    Author,
    Book,
    BookAuthor,
    Category,
    ChatMessage,
    Feedback,
    Order,
    OrderComplaint,
    OrderItem,
    OrderStatusHistory,
    Payment,
    Publisher,
    User,
    Voucher,
)
from models.order import ORDER_STATUS_VALUES
from utils import admin_required, slugify

admin_bp = Blueprint("admin", __name__, url_prefix="/admin")


@admin_bp.route("/")
@admin_required
def dashboard():
    total_books = Book.query.count()
    low_stock_books = Book.query.filter(Book.stock_qty <= 5).count()
    total_orders = Order.query.count()
    pending_orders = Order.query.filter_by(status="pending").count()
    total_revenue = (
        db.session.query(func.coalesce(func.sum(Order.final_amount), 0))
        .filter(Order.status == "completed")
        .scalar()
    )
    pending_complaints = OrderComplaint.query.filter_by(status="pending").count()
    unread_chats = ChatMessage.query.filter(
        ChatMessage.sender_id == ChatMessage.customer_id,
        ChatMessage.is_read.is_(False),
    ).count()

    recent_orders = (
        Order.query.order_by(Order.created_at.desc(), Order.id.desc()).limit(8).all()
    )
    return render_template(
        "admin/dashboard.html",
        stats={
            "total_books": total_books,
            "low_stock_books": low_stock_books,
            "total_orders": total_orders,
            "pending_orders": pending_orders,
            "total_revenue": total_revenue,
            "pending_complaints": pending_complaints,
            "unread_chats": unread_chats,
        },
        recent_orders=recent_orders,
    )


# ---------------------------------------------------------------------------
# BOOKS & INVENTORY CRUD
# ---------------------------------------------------------------------------
@admin_bp.route("/books")
@admin_required
def books():
    q = (request.args.get("q") or "").strip()
    page = request.args.get("page", 1, type=int)
    query = Book.query
    if q:
        like_term = f"%{q}%"
        query = query.filter(or_(Book.title.ilike(like_term), Book.isbn.ilike(like_term)))
    pagination = query.order_by(Book.id.desc()).paginate(page=page, per_page=10, error_out=False)
    return render_template("admin/books.html", pagination=pagination, q=q)


@admin_bp.route("/books/new", methods=["GET", "POST"])
@admin_bp.route("/books/<int:book_id>/edit", methods=["GET", "POST"])
@admin_required
def book_form(book_id: int | None = None):
    book = Book.query.get_or_404(book_id) if book_id else None
    categories = Category.query.order_by(Category.name).all()
    publishers = Publisher.query.order_by(Publisher.name).all()
    authors = Author.query.order_by(Author.name).all()

    if request.method == "POST":
        title = (request.form.get("title") or "").strip()
        isbn = (request.form.get("isbn") or "").strip()
        category_id = request.form.get("category_id", type=int)
        publisher_id = request.form.get("publisher_id", type=int)
        price = request.form.get("price", type=float)
        stock_qty = request.form.get("stock_qty", type=int)
        status = request.form.get("status") or "active"
        cover_image_url = (request.form.get("cover_image_url") or "").strip() or None
        description = (request.form.get("description") or "").strip() or None
        author_ids = [int(a) for a in request.form.getlist("author_ids") if a.isdigit()]

        if not title or not isbn or not category_id or not publisher_id:
            flash("Vui lòng nhập đầy đủ Tên sách, ISBN, Danh mục và Nhà xuất bản.", "danger")
            return render_template(
                "admin/book_form.html",
                book=book,
                categories=categories,
                publishers=publishers,
                authors=authors,
            )
        if price is None or price < 0 or stock_qty is None or stock_qty < 0:
            flash("Giá bán và tồn kho phải >= 0.", "danger")
            return render_template(
                "admin/book_form.html",
                book=book,
                categories=categories,
                publishers=publishers,
                authors=authors,
            )
        if status not in ("active", "hidden"):
            status = "active"
        if not author_ids:
            flash("Vui lòng chọn ít nhất 1 tác giả.", "danger")
            return render_template(
                "admin/book_form.html",
                book=book,
                categories=categories,
                publishers=publishers,
                authors=authors,
            )

        slug = slugify(title)
        existing_slug = Book.query.filter(Book.slug == slug, Book.id != (book.id if book else 0)).first()
        if existing_slug:
            slug = f"{slug}-{secrets.token_hex(2)}"

        if Book.query.filter(Book.isbn == isbn, Book.id != (book.id if book else 0)).first():
            flash("Mã ISBN đã tồn tại ở cuốn sách khác.", "danger")
            return render_template(
                "admin/book_form.html",
                book=book,
                categories=categories,
                publishers=publishers,
                authors=authors,
            )

        if not book:
            book = Book(
                category_id=category_id,
                publisher_id=publisher_id,
                title=title,
                slug=slug,
                isbn=isbn,
                description=description,
                price=Decimal(str(price)),
                cover_image_url=cover_image_url,
                stock_qty=stock_qty,
                status=status,
            )
            db.session.add(book)
            db.session.flush()
        else:
            book.category_id = category_id
            book.publisher_id = publisher_id
            book.title = title
            book.slug = slug
            book.isbn = isbn
            book.description = description
            book.price = Decimal(str(price))
            book.cover_image_url = cover_image_url
            book.stock_qty = stock_qty
            book.status = status
            BookAuthor.query.filter_by(book_id=book.id).delete()

        for idx, author_id in enumerate(author_ids, start=1):
            db.session.add(BookAuthor(book_id=book.id, author_id=author_id, author_order=idx))

        db.session.commit()
        flash("Đã lưu thông tin sách thành công.", "success")
        return redirect(url_for("admin.books"))

    return render_template(
        "admin/book_form.html",
        book=book,
        categories=categories,
        publishers=publishers,
        authors=authors,
    )


@admin_bp.route("/books/<int:book_id>/stock", methods=["POST"])
@admin_required
def update_stock(book_id: int):
    book = Book.query.get_or_404(book_id)
    stock_qty = request.form.get("stock_qty", type=int)
    if stock_qty is None or stock_qty < 0:
        flash("Số lượng tồn kho không hợp lệ (>= 0).", "danger")
        return redirect(url_for("admin.books"))
    book.stock_qty = stock_qty
    db.session.commit()
    flash(f"Đã cập nhật tồn kho '{book.title}' thành {stock_qty} cuốn.", "success")
    return redirect(url_for("admin.books"))


@admin_bp.route("/books/<int:book_id>/toggle-status", methods=["POST"])
@admin_required
def toggle_book_status(book_id: int):
    book = Book.query.get_or_404(book_id)
    book.status = "hidden" if book.status == "active" else "active"
    db.session.commit()
    flash(f"Đã chuyển trạng thái sách '{book.title}' sang {book.status}.", "info")
    return redirect(url_for("admin.books"))


# ---------------------------------------------------------------------------
# AUTHORS, CATEGORIES, PUBLISHERS CRUD
# ---------------------------------------------------------------------------
@admin_bp.route("/catalog", methods=["GET", "POST"])
@admin_required
def catalog_entities():
    if request.method == "POST":
        entity = request.form.get("entity")
        try:
            if entity == "author":
                name = (request.form.get("name") or "").strip()
                bio = (request.form.get("biography") or "").strip() or None
                if not name:
                    raise ValueError("Tên tác giả không được trống.")
                db.session.add(Author(name=name, biography=bio))
            elif entity == "category":
                name = (request.form.get("name") or "").strip()
                desc = (request.form.get("description") or "").strip() or None
                if not name:
                    raise ValueError("Tên danh mục không được trống.")
                db.session.add(Category(name=name, slug=slugify(name), description=desc, is_active=True))
            elif entity == "publisher":
                name = (request.form.get("name") or "").strip()
                addr = (request.form.get("address") or "").strip() or None
                web = (request.form.get("website") or "").strip() or None
                if not name:
                    raise ValueError("Tên NXB không được trống.")
                db.session.add(Publisher(name=name, address=addr, website=web))
            db.session.commit()
            flash("Đã thêm dữ liệu danh mục thành công.", "success")
        except (ValueError, IntegrityError) as err:
            db.session.rollback()
            flash(f"Lỗi: {err}", "danger")
        return redirect(url_for("admin.catalog_entities"))

    authors = Author.query.order_by(Author.id.desc()).all()
    categories = Category.query.order_by(Category.id.desc()).all()
    publishers = Publisher.query.order_by(Publisher.id.desc()).all()
    return render_template(
        "admin/catalog_entities.html",
        authors=authors,
        categories=categories,
        publishers=publishers,
    )


@admin_bp.route("/catalog/<entity>/<int:item_id>/delete", methods=["POST"])
@admin_required
def delete_catalog_entity(entity: str, item_id: int):
    model_map = {"author": Author, "category": Category, "publisher": Publisher}
    model = model_map.get(entity)
    if not model:
        flash("Đối tượng không hợp lệ.", "danger")
        return redirect(url_for("admin.catalog_entities"))

    obj = model.query.get_or_404(item_id)
    try:
        db.session.delete(obj)
        db.session.commit()
        flash("Đã xóa bản ghi thành công.", "info")
    except IntegrityError:
        db.session.rollback()
        flash("Không thể xóa vì đang được sách tham chiếu (ON DELETE RESTRICT).", "warning")
    return redirect(url_for("admin.catalog_entities"))


# ---------------------------------------------------------------------------
# USERS MANAGEMENT
# ---------------------------------------------------------------------------
@admin_bp.route("/users")
@admin_required
def users():
    q = (request.args.get("q") or "").strip()
    page = request.args.get("page", 1, type=int)
    query = User.query.filter(User.deleted_at.is_(None))
    if q:
        like_term = f"%{q}%"
        query = query.filter(or_(User.full_name.ilike(like_term), User.email.ilike(like_term)))
    pagination = query.order_by(User.id.desc()).paginate(page=page, per_page=10, error_out=False)
    return render_template("admin/users.html", pagination=pagination, q=q)


@admin_bp.route("/users/<int:user_id>/update", methods=["POST"])
@admin_required
def update_user(user_id: int):
    user = User.query.get_or_404(user_id)
    if user.id == g.user.id:
        flash("Không thể tự thay đổi quyền/trạng thái của chính bạn.", "warning")
        return redirect(url_for("admin.users"))

    role = request.form.get("role")
    status = request.form.get("status")
    if role in ("customer", "admin"):
        user.role = role
    if status in ("active", "locked"):
        user.status = status
    db.session.commit()
    flash(f"Đã cập nhật tài khoản {user.email}.", "success")
    return redirect(url_for("admin.users"))


@admin_bp.route("/users/<int:user_id>/soft-delete", methods=["POST"])
@admin_required
def soft_delete_user(user_id: int):
    user = User.query.get_or_404(user_id)
    if user.id == g.user.id:
        flash("Không thể xóa chính tài khoản đang đăng nhập.", "warning")
        return redirect(url_for("admin.users"))
    user.deleted_at = datetime.utcnow()
    user.status = "locked"
    db.session.commit()
    flash(f"Đã xóa mềm tài khoản {user.email} (lịch sử đơn hàng vẫn được giữ nguyên).", "info")
    return redirect(url_for("admin.users"))


# ---------------------------------------------------------------------------
# ORDERS & PAYMENTS MANAGEMENT
# ---------------------------------------------------------------------------
@admin_bp.route("/orders")
@admin_required
def orders():
    q = (request.args.get("q") or "").strip()
    status = (request.args.get("status") or "").strip()
    page = request.args.get("page", 1, type=int)

    query = Order.query
    if q:
        like_term = f"%{q}%"
        query = query.filter(or_(Order.order_code.ilike(like_term), Order.ship_name.ilike(like_term)))
    if status in ORDER_STATUS_VALUES:
        query = query.filter_by(status=status)

    pagination = query.order_by(Order.created_at.desc(), Order.id.desc()).paginate(page=page, per_page=10, error_out=False)
    return render_template("admin/orders.html", pagination=pagination, q=q, status_filter=status)


@admin_bp.route("/orders/<int:order_id>")
@admin_required
def order_detail(order_id: int):
    order = Order.query.get_or_404(order_id)
    return render_template("admin/order_detail.html", order=order)


@admin_bp.route("/orders/<int:order_id>/status", methods=["POST"])
@admin_required
def update_order_status(order_id: int):
    next_status = request.form.get("status") or ""
    if next_status not in ORDER_STATUS_VALUES:
        flash("Trạng thái đơn hàng không hợp lệ.", "danger")
        return redirect(url_for("admin.order_detail", order_id=order_id))

    try:
        order = Order.query.filter_by(id=order_id).with_for_update().first_or_404()
        prev_status = order.status
        if prev_status == next_status:
            return redirect(url_for("admin.order_detail", order_id=order.id))

        if prev_status == "cancelled":
            flash("Đơn hàng đã hủy không thể chuyển sang trạng thái khác.", "warning")
            return redirect(url_for("admin.order_detail", order_id=order.id))

        if next_status == "cancelled":
            book_ids = [item.book_id for item in order.items]
            locked_books = {
                b.id: b for b in Book.query.filter(Book.id.in_(book_ids)).with_for_update().all()
            }
            for item in order.items:
                if item.book_id in locked_books:
                    locked_books[item.book_id].stock_qty += item.quantity
            for p in order.payments:
                if p.status == "paid":
                    p.status = "refunded"
                elif p.status == "pending":
                    p.status = "failed"

        order.status = next_status
        db.session.add(
            OrderStatusHistory(
                order_id=order.id,
                changed_by=g.user.id,
                from_status=prev_status,
                to_status=next_status,
            )
        )
        db.session.commit()
        flash(f"Đã cập nhật trạng thái đơn {order.order_code}: {prev_status} → {next_status}.", "success")
    except Exception:
        db.session.rollback()
        flash("Có lỗi khi cập nhật trạng thái đơn hàng.", "danger")
    return redirect(url_for("admin.order_detail", order_id=order_id))


@admin_bp.route("/payments")
@admin_required
def payments():
    page = request.args.get("page", 1, type=int)
    pagination = Payment.query.order_by(Payment.created_at.desc(), Payment.id.desc()).paginate(
        page=page, per_page=12, error_out=False
    )
    return render_template("admin/payments.html", pagination=pagination)


@admin_bp.route("/payments/<int:payment_id>/status", methods=["POST"])
@admin_required
def update_payment_status(payment_id: int):
    payment = Payment.query.get_or_404(payment_id)
    new_status = request.form.get("status")
    if new_status not in ("pending", "paid", "failed", "refunded"):
        flash("Trạng thái thanh toán không hợp lệ.", "danger")
        return redirect(url_for("admin.payments"))
    try:
        payment.status = new_status
        if new_status == "paid":
            payment.paid_at = datetime.utcnow()
            if not payment.transaction_ref:
                payment.transaction_ref = f"PAY-{secrets.token_hex(5).upper()}"
        db.session.commit()
        flash("Đã cập nhật trạng thái thanh toán.", "success")
    except IntegrityError:
        db.session.rollback()
        flash("Đơn hàng này đã có một giao dịch thanh toán thành công (paid).", "danger")
    return redirect(url_for("admin.payments"))


# ---------------------------------------------------------------------------
# VOUCHERS, COMPLAINTS, FEEDBACKS, CHAT
# ---------------------------------------------------------------------------
@admin_bp.route("/vouchers", methods=["GET", "POST"])
@admin_required
def vouchers():
    if request.method == "POST":
        code = (request.form.get("code") or "").strip().upper()
        discount_type = request.form.get("discount_type") or "percentage"
        discount_value = request.form.get("discount_value", type=float)
        min_order = request.form.get("min_order", 0, type=float)
        usage_limit = request.form.get("usage_limit", type=int)
        per_user_limit = request.form.get("per_user_limit", 1, type=int)
        expires_raw = (request.form.get("expires_at") or "").strip()

        if not code or discount_value is None or discount_value <= 0:
            flash("Mã voucher và giá trị giảm phải hợp lệ.", "danger")
            return redirect(url_for("admin.vouchers"))

        expires_at = datetime.fromisoformat(expires_raw) if expires_raw else None
        try:
            db.session.add(
                Voucher(
                    code=code,
                    discount_type=discount_type,
                    discount_value=Decimal(str(discount_value)),
                    min_order=Decimal(str(min_order or 0)),
                    usage_limit=usage_limit,
                    per_user_limit=per_user_limit or 1,
                    expires_at=expires_at,
                    is_active=True,
                )
            )
            db.session.commit()
            flash(f"Đã tạo voucher {code}.", "success")
        except IntegrityError:
            db.session.rollback()
            flash("Mã voucher đã tồn tại.", "danger")
        return redirect(url_for("admin.vouchers"))

    all_vouchers = Voucher.query.order_by(Voucher.id.desc()).all()
    return render_template("admin/vouchers.html", vouchers=all_vouchers)


@admin_bp.route("/vouchers/<int:voucher_id>/toggle", methods=["POST"])
@admin_required
def toggle_voucher(voucher_id: int):
    v = Voucher.query.get_or_404(voucher_id)
    v.is_active = not v.is_active
    db.session.commit()
    flash(f"Đã cập nhật trạng thái voucher {v.code}.", "info")
    return redirect(url_for("admin.vouchers"))


@admin_bp.route("/complaints", methods=["GET", "POST"])
@admin_required
def complaints():
    if request.method == "POST":
        complaint_id = request.form.get("complaint_id", type=int)
        resolution_note = (request.form.get("resolution_note") or "").strip()
        complaint = OrderComplaint.query.get_or_404(complaint_id)
        complaint.status = "resolved"
        complaint.handled_by = g.user.id
        complaint.resolution_note = resolution_note or "Đã xử lý hỗ trợ khách hàng."
        complaint.resolved_at = datetime.utcnow()
        db.session.commit()
        flash(f"Đã xử lý khiếu nại #{complaint.id}.", "success")
        return redirect(url_for("admin.complaints"))

    all_complaints = OrderComplaint.query.order_by(OrderComplaint.created_at.desc()).all()
    return render_template("admin/complaints.html", complaints=all_complaints)


@admin_bp.route("/feedbacks")
@admin_required
def feedbacks():
    page = request.args.get("page", 1, type=int)
    pagination = Feedback.query.order_by(Feedback.created_at.desc()).paginate(
        page=page, per_page=12, error_out=False
    )
    return render_template("admin/feedbacks.html", pagination=pagination)


@admin_bp.route("/chat", methods=["GET", "POST"])
@admin_required
def chat():
    customer_id = request.args.get("customer_id", type=int) or request.form.get("customer_id", type=int)

    if request.method == "POST" and customer_id:
        content = (request.form.get("content") or "").strip()
        if content:
            db.session.add(
                ChatMessage(
                    customer_id=customer_id,
                    sender_id=g.user.id,
                    content=content,
                    is_read=True,
                )
            )
            db.session.commit()
            flash("Đã gửi phản hồi cho khách hàng.", "success")
        return redirect(url_for("admin.chat", customer_id=customer_id))

    customer_ids = [
        row[0]
        for row in db.session.query(ChatMessage.customer_id).distinct().all()
    ]
    customers = User.query.filter(User.id.in_(customer_ids)).all() if customer_ids else []
    if not customer_id and customers:
        customer_id = customers[0].id

    messages = []
    selected_customer = None
    if customer_id:
        selected_customer = User.query.get(customer_id)
        ChatMessage.query.filter(
            ChatMessage.customer_id == customer_id,
            ChatMessage.sender_id == customer_id,
            ChatMessage.is_read.is_(False),
        ).update({"is_read": True})
        db.session.commit()
        messages = (
            ChatMessage.query.filter_by(customer_id=customer_id)
            .order_by(ChatMessage.created_at.asc(), ChatMessage.id.asc())
            .all()
        )

    return render_template(
        "admin/chat.html",
        customers=customers,
        selected_customer=selected_customer,
        messages=messages,
    )
