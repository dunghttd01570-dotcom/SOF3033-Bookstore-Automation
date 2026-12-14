-- ============================================================================
-- HỆ THỐNG CƠ SỞ DỮ LIỆU MICROSOFT SQL SERVER (CHUẨN ERD v8.0)
-- DỰ ÁN: ONLINE BOOKSTORE MVP (17 BẢNG · 22 QUAN HỆ KHÓA NGOẠI)
-- Tương thích: Microsoft SQL Server 2017, 2019, 2022 / SQLEXPRESS
-- ============================================================================

-- 1. TẠO CƠ SỞ DỮ LIỆU
IF NOT EXISTS (SELECT * FROM sys.databases WHERE name = 'BookstoreDB')
BEGIN
    CREATE DATABASE BookstoreDB;
END
GO

USE BookstoreDB;
GO

SET ANSI_NULLS ON;
SET QUOTED_IDENTIFIER ON;
GO

-- 2. XÓA CÁC BẢNG CŨ NẾU ĐÃ TỒN TẠI (THEO THỨ TỰ KHÓA NGOẠI)
IF OBJECT_ID('OrderDetails', 'U') IS NOT NULL DROP TABLE OrderDetails;
IF OBJECT_ID('CartDetails', 'U') IS NOT NULL DROP TABLE CartDetails;
IF OBJECT_ID('chat_messages', 'U') IS NOT NULL DROP TABLE chat_messages;
IF OBJECT_ID('feedbacks', 'U') IS NOT NULL DROP TABLE feedbacks;
IF OBJECT_ID('order_status_histories', 'U') IS NOT NULL DROP TABLE order_status_histories;
IF OBJECT_ID('order_complaints', 'U') IS NOT NULL DROP TABLE order_complaints;
IF OBJECT_ID('payments', 'U') IS NOT NULL DROP TABLE payments;
IF OBJECT_ID('order_items', 'U') IS NOT NULL DROP TABLE order_items;
IF OBJECT_ID('orders', 'U') IS NOT NULL DROP TABLE orders;
IF OBJECT_ID('vouchers', 'U') IS NOT NULL DROP TABLE vouchers;
IF OBJECT_ID('cart_items', 'U') IS NOT NULL DROP TABLE cart_items;
IF OBJECT_ID('carts', 'U') IS NOT NULL DROP TABLE carts;
IF OBJECT_ID('addresses', 'U') IS NOT NULL DROP TABLE addresses;
IF OBJECT_ID('book_authors', 'U') IS NOT NULL DROP TABLE book_authors;
IF OBJECT_ID('books', 'U') IS NOT NULL DROP TABLE books;
IF OBJECT_ID('users', 'U') IS NOT NULL DROP TABLE users;
IF OBJECT_ID('publishers', 'U') IS NOT NULL DROP TABLE publishers;
IF OBJECT_ID('categories', 'U') IS NOT NULL DROP TABLE categories;
IF OBJECT_ID('authors', 'U') IS NOT NULL DROP TABLE authors;
IF OBJECT_ID('Cart', 'U') IS NOT NULL DROP TABLE Cart;
GO

-- ============================================================================
-- 3. TẠO ĐỦ 17 BẢNG THEO ERD v8.0
-- ============================================================================

-- Bảng 1: authors
CREATE TABLE authors (
    id INT IDENTITY(1,1) PRIMARY KEY,
    name NVARCHAR(150) NOT NULL,
    biography NVARCHAR(MAX) NULL,
    created_at DATETIME NOT NULL DEFAULT GETDATE()
);
GO

-- Bảng 2: categories
CREATE TABLE categories (
    id INT IDENTITY(1,1) PRIMARY KEY,
    name NVARCHAR(100) NOT NULL UNIQUE,
    slug VARCHAR(120) NOT NULL UNIQUE,
    description NVARCHAR(MAX) NULL,
    is_active BIT NOT NULL DEFAULT 1,
    created_at DATETIME NOT NULL DEFAULT GETDATE()
);
GO

-- Bảng 3: publishers
CREATE TABLE publishers (
    id INT IDENTITY(1,1) PRIMARY KEY,
    name NVARCHAR(150) NOT NULL UNIQUE,
    address NVARCHAR(MAX) NULL,
    website VARCHAR(255) NULL,
    created_at DATETIME NOT NULL DEFAULT GETDATE()
);
GO

