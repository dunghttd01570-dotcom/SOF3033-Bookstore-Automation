# ONLINE BOOKSTORE MVP (Python Flask + MySQL 8)

Website bán sách trực tuyến **ONLINE BOOKSTORE MVP** xây dựng theo **ERD v8.0** (đúng **17 bảng**, **22 quan hệ khóa ngoại** `ON DELETE CASCADE / RESTRICT / SET NULL`, `ENUM`, `CHECK` và `GENERATED ALWAYS AS ... STORED`).

## 1. Công nghệ sử dụng
- **Backend:** Python 3.10+, Flask 3, SQLAlchemy, PyMySQL, Flask-Migrate (Alembic)
- **Database:** MySQL 8 (`online_bookstore`) — **không dùng SQLite**
- **Frontend:** HTML5, CSS3, JavaScript, Bootstrap 5, Bootstrap Icons

## 2. Cấu trúc dự án
```text
online-bookstore-flask/
├── app.py                  # Application factory, CSRF, session & context processors
├── run.py                  # Entry point chạy development server
├── config.py               # Cấu hình đọc từ biến môi trường (.env)
├── extensions.py           # Khởi tạo db (SQLAlchemy) và migrate (Flask-Migrate)
├── utils.py                # Auth decorators, CSRF, voucher, shipping & slug helpers
├── database.sql            # Script SQL tạo DB online_bookstore (17 bảng, 22 FK)
├── seed.py                 # Tạo dữ liệu mẫu (admin, customer, sách, voucher, đơn hàng)
├── requirements.txt
├── .env.example
├── models/                 # 17 SQLAlchemy models chia theo 5 module
├── routes/                 # Blueprints: auth, shop, admin
├── migrations/             # Flask-Migrate & migration 0001_initial_erd_v8.py
├── templates/              # Giao diện Bootstrap 5 cho khách hàng & trang quản trị
├── static/                 # css/style.css, js/main.js, images/book-placeholder.svg
└── tests/                  # Pytest kiểm thử schema & luồng nghiệp vụ
```

## 3. Hướng dẫn cài đặt và chạy bằng Python

### Bước 1: Tạo môi trường ảo & cài thư viện
```bash
cd online-bookstore-flask
python -m venv venv
# Windows:
venv\Scripts\activate
# macOS / Linux:
source venv/bin/activate

pip install -r requirements.txt
```

### Bước 2: Cấu hình biến môi trường (`.env`)
Sao chép `.env.example` thành `.env` và điền mật khẩu MySQL 8 của bạn:
```bash
copy .env.example .env
```

### Bước 3: Tạo Database MySQL 8 & chạy Migration
1. Tạo database trống trên MySQL 8:
```sql
CREATE DATABASE online_bookstore CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```
2. Chạy migration bằng Flask-Migrate:
```bash
flask --app app db upgrade
```
*(Hoặc import trực tiếp file `database.sql` vào MySQL Workbench / CLI: `mysql -u root -p < database.sql`.)*

### Bước 4: Nạp dữ liệu mẫu (`seed.py`)
```bash
python seed.py
```
Tài khoản mặc định:
- **Admin:** Cấu hình qua `ADMIN_EMAIL` / `ADMIN_PASSWORD` trong `.env` (mặc định `admin@bookstore.vn` / `Admin@123456`)
- **Khách hàng mẫu:** `customer@bookstore.vn` / `Customer@123`
- **Voucher mẫu:** `BOOK10` (giảm 10%, đơn từ 100.000₫), `GIAM30K` (giảm 30.000₫, đơn từ 200.000₫)

### Bước 5: Khởi chạy website
```bash
python run.py
```
Truy cập trình duyệt tại:
- Trang chủ khách hàng: `http://127.0.0.1:5000`
- Trang quản trị Admin: `http://127.0.0.1:5000/admin`

### Bước 6: Chạy kiểm thử tự động (`pytest`)
```bash
pytest -v
```
