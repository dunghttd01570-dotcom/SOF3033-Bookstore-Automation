# BÁO CÁO KẾ HOẠCH KIỂM THỬ (TEST PLAN) & BỘ TEST CASES CHI TIẾT
## DỰ ÁN KIỂM THỬ: BOOKSTORE – NHÀ SÁCH ONLINE (WEB BÁN SÁCH)
### MÔN HỌC: KIỂM THỬ NÂNG CAO CÙNG AI (JAVA - SOF3033)

**Học viên thực hiện:** Hoàng Tiến Dũng  
**Mã sinh viên:** TD01570  
**Lớp / Chuyên ngành:** Lập trình Java / Công nghệ thông tin - FPT Polytechnic  
**Tiêu chuẩn áp dụng:** IEEE 829 & ISTQB Standard Test Case Specification  
**Hệ thống mục tiêu:** Website Thương mại Điện tử Bán Sách - Mộc Thư Bookstore (`http://localhost:3000`)  

---

# PHẦN 1: KẾ HOẠCH KIỂM THỬ (TEST PLAN CHUẨN IEEE 829)

### 1. Giới thiệu tổng quan (Introduction)
Dự án **BOOKSTORE – NHÀ SÁCH ONLINE** là ứng dụng web thương mại điện tử chuyên nghiệp cung cấp đầy đủ các tính năng cho Khách hàng (Đăng ký, Đăng nhập, Tìm kiếm, Lọc danh mục, Giỏ hàng động, Đặt hàng thanh toán mô phỏng QR) và Quản trị viên Admin (Thống kê doanh thu, Quản lý CRUD Sách, Quản lý đơn hàng, Quản lý khách hàng).
Kế hoạch kiểm thử này thiết lập phạm vi, phương pháp luận và các kịch bản kiểm thử tự động (Automation Testing) nhằm đảm bảo toàn bộ hệ thống vận hành chính xác, bảo mật và đáp ứng đầy đủ yêu cầu của bài Assignment SOF3033.

### 2. Mục tiêu kiểm thử (Test Objectives)
- Đảm bảo toàn bộ các API/Controller then chốt (Xác thực tài khoản, Catalog sách, Thao tác Quản trị) được kiểm thử qua **JUnit 5**.
- Đạt **100% Statement Coverage** và **100% Branch Coverage** cho các giải thuật tính toán điều kiện phức tạp (White-box testing theo chuẩn Lab 6.1 FPT Poly).
- Tự động hóa kiểm thử giao diện đầu cuối (E2E Web UI Testing) bằng **Selenium WebDriver 4** kết hợp **TestNG** theo mô hình **Page Object Model (POM)** trên giao diện thật của Web Bán Sách (`http://localhost:3000`).
- Thiết lập quy trình kiểm thử liên tục (**CI/CD Pipeline**) với **GitHub Actions**, phân chia nhóm kiểm thử khói (`smoke`) và kiểm thử hồi quy (`regression`), tự động xuất bản báo cáo Extent Report lên Artifacts.

### 3. Phạm vi kiểm thử (Test Scope)
#### 3.1. Trong phạm vi kiểm thử (In-Scope)
- **Module Xác thực (Authentication):**
  - Đăng ký tài khoản (họ tên, email, mật khẩu >= 6 ký tự, số điện thoại, kiểm tra ràng buộc duy nhất email).
  - Đăng nhập (phân quyền vai trò `admin` và `customer`, cơ chế cấp Session Cookie `bookstore.sid`).
  - Xử lý thông báo lỗi khi nhập sai mật khẩu hoặc để trống trường bắt buộc.
- **Module Quản trị Sách (Admin Book CRUD):**
  - CREATE: Thêm sách mới vào kho qua modal `#admin-book-form` (ràng buộc tên, tác giả, giá bán > 0, số lượng tồn kho >= 0).
  - READ: Xem danh sách sách và tìm kiếm sách theo từ khóa trên trang quản trị.
  - UPDATE: Chỉnh sửa thông tin sách (giá bán, tên sách, số lượng tồn kho).
  - DELETE: Xóa sách khỏi kho và xử lý hộp thoại JavaScript confirm native của trình duyệt.