-- Bảng 4: books
CREATE TABLE books (
    id INT IDENTITY(1,1) PRIMARY KEY,
    category_id INT NOT NULL,
    publisher_id INT NOT NULL,
    title NVARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL UNIQUE,
    isbn VARCHAR(20) NOT NULL UNIQUE,
    description NVARCHAR(MAX) NULL,
    price DECIMAL(12,2) NOT NULL CHECK (price >= 0),
    cover_image_url VARCHAR(255) NULL,
    stock_qty INT NOT NULL DEFAULT 0 CHECK (stock_qty >= 0),
    status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'hidden')),
    created_at DATETIME NOT NULL DEFAULT GETDATE(),
    updated_at DATETIME NOT NULL DEFAULT GETDATE(),
    CONSTRAINT fk_books_category_id FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE NO ACTION,
    CONSTRAINT fk_books_publisher_id FOREIGN KEY (publisher_id) REFERENCES publishers(id) ON DELETE NO ACTION
);
GO
CREATE INDEX idx_books_title ON books(title);
GO

-- Bảng 5: book_authors (liên kết N-N giữa books và authors)
CREATE TABLE book_authors (
    book_id INT NOT NULL,
    author_id INT NOT NULL,
    author_order TINYINT NOT NULL DEFAULT 1,
    PRIMARY KEY (book_id, author_id),
    CONSTRAINT fk_book_authors_book_id FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE,
    CONSTRAINT fk_book_authors_author_id FOREIGN KEY (author_id) REFERENCES authors(id) ON DELETE CASCADE
);
GO

-- Bảng 6: users
CREATE TABLE users (
    id INT IDENTITY(1,1) PRIMARY KEY,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name NVARCHAR(100) NOT NULL,
    phone VARCHAR(20) NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
    status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'locked')),
    created_at DATETIME NOT NULL DEFAULT GETDATE(),
    updated_at DATETIME NOT NULL DEFAULT GETDATE(),
    deleted_at DATETIME NULL
);
GO

-- Bảng 7: addresses
CREATE TABLE addresses (
    id INT IDENTITY(1,1) PRIMARY KEY,
    user_id INT NOT NULL,
    recipient_name NVARCHAR(100) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    street NVARCHAR(255) NOT NULL,
    ward NVARCHAR(100) NOT NULL,
    province NVARCHAR(100) NOT NULL,
    is_default BIT NOT NULL DEFAULT 0,
    created_at DATETIME NOT NULL DEFAULT GETDATE(),
    CONSTRAINT fk_addresses_user_id FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE NO ACTION
);
GO

-- Bảng 8: carts (1-1 với users)
CREATE TABLE carts (
    id INT IDENTITY(1,1) PRIMARY KEY,
    user_id INT NOT NULL UNIQUE,
    updated_at DATETIME NOT NULL DEFAULT GETDATE(),
    CONSTRAINT fk_carts_user_id FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE NO ACTION
);
GO

-- Bảng 9: cart_items
CREATE TABLE cart_items (
    id INT IDENTITY(1,1) PRIMARY KEY,
    cart_id INT NOT NULL,
    book_id INT NOT NULL,
    quantity INT NOT NULL CHECK (quantity > 0),
    created_at DATETIME NOT NULL DEFAULT GETDATE(),
    CONSTRAINT uq_cart_items_cart_book UNIQUE (cart_id, book_id),
    CONSTRAINT fk_cart_items_cart_id FOREIGN KEY (cart_id) REFERENCES carts(id) ON DELETE CASCADE,
    CONSTRAINT fk_cart_items_book_id FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE NO ACTION
);
GO

-- Bảng 10: vouchers
CREATE TABLE vouchers (
    id INT IDENTITY(1,1) PRIMARY KEY,
    code VARCHAR(50) NOT NULL UNIQUE,
    discount_type VARCHAR(20) NOT NULL CHECK (discount_type IN ('percentage', 'fixed')),
    discount_value DECIMAL(12,2) NOT NULL,
    min_order DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    usage_limit INT NULL,
    per_user_limit INT NOT NULL DEFAULT 1,
    expires_at DATETIME NULL,
    is_active BIT NOT NULL DEFAULT 1
);
GO

