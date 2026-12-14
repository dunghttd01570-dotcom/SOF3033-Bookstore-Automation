from extensions import db


class Author(db.Model):
    __tablename__ = "authors"

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    name = db.Column(db.String(150), nullable=False)
    biography = db.Column(db.Text, nullable=True)
    created_at = db.Column(
        db.DateTime, nullable=False, server_default=db.text("CURRENT_TIMESTAMP")
    )

    book_links = db.relationship(
        "BookAuthor",
        back_populates="author",
        cascade="all, delete-orphan",
        passive_deletes=True,
    )


class Category(db.Model):
    __tablename__ = "categories"

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    name = db.Column(db.String(100), nullable=False, unique=True)
    slug = db.Column(db.String(120), nullable=False, unique=True)
    description = db.Column(db.Text, nullable=True)
    is_active = db.Column(db.Boolean, nullable=False, server_default=db.text("1"))
    created_at = db.Column(
        db.DateTime, nullable=False, server_default=db.text("CURRENT_TIMESTAMP")
    )

    books = db.relationship("Book", back_populates="category", passive_deletes=True)


class Publisher(db.Model):
    __tablename__ = "publishers"

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    name = db.Column(db.String(150), nullable=False, unique=True)
    address = db.Column(db.Text, nullable=True)
    website = db.Column(db.String(255), nullable=True)
    created_at = db.Column(
        db.DateTime, nullable=False, server_default=db.text("CURRENT_TIMESTAMP")
    )

    books = db.relationship("Book", back_populates="publisher", passive_deletes=True)


class Book(db.Model):
    __tablename__ = "books"
    __table_args__ = (
        db.CheckConstraint("price >= 0", name="chk_books_price"),
        db.CheckConstraint("stock_qty >= 0", name="chk_books_stock_qty"),
        db.Index("idx_books_title", "title"),
    )

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    category_id = db.Column(
        db.Integer,
        db.ForeignKey("categories.id", ondelete="RESTRICT"),
        nullable=False,
    )
    publisher_id = db.Column(
        db.Integer,
        db.ForeignKey("publishers.id", ondelete="RESTRICT"),
        nullable=False,
    )
    title = db.Column(db.String(255), nullable=False)
    slug = db.Column(db.String(255), nullable=False, unique=True)
    isbn = db.Column(db.String(20), nullable=False, unique=True)
    description = db.Column(db.Text, nullable=True)
    price = db.Column(db.Numeric(12, 2), nullable=False)
    cover_image_url = db.Column(db.String(255), nullable=True)
    stock_qty = db.Column(db.Integer, nullable=False, server_default=db.text("0"))
    status = db.Column(
        db.Enum("active", "hidden", name="book_status_enum"),
        nullable=False,
        server_default="active",
    )
    created_at = db.Column(
        db.DateTime, nullable=False, server_default=db.text("CURRENT_TIMESTAMP")
    )
    updated_at = db.Column(
        db.DateTime,
        nullable=False,
        server_default=db.text("CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP"),
    )

    category = db.relationship("Category", back_populates="books")
    publisher = db.relationship("Publisher", back_populates="books")
    author_links = db.relationship(
        "BookAuthor",
        back_populates="book",
        order_by="BookAuthor.author_order",
        cascade="all, delete-orphan",
        passive_deletes=True,
    )
    cart_items = db.relationship("CartItem", back_populates="book")
    order_items = db.relationship("OrderItem", back_populates="book")

    @property
    def authors(self):
        return [link.author for link in self.author_links if link.author]


class BookAuthor(db.Model):
    __tablename__ = "book_authors"

    book_id = db.Column(
        db.Integer,
        db.ForeignKey("books.id", ondelete="CASCADE"),
        primary_key=True,
    )
    author_id = db.Column(
        db.Integer,
        db.ForeignKey("authors.id", ondelete="CASCADE"),
        primary_key=True,
    )
    author_order = db.Column(db.SmallInteger, nullable=False, server_default=db.text("1"))

    book = db.relationship("Book", back_populates="author_links")
    author = db.relationship("Author", back_populates="book_links")