- **Module Kiểm thử Hộp Trắng (White-box Logic):**
  - Giải thuật tính toán chiết khấu và miễn phí vận chuyển theo hóa đơn và tư cách thành viên.
  - Phân loại thứ hạng khách hàng theo điểm tích lũy.

#### 3.2. Ngoài phạm vi kiểm thử (Out-of-Scope)
- Cổng thanh toán quốc tế trực tiếp với ngân hàng thực tế.
- Kiểm thử tải chịu đựng đồng thời trên 50,000 người dùng (Stress Testing).

---

# PHẦN 2: BẢNG MA TRẬN TRUY XUẤT NGUỒN GỐC (TRACEABILITY MATRIX)

| Requirement ID | Chức năng nghiệp vụ | Loại kiểm thử | Test Case ID | Test Script liên quan |
|---|---|---|---|---|
| REQ_AUTH_01 | Đăng ký tài khoản khách hàng | API & UI Test | TC_API_02, TC_API_03, TC_SEL_REG_01 -> 03 | `BookstoreApiTest.java`, `RegisterSeleniumTest.java` |
| REQ_AUTH_02 | Đăng nhập hệ thống (Admin/User) | API & UI Test | TC_API_04 -> 06, TC_SEL_LOG_01 -> 03 | `BookstoreApiTest.java`, `LoginSeleniumTest.java` |
| REQ_BOOK_01 | Tra cứu & Tìm kiếm sách | API & UI Test | TC_API_01, TC_API_07, TC_SEL_CRUD_02 | `BookstoreApiTest.java`, `BookCrudSeleniumTest.java` |
| REQ_CRUD_01 | Quản trị sách CRUD (Admin) | API & UI Test | TC_API_08, TC_SEL_CRUD_01 -> 04 | `BookstoreApiTest.java`, `BookCrudSeleniumTest.java` |
| REQ_WHITE_01| Bao phủ Câu lệnh & Nhánh | White-box Test | WB_ST_01, WB_BC_01 -> 05 | `DiscountCalculationTest.java` |

---

# PHẦN 3: BỘ TEST CASES CHI TIẾT

## 3.1. BỘ TEST CASES CHO MODULE XÁC THỰC (AUTHENTICATION)

### TC_AUTH_01: Đăng ký tài khoản hợp lệ
- **Kỹ thuật thiết kế:** Phân vùng tương đương (Lớp giá trị hợp lệ).
- **Tiền điều kiện:** Email đăng ký chưa tồn tại trong cơ sở dữ liệu `bookstore.sqlite3`.
- **Các bước thực hiện:**
  1. Mở modal Đăng ký trên trang chủ.
  2. Nhập Họ và tên: `Hoàng Tiến Dũng`.
  3. Nhập Email: `dunght_valid@bookstore.vn`.
  4. Nhập Mật khẩu: `Password@123` (độ dài >= 6 ký tự).
  5. Nhập Số điện thoại: `0987654321`.
  6. Nhấn nút "Tạo tài khoản ngay".
- **Kết quả mong đợi:** HTTP 201/200; tài khoản được lưu vào bảng `Users` với vai trò `customer`, tự động cấp phiên làm việc và hiển thị nút Đăng xuất trên thanh điều hướng.
- **Kết quả thực tế:** **PASS**.

### TC_AUTH_02: Đăng ký khi để trống dữ liệu bắt buộc
- **Kỹ thuật thiết kế:** Phân tích giá trị biên / Lớp không hợp lệ.
- **Các bước thực hiện:** Mở modal Đăng ký và bấm submit mà không điền thông tin.
- **Kết quả mong đợi:** Hệ thống chặn gửi dữ liệu, hiển thị cảnh báo lỗi yêu cầu điền đầy đủ thông tin bắt buộc.
- **Kết quả thực tế:** **PASS**.

