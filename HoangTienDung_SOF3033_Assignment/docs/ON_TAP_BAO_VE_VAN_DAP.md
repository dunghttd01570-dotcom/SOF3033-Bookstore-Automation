# TÀI LIỆU ÔN TẬP BẢO VỆ VẤN ĐÁP ĐẠT ĐIỂM A (100%)
## MÔN: KIỂM THỬ NÂNG CAO CÙNG AI (JAVA - SOF3033)

**Sinh viên:** Hoàng Tiến Dũng | **Mã SV:** TD01570 | **Trường:** FPT Polytechnic  

---

### CÂU 1: Em hãy giải thích mô hình Page Object Model (POM) là gì? Lợi ích của nó trong dự án của em?
- **Trả lời:**
  - **Khái niệm:** Page Object Model (POM) là một Design Pattern (khuôn mẫu thiết kế) phổ biến trong Automation Testing. Theo mô hình này, mỗi trang web (Webpage) trong ứng dụng sẽ tương ứng với một Class Java (ví dụ: `LoginPage.java`, `RegisterPage.java`, `AdminBookPage.java`).
  - Trong mỗi Page Class:
    - **Locators (Bộ định vị):** Khai báo các đối tượng phần tử giao diện (`By.id`, `By.cssSelector`, `By.xpath`) ở phạm vi `private`.
    - **Actions (Hành vi):** Các phương thức thực hiện hành động của người dùng như `login()`, `register()`, `fillBookForm()`, `search()`.
  - **Lợi ích thực tế:**
    1. **Tách biệt giao diện và kịch bản test:** Khi giao diện thay đổi (ví dụ nút Đăng nhập đổi ID), ta chỉ cần sửa đúng 1 vị trí trong Page Class, không phải sửa lại hàng chục Test Script.
    2. **Tái sử dụng mã nguồn cao:** Nhiều file test có thể dùng chung 1 Page Object.
    3. **Code dễ đọc, dễ bảo trì:** Mã test trở nên trực quan, chỉ bao gồm các bước nghiệp vụ và Assertion.

---

### CÂU 2: Phân biệt giữa JUnit và TestNG? Tại sao dự án của em lại kết hợp cả 2 framework này?
- **Trả lời:**
  - **JUnit 5:** Được thiết kế tối ưu cho **Unit Testing** và tích hợp chặt chẽ với hệ sinh thái Spring Boot (`@WebMvcTest`, `@SpringBootTest`, `MockMvc`). JUnit 5 rất nhẹ và chạy cực nhanh cho tầng Service và Controller.
  - **TestNG (Test Next Generation):** Cung cấp các tính năng mạnh mẽ chuyên biệt cho **Automation & E2E Testing**:
    - Hỗ trợ phân nhóm test (`groups = {"smoke", "regression"}`).
    - Quản lý bộ test thông qua file cấu hình XML (`testng.xml`).
    - Hỗ trợ chạy song song (Parallel execution) và quản lý độ ưu tiên kịch bản (`priority`).
    - Listener phong phú (`ITestListener`) giúp tích hợp báo cáo ExtentReports và tự động chụp màn hình khi fail.
  - **Lý do kết hợp:** Dự án sử dụng **JUnit 5** cho toàn bộ Unit Test & Controller MockMvc để kiểm tra logic nhanh chóng trong quá trình build; và sử dụng **TestNG** cho bộ kiểm thử giao diện tự động Selenium để dễ dàng phân nhóm chạy nhanh `smoke` trên CI/CD và xuất báo cáo trực quan.

---

### CÂU 3: Phân biệt Implicit Wait, Explicit Wait và Fluent Wait trong Selenium? Trong dự án em áp dụng loại nào?
- **Trả lời:**
  1. **Implicit Wait (Chờ ngầm định):** Thiết lập một khoảng thời gian chờ tối đa cho WebDriver khi tìm kiếm bất kỳ phần tử nào trên trang (`driver.manage().timeouts().implicitlyWait()`). Áp dụng toàn cục nhưng không thể chờ theo các điều kiện đặc thù (như chờ phần tử click được hoặc biến mất).
  2. **Explicit Wait (Chờ tường minh):** Chờ đợi một phần tử thỏa mãn một điều kiện cụ thể (Expected Condition) trong một khoảng thời gian tối đa:
     `wait.until(ExpectedConditions.elementToBeClickable(locator));`
  3. **Fluent Wait:** Tương tự Explicit Wait nhưng cho phép cấu hình thêm tần suất thăm dò (polling frequency) và bỏ qua các ngoại lệ đặc biệt (`ignoring(NoSuchElementException.class)`).
  - **Áp dụng trong bài:** Dự án xây dựng lớp `BasePage.java` áp dụng **Explicit Wait (`WebDriverWait`)** cho tất cả các thao tác `click`, `type`, `waitForVisibility`. Cách này giúp bài test chạy ổn định 100%, không bị lỗi phần tử chưa kịp xuất hiện, đồng thời loại bỏ hoàn toàn việc dùng `Thread.sleep()` gây lãng phí thời gian.

