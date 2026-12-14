import secrets
from datetime import datetime
from decimal import Decimal

from flask import Blueprint, flash, g, jsonify, redirect, render_template, request, url_for
from sqlalchemy import func, or_

from extensions import db
from models import (
    Address,
    Author,
    Book,
    BookAuthor,
    CartItem,
    Category,
    ChatMessage,
    Feedback,
    Order,
    OrderComplaint,
    OrderItem,
    OrderStatusHistory,
    Payment,
    Publisher,
    Voucher,
)
from utils import (
    calculate_shipping_fee,
    compute_voucher_discount,
    get_or_create_cart,
    login_required,
)

shop_bp = Blueprint("shop", __name__)


@shop_bp.route("/")
def index():
    categories = Category.query.filter_by(is_active=True).order_by(Category.name).all()
    featured_books = (
        Book.query.filter_by(status="active")
        .order_by(Book.stock_qty.desc(), Book.id.desc())
        .limit(8)
        .all()
    )
    newest_books = (
        Book.query.filter_by(status="active")
        .order_by(Book.created_at.desc(), Book.id.desc())
        .limit(8)
        .all()
    )
    return render_template(
        "index.html",
        categories=categories,
        featured_books=featured_books,
        newest_books=newest_books,
    )


@shop_bp.route("/books")
def books():
    q = (request.args.get("q") or "").strip()
    category_slug = (request.args.get("category") or "").strip()
    author_id = request.args.get("author_id", type=int)
    publisher_id = request.args.get("publisher_id", type=int)
    sort = (request.args.get("sort") or "newest").strip()
    page = request.args.get("page", 1, type=int)

    query = Book.query.filter_by(status="active")

    if q:
        like_term = f"%{q}%"
        query = query.filter(
            or_(
                Book.title.ilike(like_term),
                Book.isbn.ilike(like_term),
                Book.description.ilike(like_term),
            )
        )

    if category_slug:
        query = query.join(Category).filter(Category.slug == category_slug)
    if author_id:
        query = query.join(BookAuthor).filter(BookAuthor.author_id == author_id)
    if publisher_id:
        query = query.filter(Book.publisher_id == publisher_id)

    if sort == "price_asc":
        query = query.order_by(Book.price.asc())
    elif sort == "price_desc":
        query = query.order_by(Book.price.desc())
    elif sort == "title":
        query = query.order_by(Book.title.asc())
    else:
        query = query.order_by(Book.created_at.desc(), Book.id.desc())

    pagination = query.paginate(page=page, per_page=12, error_out=False)
    categories = Category.query.filter_by(is_active=True).order_by(Category.name).all()
    authors = Author.query.order_by(Author.name).all()
    publishers = Publisher.query.order_by(Publisher.name).all()

    return render_template(
        "books.html",
        books=pagination.items,
        pagination=pagination,
        categories=categories,
        authors=authors,
        publishers=publishers,
        filters={
            "q": q,
            "category": category_slug,
            "author_id": author_id,
            "publisher_id": publisher_id,
            "sort": sort,
        },
    )


@shop_bp.route("/books/<slug>")
def book_detail(slug: str):
    book = Book.query.filter_by(slug=slug, status="active").first_or_404()
    feedbacks = (
        db.session.query(Feedback, OrderItem, Order)
        .join(OrderItem, Feedback.order_item_id == OrderItem.id)
        .join(Order, OrderItem.order_id == Order.id)
        .filter(OrderItem.book_id == book.id)
        .order_by(Feedback.created_at.desc())
        .all()
    )
    avg_rating = (
        db.session.query(func.avg(Feedback.rating))
        .join(OrderItem, Feedback.order_item_id == OrderItem.id)
        .filter(OrderItem.book_id == book.id)
        .scalar()
    )
    related_books = (
        Book.query.filter(
            Book.category_id == book.category_id,
            Book.id != book.id,
            Book.status == "active",
        )
        .limit(4)
        .all()
    )
    return render_template(
        "book_detail.html",
        book=book,
        feedbacks=feedbacks,
        avg_rating=round(float(avg_rating), 1) if avg_rating else None,
        related_books=related_books,
    )


