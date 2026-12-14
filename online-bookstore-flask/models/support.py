from extensions import db


class Payment(db.Model):
    __tablename__ = "payments"
    __table_args__ = (
        db.CheckConstraint("amount > 0", name="chk_payments_amount"),
        db.UniqueConstraint("order_id", "paid_flag", name="uq_payments_order_paid_flag"),
    )

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    order_id = db.Column(
        db.Integer,
        db.ForeignKey("orders.id", ondelete="RESTRICT"),
        nullable=False,
    )
    method = db.Column(
        db.Enum("cod", "mock_payment", name="payment_method_enum"),
        nullable=False,
    )
    status = db.Column(
        db.Enum("pending", "paid", "failed", "refunded", name="payment_status_enum"),
        nullable=False,
        server_default="pending",
    )
    amount = db.Column(db.Numeric(12, 2), nullable=False)
    transaction_ref = db.Column(db.String(100), nullable=True, unique=True)
    paid_flag = db.Column(
        db.SmallInteger,
        db.Computed("IF(status = 'paid', 1, NULL)", persisted=True),
    )
    paid_at = db.Column(db.DateTime, nullable=True)
    created_at = db.Column(
        db.DateTime, nullable=False, server_default=db.text("CURRENT_TIMESTAMP")
    )

    order = db.relationship("Order", back_populates="payments")


class OrderComplaint(db.Model):
    __tablename__ = "order_complaints"

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    order_item_id = db.Column(
        db.Integer,
        db.ForeignKey("order_items.id", ondelete="RESTRICT"),
        nullable=True,
    )
    order_id = db.Column(
        db.Integer,
        db.ForeignKey("orders.id", ondelete="RESTRICT"),
        nullable=False,
    )
    handled_by = db.Column(
        db.Integer,
        db.ForeignKey("users.id", ondelete="SET NULL"),
        nullable=True,
    )
    issue_type = db.Column(
        db.Enum("missing", "damaged", "wrong", "late", name="complaint_issue_type_enum"),
        nullable=False,
    )
    description = db.Column(db.Text, nullable=False)
    status = db.Column(
        db.Enum("pending", "resolved", name="complaint_status_enum"),
        nullable=False,
        server_default="pending",
    )
    resolution_note = db.Column(db.Text, nullable=True)
    resolved_at = db.Column(db.DateTime, nullable=True)
    created_at = db.Column(
        db.DateTime, nullable=False, server_default=db.text("CURRENT_TIMESTAMP")
    )

    order = db.relationship("Order", back_populates="complaints")
    order_item = db.relationship("OrderItem", back_populates="complaints")
    handler = db.relationship("User", foreign_keys=[handled_by])


class Feedback(db.Model):
    __tablename__ = "feedbacks"
    __table_args__ = (
        db.CheckConstraint("rating BETWEEN 1 AND 5", name="chk_feedbacks_rating"),
    )

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    order_item_id = db.Column(
        db.Integer,
        db.ForeignKey("order_items.id", ondelete="RESTRICT"),
        nullable=False,
        unique=True,
    )
    rating = db.Column(db.SmallInteger, nullable=False)
    comment = db.Column(db.Text, nullable=True)
    created_at = db.Column(
        db.DateTime, nullable=False, server_default=db.text("CURRENT_TIMESTAMP")
    )

    order_item = db.relationship("OrderItem", back_populates="feedback")


class ChatMessage(db.Model):
    __tablename__ = "chat_messages"

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    customer_id = db.Column(
        db.Integer,
        db.ForeignKey("users.id", ondelete="RESTRICT"),
        nullable=False,
    )
    sender_id = db.Column(
        db.Integer,
        db.ForeignKey("users.id", ondelete="RESTRICT"),
        nullable=False,
    )
    content = db.Column(db.Text, nullable=False)
    is_read = db.Column(db.Boolean, nullable=False, server_default=db.text("0"))
    created_at = db.Column(
        db.DateTime, nullable=False, server_default=db.text("CURRENT_TIMESTAMP")
    )

    customer = db.relationship("User", foreign_keys=[customer_id])
    sender = db.relationship("User", foreign_keys=[sender_id])