### TC_AUTH_03: Đăng ký với email đã tồn tại trong hệ thống
- **Kỹ thuật thiết kế:** Phân vùng tương đương (Unique constraint).
- **Tiền điều kiện:** Email `khachhang@bookstore.vn` đã có trong hệ thống.
- **Các bước thực hiện:** Nhập email `khachhang@bookstore.vn` và bấm Đăng ký.
- **Kết quả mong đợi:** Hệ thống từ chối đăng ký, phản hồi mã lỗi HTTP 409 hoặc 400 kèm thông báo "Email này đã được sử dụng".
- **Kết quả thực tế:** **PASS**.

### TC_AUTH_04: Đăng nhập với tài khoản Admin chính xác
- **Kỹ thuật thiết kế:** Bảng quyết định (Quyền Quản trị viên).
- **Dữ liệu thử:** Email: `admin@bookstore.vn`, Mật khẩu: `Admin@123456`.
- **Kết quả mong đợi:** Đăng nhập thành công, nhận vai trò `admin`, được phép truy cập vào các chức năng quản trị hệ thống.
- **Kết quả thực tế:** **PASS**.

### TC_AUTH_05: Đăng nhập với tài khoản Khách hàng chính xác
- **Kỹ thuật thiết kế:** Bảng quyết định (Quyền Khách hàng).
- **Dữ liệu thử:** Email: `khachhang@bookstore.vn`, Mật khẩu: `Customer@123`.
- **Kết quả mong đợi:** Đăng nhập thành công, nhận vai trò `customer`, hiển thị thông tin tài khoản cá nhân.
- **Kết quả thực tế:** **PASS**.

### TC_AUTH_06: Đăng nhập sai mật khẩu
- **Kỹ thuật thiết kế:** Phân vùng tương đương.
- **Dữ liệu thử:** Email: `khachhang@bookstore.vn`, Mật khẩu: `SaiMatKhau123`.
- **Kết quả mong đợi:** Hệ thống từ chối đăng nhập, phản hồi HTTP 401 hoặc hiển thị thông báo "Email hoặc mật khẩu không chính xác".
- **Kết quả thực tế:** **PASS**.

---

## 3.2. BỘ TEST CASES CHO QUẢN TRỊ SÁCH (CRUD) TRÊN GIAO DIỆN

### TC_CRUD_01: Thêm mới sách thành công (CREATE)
- **Mục tiêu:** Kiểm tra chức năng thêm sách mới của Quản trị viên.
- **Các bước thực hiện:**
  1. Đăng nhập quyền Admin và mở tab "Quản lý sách".
  2. Bấm nút "Thêm sách mới".
  3. Điền Tên sách: "Sách Kiểm Thử Nâng Cao FPT", Tác giả: "Hoàng Tiến Dũng", Giá: "185000", Kho: "50", Danh mục: "Công nghệ thông tin".
  4. Nhấn nút "Thêm sách vào kho".
- **Kết quả mong đợi:** Sách mới được lưu vào CSDL, hiển thị thông báo Toast thành công và sách mới có mặt trên bảng quản lý sách.
- **Kết quả thực tế:** **PASS**.

### TC_CRUD_02: Tìm kiếm sách theo từ khóa (READ)
- **Các bước:** Nhập từ khóa "Lập trình" vào ô tìm kiếm Admin.
- **Kết quả mong đợi:** Danh sách sách tự động lọc và hiển thị các cuốn sách phù hợp.
- **Kết quả thực tế:** **PASS**.

### TC_CRUD_03: Chỉnh sửa thông tin sách (UPDATE)
- **Các bước:** Nhấn nút "Sửa" tại cuốn sách bất kỳ, đổi giá bán và tiêu đề, bấm "Lưu thay đổi".
- **Kết quả mong đợi:** Thông tin sách được cập nhật tức thì trên giao diện và trong cơ sở dữ liệu.
- **Kết quả thực tế:** **PASS**.

### TC_CRUD_04: Xóa sách khỏi kho (DELETE)
- **Các bước:** Bấm nút "Xóa" tại cuốn sách, chấp nhận popup Native Confirm của trình duyệt.
- **Kết quả mong đợi:** Cuốn sách được xóa khỏi hệ thống, xuất hiện thông báo toast "Đã xóa sách khỏi kho".
- **Kết quả thực tế:** **PASS**.

