# TÀI LIỆU ÔN TẬP BẢO VỆ VẤN ĐÁP ĐẠT ĐIỂM A (100%)
## DỰ ÁN KIỂM THỬ: BOOKSTORE – NHÀ SÁCH ONLINE (WEB BÁN SÁCH)
### MÔN HỌC: KIỂM THỬ NÂNG CAO CÙNG AI (JAVA - SOF3033)

**Sinh viên:** Hoàng Tiến Dũng | **Mã SV:** TD01570 | **Trường:** FPT Polytechnic  

---

### CÂU 1: Em hãy giải thích mô hình Page Object Model (POM) là gì? Lợi ích của nó trong dự án Web Bán Sách của em?
- **Trả lời:**
  - **Khái niệm:** Page Object Model (POM) là một Design Pattern (khuôn mẫu thiết kế) chuẩn trong Automation Testing. Theo mô hình này, mỗi màn hình hoặc giao diện người dùng sẽ được mô hình hóa thành một Class Java riêng biệt (trong dự án của em là `StorefrontPage.java` cho trang chủ bán sách và `AdminPage.java` cho trang quản trị hệ thống).
  - Trong mỗi Page Class:
    - **Locators (Bộ định vị):** Khai báo các đối tượng phần tử giao diện (`By.cssSelector`, `By.id`, `By.xpath`) ở phạm vi `private`.
    - **Actions (Hành vi):** Các phương thức thực hiện hành động của người dùng như `login()`, `register()`, `fillBookForm()`, `searchBook()`.
  - **Lợi ích thực tế:**
    1. **Tách biệt giao diện và kịch bản test:** Khi giao diện thay đổi (ví dụ nút Đăng nhập đổi class hoặc đổi selector), em chỉ cần sửa đúng 1 vị trí trong Page Class, các file kịch bản test (`LoginSeleniumTest`, `BookCrudSeleniumTest`) hoàn toàn không bị ảnh hưởng.
    2. **Tái sử dụng mã nguồn cao:** Nhiều file test có thể dùng chung các hành vi trong `StorefrontPage` và `AdminPage`.
    3. **Code dễ đọc, dễ bảo trì:** Mã test trở nên trực quan, chỉ bao gồm các bước nghiệp vụ và câu lệnh khẳng định (Assertion).

---

### CÂU 2: Phân biệt giữa JUnit và TestNG? Tại sao dự án của em lại kết hợp cả 2 framework này?
- **Trả lời:**
  - **JUnit 5:** Được thiết kế tối ưu cho **Unit Testing & API Integration Testing**. JUnit 5 rất nhẹ, chạy nhanh và độc lập cho các tầng API Controller và kiểm thử thuật toán hộp trắng (`BookstoreApiTest`, `DiscountCalculationTest`).
  - **TestNG (Test Next Generation):** Cung cấp các tính năng mạnh mẽ chuyên biệt cho **Automation & E2E Testing**:
    - Hỗ trợ phân nhóm test linh hoạt (`groups = {"smoke", "regression"}`).
    - Quản lý bộ test thông qua file cấu hình XML (`testng.xml`).
    - Hỗ trợ thiết lập độ ưu tiên kịch bản (`priority = 1, 2, 3`).
    - Hỗ trợ Listener phong phú (`ITestListener`) giúp tích hợp báo cáo ExtentReports chuyên nghiệp và tự động chụp màn hình khi thất bại.
  - **Lý do kết hợp:** Dự án sử dụng **JUnit 5** để kiểm thử nhanh logic API và thuật toán White-box; và sử dụng **TestNG** để quản lý bộ kịch bản kiểm thử giao diện tự động Selenium, giúp dễ dàng chạy nhóm `smoke` trên CI/CD GitHub Actions.

---

