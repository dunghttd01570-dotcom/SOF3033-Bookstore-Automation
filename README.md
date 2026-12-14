# ASSIGNMENT MÔN KIỂM THỬ NÂNG CAO CÙNG AI (JAVA - SOF3033)
## DỰ ÁN KIỂM THỬ: BOOKSTORE – NHÀ SÁCH ONLINE (WEB BÁN SÁCH)

**Học viên thực hiện:** Hoàng Tiến Dũng  
**Mã sinh viên:** TD01570  
**Chuyên ngành:** Lập trình Java / Công nghệ Thông tin - FPT Polytechnic  
**Mục tiêu đánh giá:** Hạng A (80% - 100%) - Hoàn thành xuất sắc toàn bộ Y1 -> Y6  

---

## 📁 CẤU TRÚC DỰ ÁN VÀ THƯ MỤC NỘP BÀI

```text
ASM/
├── web-app/                         # Y1: Source code Web Bán Sách (Node.js/Express, SQLite3, HTML/CSS/JS)
│   ├── server.js                    # Web Backend REST API server (Cổng 3000)
│   ├── db.js                        # Cấu hình Cơ sở dữ liệu và dữ liệu mẫu 18 cuốn sách
│   ├── index.html                   # Giao diện Cửa hàng (Catalog, Modal Đăng ký/Đăng nhập, Giỏ hàng)
│   ├── admin.html                   # Giao diện Quản trị viên (Thống kê, CRUD Quản lý Sách, Đơn hàng)
│   ├── app.js                       # Logic tương tác phía Client
│   ├── styles.css                   # Thiết kế giao diện hiện đại (Trắng, Xanh Navy, Cam)
│   ├── package.json                 # Khai báo phụ thuộc npm của web
│   └── data/
│       └── bookstore.sqlite3        # Cơ sở dữ liệu SQLite3 chứa dữ liệu sách thực tế
├── .github/
│   └── workflows/
│       └── test.yml                 # Y5: GitHub Actions CI/CD Pipeline (Node.js + Java + Chrome)
├── docs/
│   ├── TEST_PLAN_AND_TEST_CASES.md  # Y2: Kế hoạch kiểm thử & 30+ Test Cases chi tiết IEEE 829
│   ├── MINH_CHUNG_SU_DUNG_AI.md     # Y6: Minh chứng ứng dụng AI đầy đủ 5 giai đoạn
│   └── ON_TAP_BAO_VE_VAN_DAP.md     # Bộ câu hỏi và trả lời phỏng vấn bảo vệ vấn đáp đạt điểm A
├── src/
│   └── test/java/com/poly/asm/      # Y3 & Y4: Bộ mã nguồn kiểm thử tự động (Java 17)
│       ├── api/                     # BookstoreApiTest.java (JUnit 5 API/Controller Testing)
│       ├── whitebox/                # DiscountCalculationTest.java (100% Statement & Branch Coverage)
│       └── selenium/                # Y4: Selenium WebDriver 4 + TestNG (Page Object Model)
│           ├── base/                # BaseTest.java (ExtentReports, Screenshot khi fail, ChromeOptions)
│           ├── pages/               # BasePage.java, StorefrontPage.java, AdminPage.java
│           └── tests/               # RegisterSeleniumTest, LoginSeleniumTest, BookCrudSeleniumTest
├── pom.xml                          # Maven build file cấu hình JUnit 5, TestNG, Selenium, ExtentReports
├── testng.xml                       # Cấu hình Suite TestNG & phân nhóm kiểm thử (smoke/regression)
└── README.md                        # Tài liệu hướng dẫn tổng quan này
```

---

## 🚀 HƯỚNG DẪN KHỞI CHẠY DỰ ÁN VÀ THỰC THI KIỂM THỬ

### BƯỚC 1: KHỞI CHẠY ỨNG DỤNG WEB BÁN SÁCH (Y1)

Mở một cửa sổ Terminal/PowerShell tại thư mục `web-app`:
```powershell
cd "c:\Users\HP\Downloads\ASM\web-app"
npm start
```
*(Hoặc có thể chạy trực tiếp bằng cách click đúp vào file `CHAY_WEBSITE.bat` trong thư mục `web-app`).*

