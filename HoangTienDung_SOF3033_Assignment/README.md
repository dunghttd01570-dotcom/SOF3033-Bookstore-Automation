# ASSIGNMENT MÔN KIỂM THỬ NÂNG CAO CÙNG AI (JAVA - SOF3033)
## DỰ ÁN: HỆ THỐNG QUẢN LÝ VÀ BÁN SÁCH MỘC THƯ (MOCTHU BOOKSTORE)

**Học viên thực hiện:** Hoàng Tiến Dũng  
**Mã số sinh viên:** TD01570  
**Chuyên ngành:** Phát triển Phần mềm / Công nghệ Thông tin - FPT Polytechnic  
**Điểm mục tiêu:** Hạng A (80% - 100%) - Hoàn thành xuất sắc toàn bộ Y1 -> Y6  

---

## 📁 CẤU TRÚC DỰ ÁN VÀ THƯ MỤC NỘP BÀI

```text
ASM/
├── .github/
│   └── workflows/
│       └── test.yml                 # Y5: GitHub Actions CI/CD Pipeline
├── docs/
│   ├── TEST_PLAN_AND_TEST_CASES.md  # Y2: Kế hoạch kiểm thử & 35+ Test Cases chi tiết
│   ├── MINH_CHUNG_SU_DUNG_AI.md     # Y6: Minh chứng ứng dụng AI đầy đủ 5 giai đoạn
│   ├── ON_TAP_BAO_VE_VAN_DAP.md     # Tài liệu câu hỏi & trả lời vấn đáp điểm 10
│   └── HUONG_DAN_CHAY_DU_AN.md      # Hướng dẫn chi tiết chạy ứng dụng & kiểm thử
├── src/
│   ├── main/
│   │   ├── java/com/poly/asm/       # Y1: Source code ứng dụng Spring Boot 3
│   │   │   ├── AsmApplication.java  # Main Application Runner
│   │   │   ├── config/              # Khởi tạo dữ liệu mẫu tự động (Data Seeder)
│   │   │   ├── controller/          # HomeController, AuthController, BookController, CartController
│   │   │   ├── dto/                 # LoginDto, RegisterDto, BookDto
│   │   │   ├── model/               # User, Book, Category, Role, CartItem
│   │   │   ├── repository/          # UserRepository, BookRepository, CategoryRepository
│   │   │   └── service/             # UserService, BookService, CartService, DiscountService
│   │   └── resources/
│   │       ├── application.properties # Cấu hình H2 Database, Thymeleaf, Server Port 8080
│   │       ├── static/              # CSS giao diện
│   │       └── templates/           # Thymeleaf HTML (index, login, register, admin/books...)
│   └── test/
│       └── java/com/poly/asm/       # Y3 & Y4: Toàn bộ kịch bản kiểm thử tự động
│           ├── controller/          # AuthControllerTest, BookControllerTest (MockMvc)
│           ├── unit/                # UserServiceTest, BookServiceTest (JUnit 5 + Mockito)
│           ├── whitebox/            # DiscountCalculationTest (100% Statement & Branch Coverage)
│           └── selenium/            # Y4: Selenium WebDriver + TestNG (Page Object Model)
│               ├── base/            # BaseTest (ExtentReports, Screenshot, ChromeOptions)
│               ├── pages/           # BasePage, LoginPage, RegisterPage, AdminBookPage, HomePage
│               └── tests/           # RegisterSeleniumTest, LoginSeleniumTest, BookCrudSeleniumTest
├── pom.xml                          # Maven build file cấu hình đầy đủ thư viện
├── testng.xml                       # Cấu hình Suite TestNG & phân nhóm kiểm thử
└── README.md                        # Hướng dẫn tổng quan
```

---

## 🚀 HƯỚNG DẪN KHỞI CHẠY ỨNG DỤNG VÀ THỰC THI KIỂM THỬ

### 1. Yêu cầu môi trường:
- **Java JDK 17** trở lên.
- **Apache Maven 3.8+** (hoặc mở trực tiếp bằng IntelliJ IDEA / Eclipse).
- **Trình duyệt Google Chrome** (để chạy Selenium UI Test).