@shop_bp.route("/cart")
@login_required
def cart_view():
    cart = get_or_create_cart(g.user.id)
    db.session.commit()
    subtotal = sum(Decimal(item.book.price) * item.quantity for item in cart.items)
    shipping_fee = calculate_shipping_fee(subtotal)
    return render_template(
        "cart.html",
        cart=cart,
        subtotal=subtotal,
        shipping_fee=shipping_fee,
        estimated_total=subtotal + shipping_fee,
    )


@shop_bp.route("/cart/add", methods=["POST"])
@login_required
def add_to_cart():
    book_id = request.form.get("book_id", type=int)
    quantity = request.form.get("quantity", 1, type=int)
    if not book_id or quantity is None or quantity <= 0:
        flash("Số lượng sách phải lớn hơn 0.", "danger")
        return redirect(request.referrer or url_for("shop.books"))

    book = Book.query.filter_by(id=book_id, status="active").first_or_404()
    if book.stock_qty < 1:
        flash("Cuốn sách này hiện đã hết hàng.", "warning")
        return redirect(request.referrer or url_for("shop.book_detail", slug=book.slug))

    cart = get_or_create_cart(g.user.id)
    item = CartItem.query.filter_by(cart_id=cart.id, book_id=book.id).first()
    new_qty = (item.quantity if item else 0) + quantity
    if new_qty > book.stock_qty:
        flash(f"Kho chỉ còn {book.stock_qty} cuốn '{book.title}'.", "warning")
        return redirect(request.referrer or url_for("shop.cart_view"))

    if item:
        item.quantity = new_qty
    else:
        db.session.add(CartItem(cart_id=cart.id, book_id=book.id, quantity=quantity))

    db.session.commit()
    flash(f"Đã thêm '{book.title}' vào giỏ hàng.", "success")
    return redirect(url_for("shop.cart_view"))


@shop_bp.route("/cart/update/<int:item_id>", methods=["POST"])
@login_required
def update_cart_item(item_id: int):
    cart = get_or_create_cart(g.user.id)
    item = CartItem.query.filter_by(id=item_id, cart_id=cart.id).first_or_404()
    quantity = request.form.get("quantity", type=int)

    if quantity is None or quantity <= 0:
        db.session.delete(item)
        db.session.commit()
        flash("Đã xóa sách khỏi giỏ hàng.", "info")
        return redirect(url_for("shop.cart_view"))

    if quantity > item.book.stock_qty:
        flash(f"Số lượng vượt quá tồn kho ({item.book.stock_qty} cuốn).", "warning")
        return redirect(url_for("shop.cart_view"))

    item.quantity = quantity
    db.session.commit()
    flash("Đã cập nhật số lượng giỏ hàng.", "success")
    return redirect(url_for("shop.cart_view"))


@shop_bp.route("/cart/remove/<int:item_id>", methods=["POST"])
@login_required
def remove_cart_item(item_id: int):
    cart = get_or_create_cart(g.user.id)
    item = CartItem.query.filter_by(id=item_id, cart_id=cart.id).first_or_404()
    db.session.delete(item)
    db.session.commit()
    flash("Đã xóa sản phẩm khỏi giỏ hàng.", "info")
    return redirect(url_for("shop.cart_view"))


@shop_bp.route("/api/voucher-preview", methods=["POST"])
@login_required
def preview_voucher():
    code = (request.form.get("code") or "").strip().upper()
    cart = get_or_create_cart(g.user.id)
    subtotal = sum(Decimal(item.book.price) * item.quantity for item in cart.items)
    shipping_fee = calculate_shipping_fee(subtotal)

    if not code:
        return jsonify({
            "ok": True,
            "discount": 0,
            "shipping_fee": float(shipping_fee),
            "final_amount": float(subtotal + shipping_fee),
            "message": "Đã bỏ áp dụng mã giảm giá.",
        })

    voucher = Voucher.query.filter_by(code=code).first()
    discount, error = compute_voucher_discount(voucher, subtotal, g.user.id)
    if error:
        return jsonify({"ok": False, "message": error}), 400

    final_amount = max(Decimal("0.00"), subtotal - discount + shipping_fee)
    return jsonify({
        "ok": True,
        "code": voucher.code,
        "discount": float(discount),
        "shipping_fee": float(shipping_fee),
        "final_amount": float(final_amount),
        "message": f"Áp dụng mã {voucher.code} thành công!",
    })