---

### CÂU 4: Em đã áp dụng Kỹ thuật Phân vùng tương đương (EP) và Phân tích giá trị biên (BVA) như thế nào?
- **Trả lời:**
  - **Phân vùng tương đương (Equivalence Partitioning):**
    - Tại chức năng Đăng ký:
      - Phân vùng hợp lệ: Mật khẩu có độ dài >= 6 ký tự.
      - Phân vùng không hợp lệ: Mật khẩu < 6 ký tự; mật khẩu để trống.
    - Tại chức năng Đăng nhập:
      - Phân vùng hợp lệ: Tài khoản admin hợp lệ -> chuyển hướng sang Admin Dashboard.
      - Phân vùng không hợp lệ: Sai mật khẩu hoặc email chưa đăng ký -> hiển thị thông báo lỗi.
  - **Phân tích giá trị biên (Boundary Value Analysis):**
    - Tại trường Giá bán sách (`price`): Biên là giá trị 0.0 VNĐ.
      - Giá trị biên dưới: -1000 VNĐ (Không hợp lệ -> ném ngoại lệ).
      - Giá trị tại biên: 0.0 VNĐ (Không hợp lệ -> ném ngoại lệ).
      - Giá trị ngay trên biên: 1,000 VNĐ (Hợp lệ -> lưu thành công).
    - Tại trường Số lượng tồn kho (`stock`): Biên là 0 cuốn.
      - Giá trị -1: Không hợp lệ.
      - Giá trị 0: Hợp lệ (hết hàng).
      - Giá trị 1: Hợp lệ.

---

### CÂU 5: Trình bày khái niệm Statement Coverage và Branch Coverage trong bài kiểm thử Hộp Trắng của em?
- **Trả lời:**
  - Em đã thiết kế lớp `DiscountService.java` và bộ test `DiscountCalculationTest.java` để thực hiện:
  - **Statement Coverage (Độ phủ câu lệnh):** Đảm bảo mọi dòng lệnh có thể thực thi trong chương trình đều được chạy ít nhất 1 lần.
    - Công thức: `(Số câu lệnh đã chạy / Tổng số câu lệnh có thể thực thi) * 100%`.
    - Bài test `testStatementCoverage()` đưa vào các ca kiểm thử: tổng tiền <= 0, tổng tiền > 500k kèm tư cách thành viên, và chiết khấu lớn hơn tổng tiền -> Đạt **100% Statement Coverage**.
  - **Branch Coverage (Độ phủ nhánh / Quyết định):** Đảm bảo mọi nhánh rẽ (True/False) của từng cấu trúc điều khiển `if` đều được thực thi ít nhất một lần.
    - Trong hàm tính chiết khấu có 3 điều kiện `if`: Điều kiện A (tiền > 500k), Điều kiện B (là thành viên), Điều kiện C (chiết khấu > tổng tiền). Mỗi điều kiện có 2 nhánh True và False (tổng cộng 6 nhánh).
    - Em đã thiết kế 5 ca kiểm thử độc lập (`WB_BC_01` đến `WB_BC_05`) bao phủ toàn bộ tổ hợp True/False của các nhánh -> Đạt **100% Branch Coverage**.

---

### CÂU 6: Mục đích của việc chia nhóm `smoke` test trong TestNG là gì? Tại sao trên CI/CD lại chạy group smoke?
- **Trả lời:**
  - **Smoke Test (Kiểm thử khói):** Là tập hợp các ca kiểm thử quan trọng và cốt lõi nhất nhằm xác nhận các tính năng sinh mệnh của ứng dụng vẫn hoạt động bình thường (Happy Paths) sau khi có bản build mới (ví dụ: Đăng ký thành công, Đăng nhập thành công, Thêm sách thành công).
  - **Lý do chạy trên CI/CD:**
    - Trong quy trình phát triển nhanh, việc chạy toàn bộ hàng trăm test case hồi quy (Regression) mỗi lần push code có thể mất từ 30 phút đến 1 tiếng, gây nghẽn hàng đợi CI/CD.
    - Chạy nhóm `smoke` chỉ mất khoảng 1-2 phút. Nếu Smoke Test fail thì pipeline báo lỗi ngay (Fail-Fast), giúp lập trình viên phát hiện lỗi lập tức mà không tốn tài nguyên chạy các test case phụ khác.

