# BOOKSTORE – NHÀ SÁCH ONLINE
### HỆ THỐNG WEBSITE THƯƠNG MẠI ĐIỆN TỬ BÁN SÁCH TOÀN DIỆN

[![Status](https://img.shields.io/badge/Status-Ho%C3%A0n%20thi%E1%BB%87n%20100%25-success.svg)]()
[![Test Suite](https://img.shields.io/badge/Test%20Cases-28%2F28%20PASS-brightgreen.svg)]()
[![Platform](https://img.shields.io/badge/Platform-Node.js%20%7C%20Express%20%7C%20SQLite%20%7C%20SQL%20Server-blue.svg)]()
[![UI](https://img.shields.io/badge/UI-Navy%20%26%20Orange%20Modern%20Responsive-orange.svg)]()

---

## 📖 GIỚI THIỆU DỰ ÁN

**BOOKSTORE – NHÀ SÁCH ONLINE** là ứng dụng web thương mại điện tử hoàn chỉnh, được xây dựng bài bản theo chuẩn Full-Stack hiện đại phục vụ bài tập lớn, đồ án tốt nghiệp và báo cáo môn học.

### Đặc điểm nổi bật:
- 🎨 **Thiết kế giao diện hiện đại**: Tone màu Trắng chủ đạo, Xanh Navy thanh lịch (`#0f2e59`, `#1e3a8a`), màu Cam tạo điểm nhấn (`#f97316`).
- 📱 **Giao diện Responsive**: Tối ưu hiển thị hoàn hảo trên Máy tính để bàn (Desktop), Máy tính bảng (Tablet) và Điện thoại di động (Mobile).
- 🛒 **12 Chức năng Khách hàng**: Đầy đủ quy trình từ Đăng ký/Đăng nhập, Tìm kiếm, Lọc danh mục, Sắp xếp giá, Xem chi tiết kèm tồn kho, Giỏ hàng động, Đặt hàng mô phỏng mã QR (COD, Ngân hàng, MoMo), Xem lịch sử đơn hàng và Hủy đơn tự động hoàn kho.
- ⚙️ **12 Chức năng Quản trị (Admin)**: Dashboard thống kê thông minh (Doanh thu, Đơn hàng, Tồn kho), CRUD Quản lý Sách, Danh mục, Khách hàng, Quản lý Đơn hàng và Cập nhật trạng thái giao dịch theo thời gian thực.
- 🔒 **Toàn vẹn Dữ liệu & Tồn kho**: Kiểm tra tồn kho trước khi đặt hàng, giao dịch trừ kho và hoàn kho bằng Database Transaction.
- 🧪 **Kiểm thử chuẩn IEEE 829**: Bộ 28 Test Case bao quát đầy đủ dữ liệu hợp lệ, không hợp lệ, biên, tồn kho = 0, vượt tồn kho, sai mật khẩu, tìm kiếm rỗng với **tỷ lệ đạt 100% (28/28 PASS)**.

---

## 🚀 HƯỚNG DẪN KHỞI CHẠY NHANH

### 1. Khởi động Website
```powershell
# Di chuyển vào thư mục dự án
cd "c:\Users\HP\Downloads\Web bán sách\Web bán sách"

# Khởi chạy server
npm start
```

### 2. Truy cập ứng dụng
- **Giao diện Khách hàng**: [http://localhost:3000](http://localhost:3000)
- **Giao diện Quản trị viên**: [http://localhost:3000/admin](http://localhost:3000/admin)

### 3. Tài khoản Demo
- **Admin**: `admin@bookstore.vn` | Mật khẩu: `Admin@123456`
- **Khách hàng**: `khachhang@bookstore.vn` | Mật khẩu: `Customer@123`

---

## 🧪 CHẠY KIỂM THỬ TỰ ĐỘNG (TEST RUNNER)

```powershell
node test-bookstore.js
```
Kết quả kiểm thử tự động đạt: **28/28 Test Cases PASS (100%)**.

---

## 🗄️ CƠ SỞ DỮ LIỆU MICROSOFT SQL SERVER

Bên cạnh database SQLite tích hợp sẵn chạy ngay lập tức, dự án cung cấp đầy đủ script T-SQL cho Microsoft SQL Server:
- Tệp: [`database_sqlserver.sql`](./database_sqlserver.sql)
- Bao gồm: `CREATE DATABASE BookstoreDB`, các bảng `Users`, `Categories`, `Books`, `Cart`, `CartDetails`, `Orders`, `OrderDetails`, Trigger kiểm tra tồn kho `trg_CheckAndDeductStock`, Stored Procedure `sp_PlaceOrder` và dữ liệu mẫu 18 cuốn sách.

---

## 📂 DANH MỤC TÀI LIỆU QUAN TRỌNG

1. [Hướng dẫn cài đặt và khởi chạy chi tiết](./HUONG_DAN_CAI_DAT_VA_CHAY.md)
2. [Đặc tả 28 Test Cases chuẩn IEEE 829](./TEST_CASES_BOOKSTORE.md)
3. [Báo cáo kết quả kiểm thử phần mềm](./TEST_REPORT.md)
4. [Kịch bản Database Microsoft SQL Server](./database_sqlserver.sql)