-- Bảng 11: orders
CREATE TABLE orders (
    id INT IDENTITY(1,1) PRIMARY KEY,
    order_code VARCHAR(30) NOT NULL UNIQUE,
    user_id INT NOT NULL,
    voucher_id INT NULL,
    address_id INT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'preparing', 'delivering', 'completed', 'cancelled')),
    subtotal DECIMAL(12,2) NOT NULL,
    discount_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    shipping_fee DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    final_amount AS (subtotal - discount_amount + shipping_fee) PERSISTED,
    ship_name NVARCHAR(100) NOT NULL,
    ship_phone VARCHAR(20) NOT NULL,
    ship_address NVARCHAR(255) NOT NULL,
    ship_ward NVARCHAR(100) NOT NULL,
    ship_province NVARCHAR(100) NOT NULL,
    note NVARCHAR(MAX) NULL,
    created_at DATETIME NOT NULL DEFAULT GETDATE(),
    CONSTRAINT fk_orders_user_id FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE NO ACTION,
    CONSTRAINT fk_orders_voucher_id FOREIGN KEY (voucher_id) REFERENCES vouchers(id) ON DELETE NO ACTION,
    CONSTRAINT fk_orders_address_id FOREIGN KEY (address_id) REFERENCES addresses(id) ON DELETE SET NULL
);
GO
CREATE INDEX idx_orders_created_at ON orders(created_at);
GO

-- Bảng 12: order_items
CREATE TABLE order_items (
    id INT IDENTITY(1,1) PRIMARY KEY,
    order_id INT NOT NULL,
    book_id INT NOT NULL,
    unit_price DECIMAL(12,2) NOT NULL,
    quantity INT NOT NULL CHECK (quantity > 0),
    line_total AS (unit_price * quantity) PERSISTED,
    CONSTRAINT uq_order_items_order_book UNIQUE (order_id, book_id),
    CONSTRAINT fk_order_items_order_id FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE NO ACTION,
    CONSTRAINT fk_order_items_book_id FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE NO ACTION
);
GO

-- Bảng 13: payments
CREATE TABLE payments (
    id INT IDENTITY(1,1) PRIMARY KEY,
    order_id INT NOT NULL,
    method VARCHAR(20) NOT NULL CHECK (method IN ('cod', 'mock_payment')),
    status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'failed', 'refunded')),
    amount DECIMAL(12,2) NOT NULL CHECK (amount > 0),
    transaction_ref VARCHAR(100) NULL,
    paid_flag AS (CASE WHEN status = 'paid' THEN 1 ELSE NULL END) PERSISTED,
    paid_at DATETIME NULL,
    created_at DATETIME NOT NULL DEFAULT GETDATE(),
    CONSTRAINT fk_payments_order_id FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE NO ACTION
);
GO
CREATE UNIQUE INDEX uq_payments_transaction_ref ON payments(transaction_ref) WHERE transaction_ref IS NOT NULL;
CREATE UNIQUE INDEX uq_payments_order_paid_flag ON payments(order_id, paid_flag) WHERE status = 'paid';
GO

-- Bảng 14: order_complaints
CREATE TABLE order_complaints (
    id INT IDENTITY(1,1) PRIMARY KEY,
    order_item_id INT NULL,
    order_id INT NOT NULL,
    handled_by INT NULL,
    issue_type VARCHAR(20) NOT NULL CHECK (issue_type IN ('missing', 'damaged', 'wrong', 'late')),
    description NVARCHAR(MAX) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'resolved')),
    resolution_note NVARCHAR(MAX) NULL,
    resolved_at DATETIME NULL,
    created_at DATETIME NOT NULL DEFAULT GETDATE(),
    CONSTRAINT fk_order_complaints_order_id FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE NO ACTION,
    CONSTRAINT fk_order_complaints_order_item_id FOREIGN KEY (order_item_id) REFERENCES order_items(id) ON DELETE NO ACTION,
    CONSTRAINT fk_order_complaints_handled_by FOREIGN KEY (handled_by) REFERENCES users(id) ON DELETE SET NULL
);
GO

