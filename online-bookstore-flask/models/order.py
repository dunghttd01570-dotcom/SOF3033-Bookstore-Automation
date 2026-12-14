from extensions import db

ORDER_STATUS_VALUES = (
    "pending",
    "confirmed",
    "preparing",
    "delivering",
    "completed",
    "cancelled",
)


class Voucher(db.Model):
    __tablename__ = "vouchers"

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    code = db.Column(db.String(50), nullable=False, unique=True)
    discount_type = db.Column(
        db.Enum("percentage", "fixed", name="voucher_discount_type_enum"),
        nullable=False,
    )
    discount_value = db.Column(db.Numeric(12, 2), nullable=False)
    min_order = db.Column(db.Numeric(12, 2), nullable=False, server_default=db.text("0.00"))
    usage_limit = db.Column(db.Integer, nullable=True)
    per_user_limit = db.Column(db.Integer, nullable=False, server_default=db.text("1"))
    expires_at = db.Column(db.DateTime, nullable=True)
    is_active = db.Column(db.Boolean, nullable=False, server_default=db.text("1"))

    orders = db.relationship("Order", back_populates="voucher")


class Order(db.Model):
    __tablename__ = "orders"
    __table_args__ = (db.Index("idx_orders_created_at", "created_at"),)

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    order_code = db.Column(db.String(30), nullable=False, unique=True)
    user_id = db.Column(
        db.Integer,
        db.ForeignKey("users.id", ondelete="RESTRICT"),
        nullable=False,
    )
    voucher_id = db.Column(
        db.Integer,
        db.ForeignKey("vouchers.id", ondelete="RESTRICT"),
        nullable=True,
    )
    address_id = db.Column(
        db.Integer,
        db.ForeignKey("addresses.id", ondelete="SET NULL"),
        nullable=True,
    )
    status = db.Column(
        db.Enum(*ORDER_STATUS_VALUES, name="order_status_enum"),
        nullable=False,
        server_default="pending",
    )
    subtotal = db.Column(db.Numeric(12, 2), nullable=False)
    discount_amount = db.Column(
        db.Numeric(12, 2), nullable=False, server_default=db.text("0.00")
    )
    shipping_fee = db.Column(
        db.Numeric(12, 2), nullable=False, server_default=db.text("0.00")
    )
    final_amount = db.Column(
        db.Numeric(12, 2),
        db.Computed("subtotal - discount_amount + shipping_fee", persisted=True),
    )
    ship_name = db.Column(db.String(100), nullable=False)
    ship_phone = db.Column(db.String(20), nullable=False)
    ship_address = db.Column(db.String(255), nullable=False)
    ship_ward = db.Column(db.String(100), nullable=False)
    ship_province = db.Column(db.String(100), nullable=False)
    note = db.Column(db.Text, nullable=True)
    created_at = db.Column(
        db.DateTime, nullable=False, server_default=db.text("CURRENT_TIMESTAMP")
    )

    user = db.relationship("User", back_populates="orders")
    voucher = db.relationship("Voucher", back_populates="orders")
    address = db.relationship("Address", back_populates="orders")
    items = db.relationship("OrderItem", back_populates="order")
    payments = db.relationship("Payment", back_populates="order")
    status_histories = db.relationship(
        "OrderStatusHistory",
        back_populates="order",
        order_by="OrderStatusHistory.created_at.desc()",
    )
    complaints = db.relationship("OrderComplaint", back_populates="order")


class OrderItem(db.Model):
    __tablename__ = "order_items"
    __table_args__ = (
        db.UniqueConstraint("order_id", "book_id", name="uq_order_items_order_book"),
        db.CheckConstraint("quantity > 0", name="chk_order_items_quantity"),
    )

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    order_id = db.Column(
        db.Integer,
        db.ForeignKey("orders.id", ondelete="RESTRICT"),
        nullable=False,
    )
    book_id = db.Column(
        db.Integer,
        db.ForeignKey("books.id", ondelete="RESTRICT"),
        nullable=False,
    )
    unit_price = db.Column(db.Numeric(12, 2), nullable=False)
    quantity = db.Column(db.Integer, nullable=False)
    line_total = db.Column(
        db.Numeric(12, 2),
        db.Computed("unit_price * quantity", persisted=True),
    )

    order = db.relationship("Order", back_populates="items")
    book = db.relationship("Book", back_populates="order_items")
    feedback = db.relationship("Feedback", back_populates="order_item", uselist=False)
    complaints = db.relationship("OrderComplaint", back_populates="order_item")


class OrderStatusHistory(db.Model):
    __tablename__ = "order_status_histories"

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    order_id = db.Column(
        db.Integer,
        db.ForeignKey("orders.id", ondelete="RESTRICT"),
        nullable=False,
    )
    changed_by = db.Column(
        db.Integer,
        db.ForeignKey("users.id", ondelete="SET NULL"),
        nullable=True,
    )
    from_status = db.Column(
        db.Enum(*ORDER_STATUS_VALUES, name="order_history_from_status_enum"),
        nullable=True,
    )
    to_status = db.Column(
        db.Enum(*ORDER_STATUS_VALUES, name="order_history_to_status_enum"),
        nullable=False,
    )
    created_at = db.Column(
        db.DateTime, nullable=False, server_default=db.text("CURRENT_TIMESTAMP")
    )

    order = db.relationship("Order", back_populates="status_histories")
    changer = db.relationship("User", foreign_keys=[changed_by])
