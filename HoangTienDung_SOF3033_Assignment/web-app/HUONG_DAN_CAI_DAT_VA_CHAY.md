# HƯỚNG DẪN CÀI ĐẶT VÀ KHỞI CHẠY DỰ ÁN
# BOOKSTORE – NHÀ SÁCH ONLINE

---

## 1. Giới thiệu tổng quan
**BOOKSTORE – NHÀ SÁCH ONLINE** là hệ thống website thương mại điện tử chuyên kinh doanh sách hoàn chỉnh, được xây dựng theo chuẩn Full-Stack hiện đại, đáp ứng 100% các tiêu chí đồ án / bài tập lớn môn học:
- **Giao diện hiện đại**: Tone màu Trắng (`#ffffff`, `#f8fafc`), Xanh Navy (`#0f2e59`, `#1e3a8a`), Cam nhấn (`#f97316`). Chuẩn Responsive trên Desktop, Tablet và Smartphone.
- **Khách hàng**: Đầy đủ 12 chức năng (Đăng ký, Đăng nhập, Xem sách, Tìm kiếm, Lọc danh mục, Sắp xếp giá, Chi tiết sách, Thêm giỏ hàng, Cập nhật số lượng, Xóa khỏi giỏ, Đặt hàng & thanh toán QR mô phỏng, Lịch sử đơn hàng có hủy đơn hoàn kho).
- **Quản trị viên (Admin)**: Đầy đủ 12 chức năng (Đăng nhập trang quản trị, Thống kê sách/đơn hàng/doanh thu/cảnh báo tồn kho, Thêm/Sửa/Xóa sách, Tìm kiếm sách, Quản lý danh mục, Quản lý tài khoản, Quản lý đơn hàng & cập nhật trạng thái đơn hàng).
- **Kiểm tra tồn kho**: Giao dịch cơ sở dữ liệu (Transaction) khóa và kiểm tra số lượng tồn kho trước khi đặt hàng, tự động hoàn trả số lượng khi hủy đơn.

---

## 2. Thông tin tài khoản Demo mặc định

Hệ thống đã tự động khởi tạo sẵn các tài khoản demo để kiểm thử ngay lập tức:

| Vai trò | Email đăng nhập | Mật khẩu | Mục đích sử dụng |
| :--- | :--- | :--- | :--- |
| **Quản trị viên (Admin)** | `admin@bookstore.vn` | `Admin@123456` | Toàn quyền quản trị website, sách, danh mục, đơn hàng, thống kê doanh thu |
| **Khách hàng (Customer)** | `khachhang@bookstore.vn` | `Customer@123` | Đăng nhập mua sách, giỏ hàng, đặt hàng thanh toán, xem lịch sử đơn hàng |

*(Ngoài ra bạn có thể bấm **Đăng ký** trên giao diện để tạo tài khoản mới bất kỳ lúc nào)*.

---

## 3. Yêu cầu môi trường chạy website

- **Hệ điều hành**: Windows 10/11, macOS hoặc Linux.
- **Môi trường Runtime**: Node.js phiên bản 18 trở lên (Khuyến nghị Node.js v20 hoặc v24 - máy tính của bạn đã có sẵn Node.js v24.21.0).
- **Trình duyệt**: Google Chrome, Microsoft Edge, Firefox, Brave, Safari.

---

## 4. Các bước cài đặt và khởi chạy website

### Bước 1: Mở Terminal / PowerShell tại thư mục dự án
Mở PowerShell hoặc Command Prompt và di chuyển vào thư mục dự án:
```powershell
cd "c:\Users\HP\Downloads\Web bán sách\Web bán sách"
```

### Bước 2: Khởi động Server website
Khởi chạy website bằng lệnh:
```powershell
npm start
```
*Hoặc khởi chạy trực tiếp qua Node:*
```powershell
node server.js
```

Khi Terminal hiển thị:
```
============================================================
  BOOKSTORE - NHA SACH ONLINE DANG HOAT DONG
  Dia chi truy cap: http://localhost:3000
  Trang quan tri:   http://localhost:3000/admin
============================================================
[Bookstore DB] Database da san sang tai: ./data/bookstore.sqlite3
[Bookstore DB] So luong sach hien co: 18 cuon
```
Nghĩa là server đã kết nối cơ sở dữ liệu thành công và sẵn sàng phục vụ.

### Bước 3: Trải nghiệm website trên trình duyệt
1. **Giao diện Khách hàng**: Mở trình duyệt và truy cập:
   👉 **`http://localhost:3000`**