-- Bảng 15: order_status_histories
CREATE TABLE order_status_histories (
    id INT IDENTITY(1,1) PRIMARY KEY,
    order_id INT NOT NULL,
    changed_by INT NULL,
    from_status VARCHAR(20) NULL CHECK (from_status IS NULL OR from_status IN ('pending', 'confirmed', 'preparing', 'delivering', 'completed', 'cancelled')),
    to_status VARCHAR(20) NOT NULL CHECK (to_status IN ('pending', 'confirmed', 'preparing', 'delivering', 'completed', 'cancelled')),
    created_at DATETIME NOT NULL DEFAULT GETDATE(),
    CONSTRAINT fk_order_status_histories_order_id FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE NO ACTION,
    CONSTRAINT fk_order_status_histories_changed_by FOREIGN KEY (changed_by) REFERENCES users(id) ON DELETE SET NULL
);
GO

-- Bảng 16: feedbacks
CREATE TABLE feedbacks (
    id INT IDENTITY(1,1) PRIMARY KEY,
    order_item_id INT NOT NULL UNIQUE,
    rating TINYINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment NVARCHAR(MAX) NULL,
    created_at DATETIME NOT NULL DEFAULT GETDATE(),
    CONSTRAINT fk_feedbacks_order_item_id FOREIGN KEY (order_item_id) REFERENCES order_items(id) ON DELETE NO ACTION
);
GO

-- Bảng 17: chat_messages
CREATE TABLE chat_messages (
    id INT IDENTITY(1,1) PRIMARY KEY,
    customer_id INT NOT NULL,
    sender_id INT NOT NULL,
    content NVARCHAR(MAX) NOT NULL,
    is_read BIT NOT NULL DEFAULT 0,
    created_at DATETIME NOT NULL DEFAULT GETDATE(),
    CONSTRAINT fk_chat_messages_customer_id FOREIGN KEY (customer_id) REFERENCES users(id) ON DELETE NO ACTION,
    CONSTRAINT fk_chat_messages_sender_id FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE NO ACTION
);
GO

-- ============================================================================
-- 4. DỮ LIỆU MẪU (SEED DATA CHO ĐẦY ĐỦ 17 BẢNG)
-- ============================================================================

INSERT INTO authors (name, biography) VALUES
(N'Robert C. Martin', N'Tác giả Clean Code, chuyên gia kiến trúc phần mềm.'),
(N'James Clear', N'Tác giả Atomic Habits.'),
(N'Morgan Housel', N'Tác giả Tâm Lý Học Về Tiền.'),
(N'Paulo Coelho', N'Nhà văn nổi tiếng người Brazil.');
GO

INSERT INTO categories (name, slug, description, is_active) VALUES
(N'Công nghệ thông tin', 'cong-nghe-thong-tin', N'Lập trình, hệ thống và AI', 1),
(N'Kinh tế', 'kinh-te', N'Quản trị, đầu tư và khởi nghiệp', 1),
(N'Kỹ năng sống', 'ky-nang-song', N'Phát triển bản thân và tư duy', 1),
(N'Văn học', 'van-hoc', N'Tiểu thuyết và truyện dài', 1);
GO

INSERT INTO publishers (name, address, website) VALUES
(N'NXB Trẻ', N'161B Lý Chính Thắng, TP.HCM', 'https://nxbtre.com.vn'),
(N'Nhã Nam', N'59 Đỗ Quang, Hà Nội', 'https://nhanam.vn'),
(N'NXB Thế Giới', N'46 Trần Hưng Đạo, Hà Nội', 'https://thegioipublishers.vn');
GO

INSERT INTO books (category_id, publisher_id, title, slug, isbn, description, price, cover_image_url, stock_qty, status) VALUES
(1, 3, N'Clean Code - Mã Sạch', 'clean-code-ma-sach', '978-0-13-235088-4', N'Cẩm nang viết mã sạch và kiến trúc phần mềm chuyên nghiệp.', 245000, 'https://covers.openlibrary.org/b/id/8065615-L.jpg', 25, 'active'),
(3, 3, N'Atomic Habits - Thay Đổi Tí Hon', 'atomic-habits-thay-doi-ti-hon', '978-604-1-18239-8', N'Xây dựng thói quen tốt và loại bỏ thói quen xấu mỗi ngày 1%.', 139000, 'https://covers.openlibrary.org/b/id/12539702-L.jpg', 40, 'active'),
(2, 1, N'Tâm Lý Học Về Tiền', 'tam-ly-hoc-ve-tien', '978-604-1-19821-4', N'19 bài học vượt thời gian về tài chính cá nhân và hành vi.', 115000, 'https://covers.openlibrary.org/b/id/10389354-L.jpg', 30, 'active'),
(4, 2, N'Nhà Giả Kim', 'nha-gia-kim', '978-604-1-20487-8', N'Hành trình theo đuổi vận mệnh và lắng nghe trái tim.', 79000, 'https://covers.openlibrary.org/b/id/7414780-L.jpg', 35, 'active');
GO