---

## 3.3. BỘ TEST CASES KIỂM THỬ HỘP TRẮNG (STATEMENT & BRANCH COVERAGE)

Hàm kiểm thử: `DiscountService.calculateDiscount(double totalAmount, boolean isMember)`

| Test ID | totalAmount | isMember | Nhánh được thực thi | Kết quả mong đợi | Mục tiêu độ phủ |
|---|---|---|---|---|---|
| WB_ST_01 | 0 | false | Total <= 0 (Early return) | 0.0 | Phủ câu lệnh trả về sớm |
| WB_BC_01 | 1,000,000 | true | A-True, B-True, C-False | 150,000 | Phủ cặp nhánh A-True + B-True |
| WB_BC_02 | 1,000,000 | false | A-True, B-False, C-False | 100,000 | Phủ cặp nhánh A-True + B-False |
| WB_BC_03 | 300,000 | true | A-False, B-True, C-False | 50,000 | Phủ cặp nhánh A-False + B-True |
| WB_BC_04 | 300,000 | false | A-False, B-False, C-False | 0.0 | Phủ cặp nhánh A-False + B-False |
| WB_BC_05 | 20,000 | true | A-False, B-True, C-True | 20,000 | Phủ nhánh C-True (Discount > Total) |

**Độ phủ thực tế:**
- **Statement Coverage: 100%** (Tất cả các dòng mã nguồn đều được duyệt qua).
- **Branch Coverage: 100%** (Tất cả các nhánh True và False của các điều kiện đều được thực thi).

---

## 3.4. BỘ TEST CASES TỰ ĐỘNG VỚI SELENIUM WEBDRIVER (E2E UI)

| Test ID | Nhóm (Group) | Tên ca kiểm thử | Thao tác trên giao diện Web Bán Sách | Khẳng định (Assertion) |
|---|---|---|---|---|
| TC_SEL_REG_01 | `smoke`, `regression` | Đăng ký thành công | Bấm Đăng ký -> Điền form `#auth-form` -> Submit | Nút Đăng xuất xuất hiện trên thanh điều hướng Header |
| TC_SEL_REG_02 | `regression` | Đăng ký rỗng | Bấm Đăng ký -> Submit ngay form rỗng | Hiển thị cảnh báo lỗi `#auth-error`, không cấp session |
| TC_SEL_REG_03 | `regression` | Đăng ký trùng email | Đăng ký với `khachhang@bookstore.vn` | Hiển thị thông báo email đã được sử dụng |
| TC_SEL_LOG_01 | `smoke`, `regression` | Đăng nhập Khách hàng | Bấm Đăng nhập -> Điền `khachhang@bookstore.vn` / `Customer@123` | Đăng nhập thành công, Header hiển thị thông tin người dùng |
| TC_SEL_LOG_02 | `smoke`, `regression` | Đăng nhập Admin | Bấm Đăng nhập -> Điền `admin@bookstore.vn` / `Admin@123456` | Đăng nhập thành công với quyền Quản trị viên |
| TC_SEL_LOG_03 | `regression` | Đăng nhập sai pass | Điền đúng email, sai mật khẩu | Cảnh báo sai thông tin xác thực, không đăng nhập được |
| TC_SEL_CRUD_01| `smoke`, `regression` | Thêm mới sách (CREATE)| Admin -> Tab Sách -> Thêm sách mới -> Điền form `#admin-book-form` | Tiêu đề sách mới xuất hiện trên bảng danh sách sách |
| TC_SEL_CRUD_02| `smoke`, `regression` | Tìm kiếm sách (READ) | Nhập từ khóa vào ô `#admin-search` | Bảng sách lọc hiển thị kết quả khớp từ khóa |
| TC_SEL_CRUD_03| `regression` | Sửa sách (UPDATE) | Bấm Sửa -> Đổi tiêu đề và giá -> Lưu | Tiêu đề và giá mới cập nhật thành công trên bảng |
| TC_SEL_CRUD_04| `regression` | Xóa sách (DELETE) | Bấm Xóa -> Chấp nhận popup confirm của trình duyệt | Sách bị gỡ khỏi bảng, xuất hiện thông báo toast |