@shop_bp.route("/checkout", methods=["GET", "POST"])
@login_required
def checkout():
    cart = get_or_create_cart(g.user.id)
    if not cart.items:
        flash("Giỏ hàng của bạn đang trống.", "warning")
        return redirect(url_for("shop.cart_view"))

    addresses = (
        Address.query.filter_by(user_id=g.user.id)
        .order_by(Address.is_default.desc(), Address.id.desc())
        .all()
    )
    subtotal = sum(Decimal(item.book.price) * item.quantity for item in cart.items)
    shipping_fee = calculate_shipping_fee(subtotal)

    if request.method == "POST":
        address_id = request.form.get("address_id", type=int)
        ship_name = (request.form.get("ship_name") or "").strip()
        ship_phone = (request.form.get("ship_phone") or "").strip()
        ship_address = (request.form.get("ship_address") or "").strip()
        ship_ward = (request.form.get("ship_ward") or "").strip()
        ship_province = (request.form.get("ship_province") or "").strip()
        note = (request.form.get("note") or "").strip() or None
        payment_method = request.form.get("payment_method") or "cod"
        voucher_code = (request.form.get("voucher_code") or "").strip().upper()

        if address_id:
            selected_addr = Address.query.filter_by(id=address_id, user_id=g.user.id).first()
            if selected_addr:
                ship_name = ship_name or selected_addr.recipient_name
                ship_phone = ship_phone or selected_addr.phone
                ship_address = ship_address or selected_addr.street
                ship_ward = ship_ward or selected_addr.ward
                ship_province = ship_province or selected_addr.province

        if not all([ship_name, ship_phone, ship_address, ship_ward, ship_province]):
            flash("Vui lòng chọn hoặc nhập đầy đủ địa chỉ giao hàng.", "danger")
            return render_template(
                "checkout.html",
                cart=cart,
                addresses=addresses,
                subtotal=subtotal,
                shipping_fee=shipping_fee,
            )

        if payment_method not in ("cod", "mock_payment"):
            flash("Phương thức thanh toán không hợp lệ.", "danger")
            return redirect(url_for("shop.checkout"))

        try:
            cart_items = CartItem.query.filter_by(cart_id=cart.id).all()
            if not cart_items:
                raise ValueError("Giỏ hàng đang trống.")

            book_ids = sorted(item.book_id for item in cart_items)
            locked_books = {
                b.id: b
                for b in Book.query.filter(Book.id.in_(book_ids)).with_for_update().all()
            }

            calc_subtotal = Decimal("0.00")
            for item in cart_items:
                book = locked_books.get(item.book_id)
                if not book or book.status != "active":
                    raise ValueError("Một cuốn sách trong giỏ hiện không còn kinh doanh.")
                if item.quantity <= 0:
                    raise ValueError("Số lượng đặt hàng không hợp lệ.")
                if book.stock_qty < item.quantity:
                    raise ValueError(f"Sách '{book.title}' chỉ còn {book.stock_qty} cuốn trong kho.")
                calc_subtotal += Decimal(book.price) * item.quantity

            voucher = None
            discount_amount = Decimal("0.00")
            if voucher_code:
                voucher = Voucher.query.filter_by(code=voucher_code).first()
                discount_amount, voucher_err = compute_voucher_discount(
                    voucher, calc_subtotal, g.user.id
                )
                if voucher_err:
                    raise ValueError(voucher_err)

            calc_shipping = calculate_shipping_fee(calc_subtotal)
            final_amount = max(Decimal("0.00"), calc_subtotal - discount_amount + calc_shipping)
            if final_amount <= 0:
                final_amount = Decimal("1.00")

            order_code = f"ORD{datetime.utcnow().strftime('%y%m%d')}{secrets.token_hex(3).upper()}"
            order = Order(
                order_code=order_code,
                user_id=g.user.id,
                voucher_id=voucher.id if voucher else None,
                address_id=address_id if address_id else None,
                status="pending",
                subtotal=calc_subtotal,
                discount_amount=discount_amount,
                shipping_fee=calc_shipping,
                ship_name=ship_name,
                ship_phone=ship_phone,
                ship_address=ship_address,
                ship_ward=ship_ward,
                ship_province=ship_province,
                note=note,
            )
            db.session.add(order)
            db.session.flush()

            for item in cart_items:
                book = locked_books[item.book_id]
                book.stock_qty -= item.quantity
                db.session.add(
                    OrderItem(
                        order_id=order.id,
                        book_id=book.id,
                        unit_price=book.price,
                        quantity=item.quantity,
                    )
                )

            db.session.add(
                OrderStatusHistory(
                    order_id=order.id,
                    changed_by=g.user.id,
                    from_status=None,
                    to_status="pending",
                )
            )

            is_mock_paid = payment_method == "mock_payment"
            db.session.add(
                Payment(
                    order_id=order.id,
                    method=payment_method,
                    status="paid" if is_mock_paid else "pending",
                    amount=final_amount,
                    transaction_ref=f"TXN-{secrets.token_hex(6).upper()}" if is_mock_paid else None,
                    paid_at=datetime.utcnow() if is_mock_paid else None,
                )
            )

            CartItem.query.filter_by(cart_id=cart.id).delete()
            db.session.commit()
            flash(f"Đặt hàng thành công! Mã đơn hàng: {order.order_code}", "success")
            return redirect(url_for("shop.order_detail", order_id=order.id))
        except ValueError as err:
            db.session.rollback()
            flash(str(err), "danger")
        except Exception:
            db.session.rollback()
            flash("Có lỗi xảy ra khi xử lý đơn hàng. Vui lòng thử lại.", "danger")

    return render_template(
        "checkout.html",
        cart=cart,
        addresses=addresses,
        subtotal=subtotal,
        shipping_fee=shipping_fee,
    )


