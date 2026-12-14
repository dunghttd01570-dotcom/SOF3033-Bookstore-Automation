# Project Plan: Online Bookstore Management System

## 1. Tổng quan Dự án & Tech Stack

-   **Backend:** Node.js, Express.js
-   **Frontend:** Pug (Jade) Template Engine + Tailwind CSS (Compiled
    via Tailwind CLI)
-   **Database:** MySQL 8.0+ (Persisted via Docker volumes)
-   **Real-time Engine:** Socket.io (Thông báo đơn hàng real-time, cập
    nhật trạng thái đơn hàng và chat hỗ trợ)
-   **Containerization:** Docker & Docker Compose
-   **Design System Reference:** UI Template trong thư mục gốc, file
    `ui-template.webp`

Mục tiêu: Xây dựng website bán sách trực tuyến, cho phép khách hàng tìm
kiếm, xem thông tin sách, đặt mua và theo dõi đơn hàng; đồng thời cung
cấp trang quản trị để quản lý sách, tồn kho, đơn hàng, khách hàng,
khuyến mãi và doanh thu.

------------------------------------------------------------------------

## 2. Chi tiết Chức năng Hệ thống (Features Matrix)

### 2.1. Phía Người Mua (Customer Portal)

-   **Tài khoản & Xác thực:**
    -   Đăng ký, đăng nhập, đăng xuất, đổi mật khẩu và cập nhật thông
        tin cá nhân.
    -   Quản lý địa chỉ nhận hàng.
-   **Tìm kiếm & Xem danh mục sách:**
    -   Tìm kiếm sách theo tên sách, ISBN hoặc tên tác giả.
    -   Lọc sách theo danh mục, tác giả, nhà xuất bản, khoảng giá và
        tình trạng còn hàng.
    -   Xem chi tiết sách: ảnh bìa, tên sách, tác giả, nhà xuất bản,
        ISBN, mô tả, giá bán và số lượng còn.
-   **Mua sách Online:**
    -   Thêm sách vào giỏ hàng, cập nhật số lượng hoặc xóa sách khỏi
        giỏ.
    -   Kiểm tra số lượng tồn kho trước khi đặt hàng.
    -   Nhập địa chỉ nhận hàng và chọn thời gian giao hàng nếu có hỗ
        trợ.
    -   Áp dụng Voucher / Mã giảm giá.
    -   Phương thức thanh toán: COD hoặc cổng thanh toán giả lập (MoMo /
        VNPAY QR).
-   **Theo dõi & Quản lý đơn hàng:**
    -   Xem lịch sử mua hàng và chi tiết từng đơn.
    -   Theo dõi trạng thái đơn hàng theo thời gian thực: Chờ xác nhận
        -\> Đã xác nhận -\> Đang chuẩn bị hàng -\> Đang giao -\> Đã giao
        / Đã hủy.
-   **Đánh giá & Báo cáo sự cố:**
    -   Gửi đánh giá sao và bình luận cho sách trong đơn hàng đã giao
        thành công.
    -   Tạo báo cáo sự cố như giao thiếu sách, sách bị hỏng, giao sai
        sách hoặc giao hàng chậm.

### 2.2. Phía Người Bán / Quản trị (Admin Dashboard)

-   **Quản lý Đơn hàng Real-time:**
    -   Nhận thông báo khi có đơn hàng mới hoặc báo cáo sự cố qua
        WebSocket.
    -   Xem chi tiết đơn hàng và cập nhật trạng thái qua từng giai đoạn.
    -   Xem, tìm kiếm và lọc lịch sử toàn bộ đơn hàng.
-   **Quản lý Sách (Book Management):**
    -   Thêm sách mới, cập nhật thông tin sách: tên, ISBN, tác giả, nhà
        xuất bản, danh mục, mô tả, giá bán và ảnh bìa.
    -   Quản lý số lượng tồn kho.
    -   Cập nhật trạng thái sách: Đang bán, Ngừng kinh doanh hoặc Hết
        hàng.
-   **Quản lý Danh mục, Tác giả & Nhà xuất bản:**
    -   Thêm, sửa, xóa hoặc ẩn danh mục sách.
    -   Quản lý thông tin tác giả và nhà xuất bản.
-   **Quản lý Khách hàng:**
    -   Xem danh sách người dùng, lịch sử mua hàng, tần suất mua và tổng
        giá trị đơn hàng.
    -   Xác định khách hàng thân thiết dựa trên lịch sử mua hàng.
-   **Quản lý Voucher & Khuyến mãi:**
    -   Tạo mã giảm giá theo phần trăm hoặc số tiền cố định.
    -   Thiết lập hạn sử dụng, giá trị đơn hàng tối thiểu và số lần sử
        dụng.
