import pytest
from sqlalchemy import inspect

from app import create_app
from config import Config
from extensions import db
from models import Book, Cart, CartItem, Order, OrderItem, Payment, User


EXPECTED_TABLES = {
    "authors",
    "book_authors",
    "categories",
    "publishers",
    "books",
    "cart_items",
    "carts",
    "users",
    "addresses",
    "vouchers",
    "orders",
    "order_items",
    "payments",
    "order_complaints",
    "order_status_histories",
    "feedbacks",
    "chat_messages",
}


@pytest.fixture
def client():
    app = create_app(Config)
    app.config["TESTING"] = True
    with app.test_client() as test_client:
        yield test_client


def test_schema_has_17_tables_and_22_foreign_keys():
    app = create_app(Config)
    with app.app_context():
        inspector = inspect(db.engine)
        tables = set(inspector.get_table_names()) - {"alembic_version"}
        assert tables == EXPECTED_TABLES
        fk_count = sum(len(inspector.get_foreign_keys(t)) for t in EXPECTED_TABLES)
        assert fk_count == 22


def _get_csrf(client, path="/login"):
    res = client.get(path)
    text = res.get_data(as_text=True)
    marker = 'name="csrf_token" value="'
    idx = text.find(marker)
    assert idx != -1
    start = idx + len(marker)
    end = text.find('"', start)
    return text[start:end]


def test_register_login_and_cart_checkout(client):
    csrf = _get_csrf(client, "/register")
    reg_res = client.post(
        "/register",
        data={
            "csrf_token": csrf,
            "full_name": "Pytest Customer",
            "email": "pytest_user@bookstore.vn",
            "phone": "0909999888",
            "password": "Password@123",
            "confirm_password": "Password@123",
        },
        follow_redirects=True,
    )
    assert reg_res.status_code == 200

    with client.application.app_context():
        book = Book.query.filter_by(status="active").first()
        assert book is not None
        initial_stock = book.stock_qty

        csrf = _get_csrf(client, f"/books/{book.slug}")
        add_res = client.post(
            "/cart/add",
            data={"csrf_token": csrf, "book_id": book.id, "quantity": 2},
            follow_redirects=True,
        )
        assert add_res.status_code == 200

        csrf = _get_csrf(client, "/checkout")
        chk_res = client.post(
            "/checkout",
            data={
                "csrf_token": csrf,
                "ship_name": "Pytest Customer",
                "ship_phone": "0909999888",
                "ship_address": "100 Le Loi",
                "ship_ward": "Ben Thanh",
                "ship_province": "TP.HCM",
                "payment_method": "mock_payment",
                "voucher_code": "BOOK10",
            },
            follow_redirects=True,
        )
        assert chk_res.status_code == 200

        updated_book = Book.query.get(book.id)
        assert updated_book.stock_qty == initial_stock - 2