### 2. Khởi chạy Ứng dụng Web (Y1):
Mở terminal tại thư mục gốc dự án và chạy lệnh:
```bash
mvn spring-boot:run
```
- Truy cập Cửa hàng: `http://localhost:8080`
- Truy cập Đăng nhập: `http://localhost:8080/login`
- Truy cập Quản trị: `http://localhost:8080/admin/books`
- Cơ sở dữ liệu H2 Console: `http://localhost:8080/h2-console` (JDBC URL: `jdbc:h2:mem:mocthudb`, user: `sa`, pass: để trống)

**Tài khoản đăng nhập có sẵn trong hệ thống:**
- **Tài khoản Quản trị (Admin):** `admin@mocthu.vn` | Mật khẩu: `Admin@123456`
- **Tài khoản Khách hàng (User):** `dunght@gmail.com` | Mật khẩu: `User@123456`

---

### 3. Thực thi kiểm thử Unit & Controller với JUnit 5 (Y3):
Chạy toàn bộ các ca kiểm thử nghiệp vụ, controller và kiểm thử hộp trắng:
```bash
mvn test -Dtest="com.poly.asm.unit.*,com.poly.asm.controller.*,com.poly.asm.whitebox.*"
```
Kết quả hiển thị: 100% Test Case PASSED, bao phủ đầy đủ Statement & Branch coverage!

---

### 4. Thực thi kiểm thử giao diện tự động với Selenium WebDriver (Y4):
*Lưu ý: Đảm bảo ứng dụng web đang chạy tại port 8080 (hoặc chạy trong cửa sổ terminal riêng).*

#### Chạy toàn bộ kịch bản kiểm thử giao diện:
```bash
mvn test -Dtest="RegisterSeleniumTest,LoginSeleniumTest,BookCrudSeleniumTest" -Dheadless=false
```
*(Nếu muốn chạy ngầm không bật cửa sổ trình duyệt, đặt `-Dheadless=true`).*

#### Chạy riêng nhóm kiểm thử khói (Smoke Test) theo yêu cầu Y5:
```bash
mvn test -Dtest="RegisterSeleniumTest,LoginSeleniumTest,BookCrudSeleniumTest" -Dgroups=smoke -Dheadless=true
```

#### Xem báo cáo kết quả kiểm thử Extent Report:
Sau khi test xong, mở file báo cáo giao diện đẹp mắt tại:
`target/extent-reports/ExtentReport.html` (Mở trực tiếp bằng bất kỳ trình duyệt nào).

---

## 🌐 HƯỚNG DẪN ĐƯA SOURCE CODE LÊN GITHUB & CHẠY GITHUB ACTIONS (Y5)

1. Khởi tạo Git repository trong thư mục dự án:
   ```bash
   git init
   git add .
   git commit -m "feat: complete SOF3033 assignment automated testing suite"
   ```
2. Tạo một Repository mới trên GitHub cá nhân (ví dụ: `SOF3033_Assignment_HoangTienDung`).
3. Liên kết và đẩy code lên:
   ```bash
   git remote add origin https://github.com/<tai-khoan-cua-ban>/SOF3033_Assignment_HoangTienDung.git
   git branch -M main
   git push -u origin main
   ```
4. Trên GitHub, vào mục **Actions** sẽ thấy Workflow `CI/CD Pipeline` tự động chạy qua tất cả các bước: Cài đặt JDK 17, Chạy JUnit, Khởi động server, Chạy Selenium Smoke Tests và Upload file Báo cáo lên mục **Artifacts**!

---

## 📦 ĐÓNG GÓI BÀI NỘP LMS THEO QUY ĐỊNH
Theo yêu cầu đề bài: `<Tên>_<Mã Môn>_Assignment.zip`
Tên file đóng gói chuẩn: **`HoangTienDung_SOF3033_Assignment.zip`**

Nội dung trong file zip bao gồm:
1. Toàn bộ mã nguồn dự án Spring Boot + JUnit + TestNG + Selenium.
2. Thư mục `docs/` chứa tài liệu Test Plan & Test Cases, Minh chứng sử dụng AI và Tài liệu ôn tập vấn đáp.
3. Cấu hình GitHub Actions `.github/workflows/test.yml`.