-   **Thống kê & Báo cáo Doanh thu (Analytics):**
    -   Thống kê số đơn hàng, số sách đã bán và doanh thu theo ngày,
        tuần, tháng, quý hoặc khoảng thời gian tùy chọn.
    -   Hiển thị các sách bán chạy và danh mục được quan tâm.
-   **Xử lý Báo cáo Sự cố (Issue Resolution):**
    -   Tiếp nhận báo cáo từ khách hàng và cập nhật trạng thái Pending
        -\> Resolved.

------------------------------------------------------------------------

## 3. Kiến trúc Cơ sở Dữ liệu (MySQL Schema)

Thiết kế dưới đây gồm các bảng chính cho tài khoản, danh mục, tác giả,
nhà xuất bản, sách, voucher, đơn hàng, chi tiết đơn hàng, đánh giá và
báo cáo sự cố.

``` sql
-- Users Table
CREATE TABLE users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  phone VARCHAR(20),
  role ENUM('customer', 'admin') DEFAULT 'customer',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Categories Table
CREATE TABLE categories (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  slug VARCHAR(100) UNIQUE NOT NULL,
  description TEXT
);

-- Authors Table
CREATE TABLE authors (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(150) NOT NULL,
  biography TEXT
);

-- Publishers Table
CREATE TABLE publishers (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(150) NOT NULL,
  address TEXT,
  website VARCHAR(255)
);

-- Books Table
CREATE TABLE books (
  id INT PRIMARY KEY AUTO_INCREMENT,
  category_id INT NULL,
  author_id INT NULL,
  publisher_id INT NULL,
  title VARCHAR(255) NOT NULL,
  slug VARCHAR(255) UNIQUE NOT NULL,
  isbn VARCHAR(20) UNIQUE,
  description TEXT,
  price DECIMAL(10, 2) NOT NULL,
  cover_image_url VARCHAR(255),
  published_at DATE NULL,
  stock_quantity INT NOT NULL DEFAULT 0,
  status ENUM('active', 'inactive', 'out_of_stock') DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL,
  FOREIGN KEY (author_id) REFERENCES authors(id) ON DELETE SET NULL,
  FOREIGN KEY (publisher_id) REFERENCES publishers(id) ON DELETE SET NULL
);

-- Vouchers Table
CREATE TABLE vouchers (
  id INT PRIMARY KEY AUTO_INCREMENT,
  code VARCHAR(50) UNIQUE NOT NULL,
  discount_type ENUM('percentage', 'fixed') NOT NULL,
  discount_value DECIMAL(10, 2) NOT NULL,
  min_order_value DECIMAL(10, 2) DEFAULT 0,
  usage_limit INT DEFAULT 100,
  used_count INT DEFAULT 0,
  expires_at DATETIME,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Orders Table
CREATE TABLE orders (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  voucher_id INT NULL,
  total_amount DECIMAL(10, 2) NOT NULL,
  discount_amount DECIMAL(10, 2) DEFAULT 0,
  final_amount DECIMAL(10, 2) NOT NULL,
  status ENUM(
    'pending',
    'confirmed',
    'preparing',
    'delivering',
    'completed',
    'cancelled'
  ) DEFAULT 'pending',
  payment_method ENUM('cod', 'mock_payment') DEFAULT 'cod',
  payment_status ENUM('unpaid', 'paid') DEFAULT 'unpaid',
  shipping_address TEXT NOT NULL,
  note TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (voucher_id) REFERENCES vouchers(id) ON DELETE SET NULL
);

-- Order Items Table
CREATE TABLE order_items (
  id INT PRIMARY KEY AUTO_INCREMENT,
  order_id INT NOT NULL,
  book_id INT NOT NULL,
  quantity INT NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (book_id) REFERENCES books(id)
);

-- Feedbacks Table
CREATE TABLE feedbacks (
  id INT PRIMARY KEY AUTO_INCREMENT,
  order_item_id INT UNIQUE NOT NULL,
  user_id INT NOT NULL,
  rating TINYINT CHECK (rating BETWEEN 1 AND 5),
  comment TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (order_item_id) REFERENCES order_items(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Reports Table
CREATE TABLE reports (
  id INT PRIMARY KEY AUTO_INCREMENT,
  order_id INT NOT NULL,
  user_id INT NOT NULL,
  issue_type VARCHAR(100) NOT NULL,
  description TEXT NOT NULL,
  status ENUM('pending', 'resolved') DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (order_id) REFERENCES orders(id),
  FOREIGN KEY (user_id) REFERENCES users(id)
);
```