@shop_bp.route("/orders")
@login_required
def orders():
    user_orders = (
        Order.query.filter_by(user_id=g.user.id)
        .order_by(Order.created_at.desc(), Order.id.desc())
        .all()
    )
    return render_template("orders.html", orders=user_orders)


@shop_bp.route("/orders/<int:order_id>")
@login_required
def order_detail(order_id: int):
    order = Order.query.filter_by(id=order_id, user_id=g.user.id).first_or_404()
    return render_template("order_detail.html", order=order)


@shop_bp.route("/orders/<int:order_id>/cancel", methods=["POST"])
@login_required
def cancel_order(order_id: int):
    try:
        order = (
            Order.query.filter_by(id=order_id, user_id=g.user.id)
            .with_for_update()
            .first_or_404()
        )
        if order.status not in ("pending", "confirmed"):
            flash("Chỉ có thể hủy đơn hàng ở trạng thái Chờ xác nhận hoặc Đã xác nhận.", "warning")
            return redirect(url_for("shop.order_detail", order_id=order.id))

        prev_status = order.status
        order.status = "cancelled"

        book_ids = [item.book_id for item in order.items]
        locked_books = {
            b.id: b
            for b in Book.query.filter(Book.id.in_(book_ids)).with_for_update().all()
        }
        for item in order.items:
            if item.book_id in locked_books:
                locked_books[item.book_id].stock_qty += item.quantity

        for payment in order.payments:
            if payment.status == "paid":
                payment.status = "refunded"
            elif payment.status == "pending":
                payment.status = "failed"

        db.session.add(
            OrderStatusHistory(
                order_id=order.id,
                changed_by=g.user.id,
                from_status=prev_status,
                to_status="cancelled",
            )
        )
        db.session.commit()
        flash("Đã hủy đơn hàng và hoàn lại tồn kho sách.", "success")
    except Exception:
        db.session.rollback()
        flash("Không thể hủy đơn hàng lúc này.", "danger")
    return redirect(url_for("shop.order_detail", order_id=order_id))