### CÂU 3: Phân biệt Implicit Wait, Explicit Wait và Fluent Wait trong Selenium? Trong dự án em áp dụng loại nào?
- **Trả lời:**
  1. **Implicit Wait (Chờ ngầm định):** Thiết lập một khoảng thời gian chờ tối đa cho WebDriver khi tìm kiếm bất kỳ phần tử nào trên trang (`driver.manage().timeouts().implicitlyWait()`). Áp dụng toàn cục nhưng không thể chờ theo các điều kiện đặc thù (như chờ phần tử click được hoặc modal hoàn tất animation).
  2. **Explicit Wait (Chờ tường minh):** Chờ đợi một phần tử thỏa mãn một điều kiện cụ thể (Expected Condition) trong một khoảng thời gian tối đa:
     `wait.until(ExpectedConditions.visibilityOfElementLocated(locator));`
  3. **Fluent Wait:** Tương tự Explicit Wait nhưng cho phép cấu hình thêm tần suất thăm dò (polling frequency) và bỏ qua các ngoại lệ đặc thù (`ignoring(NoSuchElementException.class)`).
  - **Áp dụng trong bài:** Dự án xây dựng lớp `BasePage.java` áp dụng **Explicit Wait (`WebDriverWait`)** cho tất cả các thao tác `click`, `type`, `waitForVisibility`. Cách này giúp bài test chạy ổn định 100%, không bị lỗi phần tử chưa kịp xuất hiện, đồng thời loại bỏ hoàn toàn việc dùng `Thread.sleep()` gây lãng phí thời gian.

---

### CÂU 4: Em đã áp dụng Kỹ thuật Phân vùng tương đương (EP) và Phân tích giá trị biên (BVA) như thế nào trên Web Bán Sách?
- **Trả lời:**
  - **Phân vùng tương đương (Equivalence Partitioning):**
    - Tại chức năng Đăng ký:
      - Phân vùng hợp lệ: Mật khẩu có độ dài >= 6 ký tự, email chưa tồn tại.
      - Phân vùng không hợp lệ: Email đã có trong hệ thống (`khachhang@bookstore.vn`); để trống họ tên/email/mật khẩu.
    - Tại chức năng Đăng nhập:
      - Phân vùng hợp lệ: Tài khoản Admin -> cấp quyền admin; Tài khoản Khách hàng -> cấp quyền customer.
      - Phân vùng không hợp lệ: Nhập sai mật khẩu -> bị từ chối truy cập.
  - **Phân tích giá trị biên (Boundary Value Analysis):**
    - Tại trường Giá bán sách (`price`): Biên là giá trị 0 ₫.
      - Giá trị -1,000 ₫: Không hợp lệ (hệ thống chặn lưu).
      - Giá trị 0 ₫: Biên không hợp lệ.
      - Giá trị 1,000 ₫: Hợp lệ.
    - Tại trường Số lượng tồn kho (`stock`): Biên là 0 cuốn.
      - Giá trị -1: Không hợp lệ.
      - Giá trị 0: Hợp lệ (hết hàng).
      - Giá trị 1: Hợp lệ.

---

### CÂU 5: Trình bày khái niệm Statement Coverage và Branch Coverage trong bài kiểm thử Hộp Trắng của em?
- **Trả lời:**
  - Em đã thiết kế lớp `DiscountCalculationTest.java` để thực hiện:
  - **Statement Coverage (Độ phủ câu lệnh):** Đảm bảo mọi dòng lệnh có thể thực thi trong chương trình đều được chạy ít nhất 1 lần.
    - Công thức: `(Số câu lệnh đã chạy / Tổng số câu lệnh có thể thực thi) * 100%`.
    - Bài test `testStatementCoverage()` đưa vào các ca kiểm thử: tổng tiền <= 0, tổng tiền > 500k kèm tư cách thành viên, và chiết khấu lớn hơn tổng tiền -> Đạt **100% Statement Coverage**.
  - **Branch Coverage (Độ phủ nhánh / Quyết định):** Đảm bảo mọi nhánh rẽ (True/False) của từng cấu trúc điều khiển `if` đều được thực thi ít nhất một lần.
    - Trong thuật toán tính chiết khấu có 3 điều kiện `if`: Điều kiện A (tiền > 500k), Điều kiện B (là thành viên), Điều kiện C (chiết khấu > tổng tiền). Mỗi điều kiện có 2 nhánh True và False (tổng cộng 6 nhánh).
    - Em đã thiết kế 5 ca kiểm thử độc lập (`WB_BC_01` đến `WB_BC_05`) bao phủ toàn bộ tổ hợp True/False của các nhánh -> Đạt **100% Branch Coverage**.