**Lưu ý nghiệp vụ:** - `order_items.price` lưu giá sách tại thời điểm
mua để lịch sử đơn hàng không thay đổi khi Admin cập nhật giá sách. -
Khi tạo đơn hàng, hệ thống cần kiểm tra tồn kho và cập nhật số lượng tồn
trong một transaction để tránh bán vượt số lượng hiện có. - Đánh giá gắn
với `order_item_id` để khách hàng có thể đánh giá từng đầu sách đã mua;
cần kiểm tra đơn hàng đã giao thành công trước khi cho đánh giá. - Nên
bổ sung bảng giỏ hàng riêng nếu muốn lưu giỏ hàng của khách qua nhiều
phiên đăng nhập. Nếu không, có thể lưu giỏ hàng tạm bằng session.

------------------------------------------------------------------------

## 4. Cấu trúc Thư mục Dự án (Directory Structure)

``` text
online-bookstore/
├── docker-compose.yml
├── Dockerfile
├── package.json
├── tailwind.config.js
├── ui-template/                 # Thư mục giao diện tham chiếu
├── src/
│   ├── app.js                   # Khởi tạo Express server & Socket.io
│   ├── config/                  # Kết nối Database (MySQL connection pool)
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── customerController.js
│   │   └── adminController.js
│   ├── middlewares/
│   │   ├── authMiddleware.js    # Xác thực và phân quyền Admin / Customer
│   │   └── errorHandler.js
│   ├── models/                  # Query dữ liệu SQL raw hoặc Knex/Sequelize
│   ├── public/                  # Tailwind output CSS, JS, ảnh bìa sách đã tải lên
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── customerRoutes.js
│   │   └── adminRoutes.js
│   └── views/
│       ├── layouts/             # Base Pug templates (main.pug, admin.pug)
│       ├── partials/            # Components (header.pug, footer.pug, sidebar.pug)
│       ├── customer/            # home, book-list, book-detail, cart, checkout, orders
│       └── admin/               # dashboard, book-mgmt, order-mgmt, category-mgmt, analytics
└── plan.md
```

------------------------------------------------------------------------

## 5. Lộ trình Triển khai (Milestones & Roadmap)

### Phase 1: Môi trường & Thiết lập Hạ tầng (Docker & Tech Stack)

-   [ ] Thiết lập `Dockerfile` và `docker-compose.yml` chạy Node.js App
    và MySQL 8.0.
-   [ ] Tích hợp Tailwind CSS build pipeline với Pug Template Engine.
-   [ ] Viết SQL migration scripts tạo các bảng dữ liệu ban đầu.

### Phase 2: Xác thực & Phân quyền (Auth & Access Control)

-   [ ] Xây dựng luồng Đăng ký / Đăng nhập / Đăng xuất bằng
    Cookie-Session hoặc JWT.
-   [ ] Cấu hình Auth Middleware bảo vệ các router `/admin/*` và
    `/customer/*`.

### Phase 3: Tính năng cho Khách hàng (Customer Experience)

-   [ ] Xây dựng trang chủ, danh sách sách và trang chi tiết sách.
-   [ ] Xây dựng tìm kiếm, lọc theo danh mục, tác giả, nhà xuất bản, giá
    và tình trạng tồn kho.
-   [ ] Xây dựng giỏ hàng, checkout, kiểm tra tồn kho, áp dụng voucher
    và giả lập thanh toán.
-   [ ] Xây dựng trang theo dõi đơn hàng real-time bằng Socket.io.
-   [ ] Xây dựng chức năng đánh giá sách và báo cáo sự cố.

### Phase 4: Tính năng Quản trị (Admin Operations & Dashboard)

-   [ ] Quản lý sách: thêm, sửa, cập nhật tồn kho và ngừng kinh doanh.
-   [ ] Quản lý danh mục, tác giả và nhà xuất bản.
-   [ ] Dashboard quản lý đơn hàng và cập nhật trạng thái real-time.
-   [ ] Quản lý voucher và khách hàng thân thiết.
-   [ ] Trang báo cáo thống kê doanh thu, số đơn và sách bán chạy theo
    ngày/tuần/tháng/quý.

### Phase 5: Tối ưu UI/UX & Đóng gói

-   [ ] Chuẩn hóa UI theo phong cách của thư mục `ui-template/`.
-   [ ] Bổ sung validation cho dữ liệu đầu vào và kiểm thử bảo mật cơ
    bản (SQL Injection, XSS, phân quyền).
-   [ ] Kiểm thử luồng mua hàng, tồn kho, voucher, thanh toán và cập
    nhật trạng thái đơn.
-   [ ] Hoàn thiện `README.md` với câu lệnh khởi chạy:
    `docker-compose up --build`.