Khi màn hình hiển thị:
```text
============================================================
  BOOKSTORE - NHA SACH ONLINE DANG HOAT DONG
  Dia chi truy cap: http://localhost:3000
  Trang quan tri:   http://localhost:3000/admin
============================================================
[Bookstore DB] Database da san sang tai: ./data/bookstore.sqlite3
[Bookstore DB] So luong sach hien co: 18 cuon
```
- **Trang Cửa hàng (Khách hàng):** [http://localhost:3000](http://localhost:3000)
- **Trang Quản trị (Admin):** [http://localhost:3000/admin](http://localhost:3000/admin)

**Tài khoản đăng nhập có sẵn trong hệ thống:**
- **Quản trị viên (Admin):** `admin@bookstore.vn` | Mật khẩu: `Admin@123456`
- **Khách hàng (Customer):** `khachhang@bookstore.vn` | Mật khẩu: `Customer@123`

---

### BƯỚC 2: CHẠY BỘ KIỂM THỬ JUNIT 5 & WHITE-BOX (Y3)

Mở một cửa sổ Terminal khác tại thư mục gốc `ASM` và gõ:
```powershell
cd "c:\Users\HP\Downloads\ASM"
mvn test -Dtest="BookstoreApiTest,DiscountCalculationTest"
```
- Kiểm thử các API/Controller: `/api/bootstrap`, `/api/auth/register`, `/api/auth/login`, `/api/books`, `/api/admin/books`.
- Kiểm thử Hộp trắng: Đạt **100% Statement Coverage** và **100% Branch Coverage** cho logic tính toán chiết khấu và xếp hạng khách hàng.

---

### BƯỚC 3: CHẠY KIỂM THỬ GIAO DIỆN TỰ ĐỘNG SELENIUM & TESTNG (Y4)

*Đảm bảo website đang chạy tại cổng 3000.*

#### 1. Chạy hiển thị giao diện trình duyệt trực quan:
```powershell
mvn test -Dtest="RegisterSeleniumTest,LoginSeleniumTest,BookCrudSeleniumTest" -Dheadless=false
```
Trình duyệt Chrome sẽ tự động bật lên, thực hiện:
- Đăng ký tài khoản mới qua modal trên trang chủ.
- Đăng nhập quyền Khách hàng và Quản trị viên.
- Thao tác CRUD sách trên trang quản trị Admin: Thêm sách mới -> Tìm kiếm sách -> Sửa sách -> Xóa sách.

#### 2. Chạy nhóm kiểm thử khói (Smoke Test) theo yêu cầu Y5:
```powershell
mvn test -Dtest="RegisterSeleniumTest,LoginSeleniumTest,BookCrudSeleniumTest" -Dgroups=smoke -Dheadless=true
```

#### 3. Xem báo cáo kết quả kiểm thử Extent Report:
Sau khi test xong, mở file báo cáo giao diện HTML đẹp mắt tại:
👉 `target/extent-reports/ExtentReport.html`

---

## 🌐 HƯỚNG DẪN ĐƯA CODE LÊN GITHUB & CHẠY GITHUB ACTIONS (Y5)

1. Khởi tạo Git repository và commit mã nguồn:
   ```powershell
   git init
   git add .
   git commit -m "feat: complete SOF3033 automation test suite for Web Ban Sach"
   ```
2. Liên kết đến GitHub cá nhân và đẩy code lên:
   ```powershell
   git remote add origin https://github.com/<tai-khoan-cua-ban>/SOF3033_Assignment_HoangTienDung.git
   git branch -M main
   git push -u origin main
   ```
3. Trên GitHub, vào tab **Actions**, bạn sẽ thấy quy trình `CI/CD Pipeline - Automation Testing with JUnit, TestNG & Selenium (Web Bán Sách)` tự động cài đặt Node.js & Java 17, khởi động server ngầm cổng 3000, chạy test và tải báo cáo Extent Report lên mục **Artifacts**!

---

## 📦 FILE ĐÓNG GÓI BÀI NỘP LMS THEO QUY ĐỊNH
Tên file đóng gói chuẩn: **`HoangTienDung_SOF3033_Assignment.zip`**
File nén đã bao gồm: Toàn bộ mã nguồn Web Bán Sách (`web-app`), bộ test script (`src/test`), tài liệu `docs/`, file cấu hình CI/CD `.github/`, `pom.xml`, `testng.xml`.