---

### CÂU 6: Mục đích của việc chia nhóm `smoke` test trong TestNG là gì? Tại sao trên CI/CD lại chạy group smoke?
- **Trả lời:**
  - **Smoke Test (Kiểm thử khói):** Là tập hợp các ca kiểm thử quan trọng và cốt lõi nhất nhằm xác nhận các tính năng sinh mệnh của hệ thống vẫn hoạt động bình thường (Happy Paths) sau khi có bản build mới (ví dụ: Đăng ký thành công, Đăng nhập thành công, Thêm sách thành công).
  - **Lý do chạy trên CI/CD:**
    - Trong quy trình phát triển thực tế, việc chạy toàn bộ hàng trăm test case hồi quy (Regression) mỗi lần push code có thể mất nhiều thời gian, làm chậm tiến độ triển khai.
    - Chạy nhóm `smoke` chỉ mất khoảng 1-2 phút. Nếu Smoke Test fail thì pipeline báo lỗi ngay (Fail-Fast), giúp đội ngũ phát hiện lỗi nghiêm trọng lập tức mà không lãng phí tài nguyên máy chủ.

---

### CÂU 7: CI/CD Pipeline với GitHub Actions hoạt động như thế nào trong bài của em?
- **Trả lời:**
  - File workflow cấu hình tại `.github/workflows/test.yml`:
  1. **Triggers:** Tự động kích hoạt khi có sự kiện `push` hoặc tạo `pull_request` vào nhánh `main`/`master`, hoặc kích hoạt thủ công qua giao diện GitHub.
  2. **Environment:** Máy chủ ảo Ubuntu (`ubuntu-latest`) cài đặt song song Node.js v20 cho Web Bán Sách và JDK 17 cho Maven Testing.
  3. **Start Web App:** Chạy lệnh `npm install` và khởi động web server chạy ngầm bằng `nohup node server.js &`, sau đó dùng vòng lặp thăm dò `curl` cho đến khi cổng 3000 sẵn sàng.
  4. **Build & Test Unit:** Chạy lệnh `mvn test` với các lớp Unit Test & API Test.
  5. **Selenium Smoke Execution:** Chạy kịch bản TestNG với cờ `-Dgroups=smoke` và `-Dheadless=true`.
  6. **Artifacts Upload:** Tải toàn bộ báo cáo `ExtentReport.html`, báo cáo `surefire-reports`, và ảnh chụp màn hình khi có lỗi lên Artifacts để lưu trữ.

---

### CÂU 8: Em đã ứng dụng AI như thế nào trong suốt bài Assignment này?
- **Trả lời:**
  - Em đã ứng dụng AI theo đúng 5 giai đoạn đề bài yêu cầu:
    1. **Thiết kế Test Case & Test Plan:** Dùng kỹ thuật RAG cung cấp Business Rules của Web Bán Sách để AI gợi ý cấu trúc Test Plan và danh mục ca kiểm thử.
    2. **Viết Page Object & Test Script:** Dùng Cursor AI gợi ý cấu trúc POM và các selector By.
    3. **Debug lỗi:** Đưa Stack Trace ngoại lệ `UnhandledAlertException` cho AI phân tích nguyên nhân popup confirm trình duyệt và đưa ra giải pháp `driver.switchTo().alert().accept()`.
    4. **Viết GitHub Actions:** Nhờ AI sinh file YAML cấu hình đa môi trường (Node.js + Java + Chrome headless).
    5. **Tối ưu mã nguồn:** Yêu cầu AI review mã nguồn để bổ sung chụp màn hình tự động và loại bỏ `Thread.sleep()`.
  - **AI có thay thế Tester được không?** Không thể thay thế hoàn toàn. AI đóng vai trò là "Trợ lý đắc lực". Người kiểm thử vẫn phải am hiểu nghiệp vụ để kiểm tra tính chính xác của các ca kiểm thử, xử lý các lỗi tương tác DOM phức tạp và đảm bảo chất lượng phần mềm cuối cùng.