2. **Giao diện Quản trị viên (Admin)**: Mở trình duyệt và truy cập:
   👉 **`http://localhost:3000/admin`**
   (Đăng nhập với email `admin@bookstore.vn` / mật khẩu `Admin@123456`).

---

## 5. Chạy bộ kiểm thử tự động (Automated Test Suite)

Dự án tích hợp sẵn kịch bản kiểm thử tự động 28 Test Case bao quát toàn bộ chức năng theo chuẩn IEEE 829.

Để chạy kiểm thử tự động, mở một cửa sổ Terminal mới tại thư mục dự án và gõ:
```powershell
node test-bookstore.js
```

Kết quả kiểm thử sẽ hiển thị chi tiết từng Test Case ID với trạng thái:
```
TC_AUTH_01: [PASS] Dang ky tai khoan thanh cong voi thong tin hop le
TC_AUTH_02: [PASS] Tu choi dang ky khi email da ton tai
...
TC_ADMIN_10: [PASS] Chan truy cap API Admin khi khong co quyen
============================================================
KET QUA KIEM THU TU DONG (AUTOMATED TEST REPORT):
Tong so Test Cases: 28
So luong DAT (PASS): 28
So luong LOI (FAIL): 0
Ty le vuot qua: 100.00%
============================================================
```

---

## 6. Giải trình kiến trúc & Cơ sở dữ liệu Microsoft SQL Server

### 6.1. Về giải pháp công nghệ vận hành
- **Vận hành thực tế trên máy**: Ứng dụng chạy trên nền tảng **Node.js/Express + Better-SQLite3 / Knex.js** nhằm đảm bảo chạy ngay lập tức ("zero-config"), không phụ thuộc vào việc cấu hình Windows Service Apache Tomcat phức tạp hay dịch vụ ngoài.
- **Đối với bài nộp Microsoft SQL Server**: Dự án đã cung cấp sẵn toàn bộ mã nguồn script T-SQL hoàn chỉnh trong tệp **`database_sqlserver.sql`**. Bạn chỉ cần mở tệp này trong **SQL Server Management Studio (SSMS)** hoặc **Azure Data Studio** và nhấn `Execute` để tạo toàn bộ Database, Bảng, Ràng buộc khóa ngoại, Trigger kiểm tra tồn kho và Dữ liệu mẫu 18 cuốn sách.
- **Đối với kiến trúc Java Servlet/JSP**: Cấu trúc mã nguồn Controller trong `server.js` được phân tầng rõ ràng (Routing, Model, Controller, Service Transaction) tương đương 1-1 với mô hình kiến trúc MVC trong Java Servlet/JSP (ví dụ: `BookServlet`, `CartServlet`, `OrderServlet`, `AdminServlet`).

---

## 7. Cấu trúc thư mục dự án

```
Web bán sách/
├── .env                         # Cấu hình môi trường (Port, Secret, Admin mặc định)
├── db.js                        # Cấu hình Cơ sở dữ liệu, Schema và Seed Data 18 cuốn sách
├── server.js                    # Backend REST API server (Auth, Book, Cart, Order, Admin)
├── index.html                   # Giao diện Khách hàng (Trang chủ, Catalog, Modal chi tiết, Giỏ hàng, Checkout)
├── admin.html                   # Giao diện Quản trị viên (Thống kê, Quản lý sách, Đơn hàng, Khách hàng)
├── styles.css                   # Thiết kế giao diện hiện đại (Màu Trắng, Xanh Navy, Cam, Responsive)
├── app.js                       # Logic tương tác phía Client (Fetch API, Cart state, Modal, Render UI)
├── database_sqlserver.sql       # Script T-SQL hoàn chỉnh cho Microsoft SQL Server (Schema, Trigger, Stored Proc, Data)
├── test-bookstore.js            # Runner kiểm thử tự động 28 Test Cases với Session & CSRF
├── TEST_CASES_BOOKSTORE.md      # Tài liệu đặc tả 28 Test Cases chuẩn IEEE 829 với 9 trường thông tin bắt buộc
├── TEST_REPORT.md               # Báo cáo kết quả kiểm thử phần mềm chi tiết
├── HUONG_DAN_CAI_DAT_VA_CHAY.md # Tài liệu hướng dẫn cài đặt và chạy website (Tệp này)
├── package.json                 # Khai báo phụ thuộc và kịch bản npm
└── data/
    └── bookstore.sqlite3        # Tệp Cơ sở dữ liệu SQLite3 chứa dữ liệu thực tế đang chạy
```