@shop_bp.route("/orders/<int:order_id>/feedback", methods=["POST"])
@login_required
def submit_feedback(order_id: int):
    order = Order.query.filter_by(id=order_id, user_id=g.user.id).first_or_404()
    if order.status != "completed":
        flash("Chỉ được đánh giá sách sau khi đơn hàng đã hoàn thành.", "warning")
        return redirect(url_for("shop.order_detail", order_id=order.id))

    order_item_id = request.form.get("order_item_id", type=int)
    rating = request.form.get("rating", type=int)
    comment = (request.form.get("comment") or "").strip() or None

    item = OrderItem.query.filter_by(id=order_item_id, order_id=order.id).first_or_404()
    if rating is None or rating < 1 or rating > 5:
        flash("Điểm đánh giá phải từ 1 đến 5 sao.", "danger")
        return redirect(url_for("shop.order_detail", order_id=order.id))
    if item.feedback:
        flash("Bạn đã đánh giá cuốn sách này trong đơn hàng.", "warning")
        return redirect(url_for("shop.order_detail", order_id=order.id))

    db.session.add(Feedback(order_item_id=item.id, rating=rating, comment=comment))
    db.session.commit()
    flash("Cảm ơn bạn đã gửi đánh giá sách!", "success")
    return redirect(url_for("shop.order_detail", order_id=order.id))


@shop_bp.route("/orders/<int:order_id>/complaint", methods=["POST"])
@login_required
def submit_complaint(order_id: int):
    order = Order.query.filter_by(id=order_id, user_id=g.user.id).first_or_404()
    order_item_id = request.form.get("order_item_id", type=int)
    issue_type = request.form.get("issue_type") or ""
    description = (request.form.get("description") or "").strip()

    if issue_type not in ("missing", "damaged", "wrong", "late"):
        flash("Loại khiếu nại không hợp lệ.", "danger")
        return redirect(url_for("shop.order_detail", order_id=order.id))
    if len(description) < 5:
        flash("Vui lòng mô tả chi tiết vấn đề (ít nhất 5 ký tự).", "danger")
        return redirect(url_for("shop.order_detail", order_id=order.id))

    if order_item_id:
        item = OrderItem.query.filter_by(id=order_item_id, order_id=order.id).first()
        if not item:
            flash("Sản phẩm khiếu nại không thuộc đơn hàng này.", "danger")
            return redirect(url_for("shop.order_detail", order_id=order.id))

    db.session.add(
        OrderComplaint(
            order_id=order.id,
            order_item_id=order_item_id or None,
            issue_type=issue_type,
            description=description,
            status="pending",
        )
    )
    db.session.commit()
    flash("Đã gửi khiếu nại đơn hàng. Bộ phận hỗ trợ sẽ xử lý sớm nhất.", "success")
    return redirect(url_for("shop.order_detail", order_id=order.id))


@shop_bp.route("/support/chat", methods=["GET", "POST"])
@login_required
def support_chat():
    if request.method == "POST":
        content = (request.form.get("content") or "").strip()
        if not content:
            flash("Nội dung tin nhắn không được để trống.", "danger")
            return redirect(url_for("shop.support_chat"))
        db.session.add(
            ChatMessage(
                customer_id=g.user.id,
                sender_id=g.user.id,
                content=content,
                is_read=False,
            )
        )
        db.session.commit()
        flash("Đã gửi tin nhắn hỗ trợ.", "success")
        return redirect(url_for("shop.support_chat"))

    messages = (
        ChatMessage.query.filter_by(customer_id=g.user.id)
        .order_by(ChatMessage.created_at.asc(), ChatMessage.id.asc())
        .all()
    )
    return render_template("chat.html", messages=messages)