---

### CÂU 7: CI/CD Pipeline với GitHub Actions hoạt động như thế nào trong bài của em?
- **Trả lời:**
  - File workflow cấu hình tại `.github/workflows/test.yml`:
  1. **Triggers:** Tự động kích hoạt khi có sự kiện `push` hoặc tạo `pull_request` vào nhánh `main`/`master`, hoặc kích hoạt thủ công qua giao diện GitHub.
  2. **Environment:** Máy chủ ảo Ubuntu (`ubuntu-latest`) cài đặt sẵn JDK 17 và trình duyệt Google Chrome.
  3. **Build & Test Unit:** Chạy lệnh `mvn test` với các lớp Unit Test JUnit 5.
  4. **Start Application:** Chạy ứng dụng Spring Boot chạy ngầm bằng `nohup mvn spring-boot:run &` và thăm dò (polling) cổng 8080 cho đến khi ứng dụng online.
  5. **Selenium Smoke Execution:** Chạy kịch bản TestNG với cờ `-Dgroups=smoke` và `-Dheadless=true`.
  6. **Artifacts Upload:** Sử dụng action `actions/upload-artifact@v4` để đóng gói báo cáo `ExtentReport.html`, báo cáo `surefire-reports`, và ảnh chụp màn hình khi có lỗi để lưu trữ trong 14 ngày.

---

### CÂU 8: Em đã ứng dụng AI như thế nào? AI có thể thay thế hoàn toàn kỹ sư kiểm thử không?
- **Trả lời:**
  - Em đã ứng dụng AI theo đúng 5 giai đoạn đề bài yêu cầu:
    1. **Thiết kế Test Case & Test Plan:** Dùng kỹ thuật RAG cung cấp Business Rules của hệ thống Mộc Thư Bookstore để AI sinh cấu trúc Test Plan và danh mục ca kiểm thử gợi ý.
    2. **Viết Page Object & Test Script:** Dùng Cursor AI gợi ý cấu trúc POM và các locator By.
    3. **Debug lỗi:** Đưa Stack Trace ngoại lệ `UnhandledAlertException` cho AI phân tích nguyên nhân popup trình duyệt và đưa ra giải pháp `driver.switchTo().alert().accept()`.
    4. **Viết GitHub Actions:** Nhờ AI sinh file YAML cấu hình đa tầng với Chrome headless và background runner.
    5. **Tối ưu mã nguồn:** Yêu cầu AI review mã nguồn để bổ sung chụp màn hình tự động và loại bỏ `Thread.sleep()`.
  - **AI có thay thế Tester được không?**
    - **Không thể thay thế hoàn toàn.** AI chỉ đóng vai trò là một "Trợ lý đắc lực (Co-pilot)". AI thường xuyên sinh ra các test case chung chung hoặc ảo giác (thiếu biên, thiếu logic phân quyền thực tế, code dùng sleep cứng). Người kỹ sư kiểm thử vẫn phải là người nắm rõ nghiệp vụ, thẩm định chất lượng ca kiểm thử, hiệu chỉnh mã nguồn và ra quyết định nghiệm thu cuối cùng.

---

### CÂU 9: Headless Mode trong Selenium là gì? Tại sao lại bắt buộc khi chạy trên GitHub Actions?
- **Trả lời:**
  - **Khái niệm:** Headless Mode là chế độ khởi chạy trình duyệt ngầm mà không cần hiển thị giao diện đồ họa (GUI) ra màn hình.
  - **Lý do bắt buộc trên CI/CD:** Các máy chủ ảo của GitHub Actions (như Ubuntu Server) là hệ điều hành môi trường dòng lệnh (CLI), hoàn toàn không có máy chủ hiển thị đồ họa (X11 Display Server). Nếu không bật `--headless=new`, Selenium sẽ ném ngoại lệ `SessionNotCreatedException: Chrome failed to start: no display specified`. Ngoài ra, chế độ Headless còn giúp tiết kiệm đáng kể CPU và RAM, giúp bài test chạy nhanh hơn từ 20-30%.