---

## 3.5. BỘ TEST CASES CÁC CHỨC NĂNG MỞ RỘNG (WEB BÁN SÁCH)

| Test ID | Chức năng | Tên ca kiểm thử | Thao tác trên giao diện | Khẳng định (Assertion) |
|---|---|---|---|---|
| TC_CART_01 | Trang giỏ hàng | Mở trang giỏ hàng riêng biệt `/cart` | Thêm sách vào giỏ -> Bấm icon giỏ hàng hoặc nút "Xem giỏ hàng" | Chuyển đến `/cart`, hiển thị bảng chi tiết các sách đã chọn, đơn giá, số lượng, tạm tính, phí ship và tổng tiền |
| TC_CART_02 | Trang giỏ hàng | Tăng/giảm số lượng & Xóa sản phẩm | Bấm `+` hoặc `−` hoặc bấm nút `🗑️ Xóa` trên từng dòng sách | Số lượng và tổng tiền cập nhật tự động; khi xóa hết giỏ hiển thị "Giỏ hàng của bạn đang trống" |
| TC_CART_03 | Trang giỏ hàng | Áp dụng Voucher giảm giá | Nhập mã `BOOKSTORE10` hoặc `FREESHIP` -> Bấm "Áp dụng" | Chiết khấu 10% hoặc miễn phí vận chuyển được áp dụng, tổng tiền thanh toán giảm tương ứng |
| TC_CART_04 | Trang giỏ hàng | Đặt hàng trực tiếp từ trang giỏ hàng | Điền thông tin giao hàng -> Chọn phương thức COD / VietQR -> Bấm "Xác nhận đặt hàng" | Đơn hàng tạo thành công, hiển thị màn hình chúc mừng và Mã đơn hàng `#id` |
| TC_REV_01 | Đánh giá sách | Xem đánh giá từ độc giả | Bấm vào bất kỳ cuốn sách nào để mở xem chi tiết sách | Hiển thị điểm rating trung bình, số lượt đánh giá và danh sách nhận xét độc giả kèm nhãn "✓ Đã mua hàng" |
| TC_REV_02 | Đánh giá sách | Gửi đánh giá sách mới | Chọn số sao (1-5 sao) -> Điền họ tên và nhận xét -> Bấm "Gửi đánh giá sách" | Đánh giá xuất hiện ngay lập tức, điểm số và số lượt đánh giá sách được cập nhật tức thì |
| TC_PREV_01 | Đọc thử 2 trang | Đọc thử trang 1 | Mở chi tiết sách -> Bấm nút "📖 Đọc thử 2 trang" | Mở modal đọc thử, hiển thị nội dung chương mở đầu tinh hoa phù hợp với thể loại của cuốn sách |
| TC_PREV_02 | Đọc thử 2 trang | Lật sang trang 2 đọc thử & Mua ngay | Bấm "Trang sau →" -> Đọc nội dung trang 2 -> Bấm "Mua ngay →" | Hiển thị nội dung chương 1 và thông điệp khuyến khích mua sách giấy; bấm mua ngay chuyển hướng vào giỏ hàng |
| TC_ORD_01 | Hủy đơn hàng | Khách hàng hủy đơn pending/confirmed | Bấm "Đơn hàng của tôi" -> Tìm đơn `Chờ xác nhận` hoặc `Đã xác nhận` -> Bấm "✕ Hủy đơn hàng" | Hệ thống cập nhật trạng thái đơn thành "Đã hủy" (`cancelled`), toast thông báo thành công |
| TC_ORD_02 | Hủy đơn hàng | Tự động hoàn lại số lượng tồn kho | Kiểm tra số lượng tồn kho của sách trước và sau khi khách bấm hủy đơn | Tồn kho của các đầu sách trong đơn hàng được tự động cộng trả lại vào kho hàng |