INSERT INTO book_authors (book_id, author_id, author_order) VALUES
(1, 1, 1),
(2, 2, 1),
(3, 3, 1),
(4, 4, 1);
GO

INSERT INTO users (email, password_hash, full_name, phone, role, status) VALUES
('admin@bookstore.vn', '$2b$12$RjV/tY6q.qScmqH0N8/kC.6l93d8bAkgkF4n54W403b5fB1o5z3r.', N'Quản trị viên BOOKSTORE', '0901234567', 'admin', 'active'),
('customer@bookstore.vn', '$2b$12$f038i2Q981XwK0sR9/1OqeO3qY4v1fK1kE2n54W403b5fB1o5z3r.', N'Nguyễn Văn An', '0912345678', 'customer', 'active');
GO

INSERT INTO addresses (user_id, recipient_name, phone, street, ward, province, is_default) VALUES
(2, N'Nguyễn Văn An', '0912345678', N'123 Nguyễn Huệ', N'Phường Bến Nghé', N'TP. Hồ Chí Minh', 1);
GO

INSERT INTO carts (user_id) VALUES (1), (2);
GO

INSERT INTO cart_items (cart_id, book_id, quantity) VALUES (2, 2, 1);
GO

INSERT INTO vouchers (code, discount_type, discount_value, min_order, usage_limit, per_user_limit, is_active) VALUES
('BOOK10', 'percentage', 10.00, 100000.00, 100, 2, 1),
('GIAM30K', 'fixed', 30000.00, 200000.00, 50, 1, 1);
GO

INSERT INTO orders (order_code, user_id, voucher_id, address_id, status, subtotal, discount_amount, shipping_fee, ship_name, ship_phone, ship_address, ship_ward, ship_province, note) VALUES
('ORD261208001', 2, 1, 1, 'completed', 245000.00, 24500.00, 25000.00, N'Nguyễn Văn An', '0912345678', N'123 Nguyễn Huệ', N'Phường Bến Nghé', N'TP. Hồ Chí Minh', N'Đơn mẫu hoàn thành');
GO

INSERT INTO order_items (order_id, book_id, unit_price, quantity) VALUES
(1, 1, 245000.00, 1);
GO

INSERT INTO payments (order_id, method, status, amount, transaction_ref, paid_at) VALUES
(1, 'mock_payment', 'paid', 245500.00, 'TXN-SEED-001', GETDATE());
GO

INSERT INTO order_status_histories (order_id, changed_by, from_status, to_status) VALUES
(1, 2, NULL, 'pending'),
(1, 1, 'pending', 'completed');
GO

INSERT INTO feedbacks (order_item_id, rating, comment) VALUES
(1, 5, N'Sách in đẹp, giao hàng rất nhanh!');
GO

INSERT INTO order_complaints (order_item_id, order_id, handled_by, issue_type, description, status, resolution_note, resolved_at) VALUES
(NULL, 1, 1, 'late', N'Giao trễ hơn dự kiến 1 ngày.', 'resolved', N'Đã xin lỗi khách và tặng mã giảm giá.', GETDATE());
GO

INSERT INTO chat_messages (customer_id, sender_id, content, is_read) VALUES
(2, 2, N'Chào shop, mình cần tư vấn sách lập trình.', 1),
(2, 1, N'Chào bạn, shop đã có nhiều đầu sách công nghệ mới nhất ạ!', 1);
GO

-- Kiểm tra nhanh số lượng bảng & khóa ngoại sau khi chạy
SELECT COUNT(*) AS TotalTables FROM sys.tables;
SELECT COUNT(*) AS TotalForeignKeys FROM sys.foreign_keys;
GO
