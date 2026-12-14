from datetime import datetime, timedelta
from decimal import Decimal

from werkzeug.security import generate_password_hash

from app import create_app
from extensions import db
from models import (
    Address,
    Author,
    Book,
    BookAuthor,
    Cart,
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
    User,
    Voucher,
)
from utils import slugify


def seed_database():
    app = create_app()
    with app.app_context():
        if User.query.first():
            print("Database already has data. Skipping seed.")
            return

        admin = User(
            email=app.config["ADMIN_EMAIL"],
            password_hash=generate_password_hash(app.config["ADMIN_PASSWORD"]),
            full_name=app.config["ADMIN_FULL_NAME"],
            phone=app.config["ADMIN_PHONE"],
            role="admin",
            status="active",
        )
        customer = User(
            email="customer@bookstore.vn",
            password_hash=generate_password_hash("Customer@123"),
            full_name="Nguyễn Văn An",
            phone="0912345678",
            role="customer",
            status="active",
        )
        db.session.add_all([admin, customer])
        db.session.flush()

        db.session.add_all([Cart(user_id=admin.id), Cart(user_id=customer.id)])

        addr = Address(
            user_id=customer.id,
            recipient_name="Nguyễn Văn An",
            phone="0912345678",
            street="123 Nguyễn Huệ",
            ward="Phường Bến Nghé",
            province="TP. Hồ Chí Minh",
            is_default=True,
        )
        db.session.add(addr)

        categories = [
            Category(name="Công nghệ thông tin", slug="cong-nghe-thong-tin", description="Lập trình, hệ thống và AI"),
            Category(name="Kinh tế", slug="kinh-te", description="Quản trị, đầu tư và khởi nghiệp"),
            Category(name="Kỹ năng sống", slug="ky-nang-song", description="Phát triển bản thân và tư duy"),
            Category(name="Văn học", slug="van-hoc", description="Tiểu thuyết và truyện dài"),
        ]
        publishers = [
            Publisher(name="NXB Trẻ", address="161B Lý Chính Thắng, TP.HCM", website="https://nxbtre.com.vn"),
            Publisher(name="Nhã Nam", address="59 Đỗ Quang, Hà Nội", website="https://nhanam.vn"),
            Publisher(name="NXB Thế Giới", address="46 Trần Hưng Đạo, Hà Nội", website="https://thegioipublishers.vn"),
        ]
        authors = [
            Author(name="Robert C. Martin", biography="Tác giả Clean Code, chuyên gia kiến trúc phần mềm."),
            Author(name="James Clear", biography="Tác giả Atomic Habits."),
            Author(name="Morgan Housel", biography="Tác giả Tâm Lý Học Về Tiền."),
            Author(name="Paulo Coelho", biography="Nhà văn nổi tiếng người Brazil."),
        ]
        db.session.add_all(categories + publishers + authors)
        db.session.flush()

        books_data = [
            {
                "title": "Clean Code - Mã Sạch",
                "isbn": "978-0-13-235088-4",
                "category": categories[0],
                "publisher": publishers[2],
                "authors": [authors[0]],
                "price": Decimal("245000.00"),
                "stock_qty": 25,
                "cover_image_url": "https://covers.openlibrary.org/b/id/8065615-L.jpg",
                "description": "Cẩm nang viết mã sạch và kiến trúc phần mềm chuyên nghiệp.",
            },
            {
                "title": "Atomic Habits - Thay Đổi Tí Hon",
                "isbn": "978-604-1-18239-8",
                "category": categories[2],
                "publisher": publishers[2],
                "authors": [authors[1]],
                "price": Decimal("139000.00"),
                "stock_qty": 40,
                "cover_image_url": "https://covers.openlibrary.org/b/id/12539702-L.jpg",
                "description": "Xây dựng thói quen tốt và loại bỏ thói quen xấu mỗi ngày 1%.",
            },
            {
                "title": "Tâm Lý Học Về Tiền",
                "isbn": "978-604-1-19821-4",
                "category": categories[1],
                "publisher": publishers[0],
                "authors": [authors[2]],
                "price": Decimal("115000.00"),
                "stock_qty": 30,
                "cover_image_url": "https://covers.openlibrary.org/b/id/10389354-L.jpg",
                "description": "19 bài học vượt thời gian về tài chính cá nhân và hành vi.",
            },
            {
                "title": "Nhà Giả Kim",
                "isbn": "978-604-1-20487-8",
                "category": categories[3],
                "publisher": publishers[1],
                "authors": [authors[3]],
                "price": Decimal("79000.00"),
                "stock_qty": 35,
                "cover_image_url": "https://covers.openlibrary.org/b/id/7414780-L.jpg",
                "description": "Hành trình theo đuổi vận mệnh và lắng nghe trái tim.",
            },
        ]

        books = []
        for item in books_data:
            b = Book(
                category_id=item["category"].id,
                publisher_id=item["publisher"].id,
                title=item["title"],
                slug=slugify(item["title"]),
                isbn=item["isbn"],
                description=item["description"],
                price=item["price"],
                cover_image_url=item["cover_image_url"],
                stock_qty=item["stock_qty"],
                status="active",
            )
            db.session.add(b)
            db.session.flush()
            for idx, a in enumerate(item["authors"], start=1):
                db.session.add(BookAuthor(book_id=b.id, author_id=a.id, author_order=idx))
            books.append(b)

        v1 = Voucher(
            code="BOOK10",
            discount_type="percentage",
            discount_value=Decimal("10.00"),
            min_order=Decimal("100000.00"),
            usage_limit=100,
            per_user_limit=2,
            expires_at=datetime.utcnow() + timedelta(days=90),
            is_active=True,
        )
        v2 = Voucher(
            code="GIAM30K",
            discount_type="fixed",
            discount_value=Decimal("30000.00"),
            min_order=Decimal("200000.00"),
            usage_limit=50,
            per_user_limit=1,
            expires_at=datetime.utcnow() + timedelta(days=90),
            is_active=True,
        )
        db.session.add_all([v1, v2])
        db.session.flush()

        # Sample completed order + payment + history + feedback + complaint
        sample_order = Order(
            order_code="ORD261208001",
            user_id=customer.id,
            voucher_id=v1.id,
            address_id=addr.id,
            status="completed",
            subtotal=Decimal("245000.00"),
            discount_amount=Decimal("24500.00"),
            shipping_fee=Decimal("25000.00"),
            ship_name=addr.recipient_name,
            ship_phone=addr.phone,
            ship_address=addr.street,
            ship_ward=addr.ward,
            ship_province=addr.province,
            note="Đơn mẫu đã hoàn thành",
        )
        db.session.add(sample_order)
        db.session.flush()

        oi = OrderItem(
            order_id=sample_order.id,
            book_id=books[0].id,
            unit_price=books[0].price,
            quantity=1,
        )
        db.session.add(oi)
        db.session.flush()

        db.session.add(
            Payment(
                order_id=sample_order.id,
                method="mock_payment",
                status="paid",
                amount=Decimal("245500.00"),
                transaction_ref="TXN-SEED-001",
                paid_at=datetime.utcnow(),
            )
        )
        db.session.add_all([
            OrderStatusHistory(order_id=sample_order.id, changed_by=customer.id, from_status=None, to_status="pending"),
            OrderStatusHistory(order_id=sample_order.id, changed_by=admin.id, from_status="pending", to_status="completed"),
        ])
        db.session.add(
            Feedback(
                order_item_id=oi.id,
                rating=5,
                comment="Sách in đẹp, giao hàng rất nhanh!",
            )
        )
        db.session.add(
            OrderComplaint(
                order_id=sample_order.id,
                order_item_id=None,
                handled_by=admin.id,
                issue_type="late",
                description="Giao trễ hơn dự kiến 1 ngày.",
                status="resolved",
                resolution_note="Đã xin lỗi khách và tặng mã giảm giá.",
                resolved_at=datetime.utcnow(),
            )
        )
        db.session.add(
            ChatMessage(
                customer_id=customer.id,
                sender_id=customer.id,
                content="Chào shop, mình cần tư vấn sách lập trình Python.",
                is_read=True,
            )
        )
        db.session.add(
            ChatMessage(
                customer_id=customer.id,
                sender_id=admin.id,
                content="Chào bạn, shop đã có nhiều đầu sách công nghệ mới nhất trong tủ sách ạ!",
                is_read=True,
            )
        )

        # Put 1 item in customer's active cart
        customer_cart = Cart.query.filter_by(user_id=customer.id).first()
        db.session.add(CartItem(cart_id=customer_cart.id, book_id=books[1].id, quantity=1))

        db.session.commit()
        print("Seeded online_bookstore database successfully!")


if __name__ == "__main__":
    seed_database()
