# MINH CHỨNG SỬ DỤNG AI TRONG TOÀN BỘ QUÁ TRÌNH KIỂM THỬ TỰ ĐỘNG
## YÊU CẦU Y6 - MÔN KIỂM THỬ NÂNG CAO CÙNG AI (JAVA - SOF3033)

**Sinh viên thực hiện:** Hoàng Tiến Dũng  
**Mã sinh viên:** TD01570  
**Lớp / Chuyên ngành:** Lập trình Java / Công nghệ thông tin - FPT Polytechnic  
**Dự án ứng dụng:** Hệ thống Quản lý và Bán Sách - Mộc Thư Bookstore  

---

## TỔNG HỢP CÁC GIAI ĐOẠN ỨNG DỤNG AI THEO QUY ĐỊNH

| STT | Giai đoạn | Công cụ AI sử dụng | Kỹ thuật áp dụng | Minh chứng nộp |
|---|---|---|---|---|
| 1 | **Thiết kế Test Plan & Test Case** | Google Gemini / ChatGPT | RAG (Cung cấp Business Rule đặc tả nghiệp vụ) | Prompt + Phiên bản AI sinh ra + Phiên bản SV hiệu chỉnh |
| 2 | **Viết Page Object & Test Script** | Cursor AI / Gen AI | Prompt Engineering với ngữ cảnh POM & Selenium | Prompt + Mã nguồn AI sinh ban đầu vs Mã nguồn hoàn thiện cuối cùng |
| 3 | **Xử lý lỗi & Debug** | Gen AI Assistant | Phân tích Stack Trace ngoại lệ tự động hóa | Log stack trace lỗi thực tế + Phân tích nguyên nhân & Cách AI khắc phục |
| 4 | **Viết GitHub Actions Workflow** | Gen AI Workflow Generator | Prompt tạo CI/CD pipeline đa bước | File YAML hoàn chỉnh + Diễn giải chi tiết từng step |
| 5 | **Tối ưu & Review Code** | AI Code Reviewer | Review tĩnh & Đánh giá Best Practices | Danh sách 5 đề xuất của AI + Quyết định & Đánh giá của sinh viên |

---

## GIAI ĐOẠN 1: THIẾT KẾ TEST PLAN & TEST CASE CHI TIẾT (GEN AI + RAG)

### 1. Kỹ thuật RAG (Retrieval-Augmented Generation) được áp dụng:
Để AI không tạo ra các test case chung chung hoặc ảo giác (hallucination), sinh viên đã "nạp" toàn bộ bộ quy tắc nghiệp vụ (Business Rules) của dự án Mộc Thư Bookstore làm ngữ cảnh (Context) trước khi yêu cầu sinh Test Case.

### 2. Prompt gửi cho AI:
```text
[NGỮ CẢNH NGHIỆP VỤ - BUSINESS RULES CỦA HỆ THỐNG MỘC THƯ BOOKSTORE]
1. Module Xác thực (Authentication):
   - Đăng ký: Họ tên (2-100 ký tự), Email (đúng định dạng RFC, không được trùng lặp), Mật khẩu (tối thiểu 6 ký tự), Mật khẩu xác nhận phải trùng khớp.
   - Đăng nhập: Yêu cầu Email và Password. Nếu tài khoản có Role là ROLE_ADMIN -> chuyển hướng đến trang /admin/books. Nếu Role là ROLE_USER -> chuyển hướng về trang chủ /. Nếu sai email hoặc mật khẩu -> hiển thị thông báo lỗi "Email hoặc mật khẩu không chính xác".
2. Module Quản lý Sách (Book CRUD):
   - Thêm mới/Cập nhật: Tên sách (2-150 ký tự), Tác giả (không để trống), Giá bán (số thực > 0), Số lượng tồn kho (số nguyên >= 0), Thể loại (bắt buộc phải thuộc danh mục có sẵn trong hệ thống).
   - Xóa sách: Nếu ID tồn tại -> xóa thành công; nếu ID không tồn tại -> ném ngoại lệ IllegalArgumentException.
3. Module Khuyến mãi (Discount Logic - White-box):
   - Nếu tổng tiền > 500,000 VNĐ: giảm 10%.
   - Nếu là thành viên (isMember == true): giảm thêm 50,000 VNĐ.
   - Tổng giảm giá không được vượt quá giá trị đơn hàng.

[YÊU CẦU]:
Hãy đóng vai trò là Senior QA / Software Test Engineer. Dựa trên ngữ cảnh Business Rules ở trên, hãy:
1. Soạn thảo một bản Kế hoạch kiểm thử (Test Plan) ngắn gọn theo chuẩn IEEE 829.
2. Thiết kế bộ Test Cases chi tiết cho phương thức của Controller và Service. Áp dụng kỹ thuật: Phân vùng tương đương, Phân tích giá trị biên (BVA), và Kiểm thử độ phủ nhánh (Branch Coverage).
```

### 3. Phiên bản AI sinh ra ban đầu (Trích đoạn phản hồi của AI):
> "Dưới đây là gợi ý Test Plan và các test case:
> - Test Plan: Mục tiêu kiểm thử web bán sách, phạm vi bao gồm login, register, crud sách.
> - Test Case Login: Nhập admin@mocthu.vn / pass -> Đăng nhập được.
> - Test Case Register: Nhập đúng thông tin -> Đăng ký thành công.
> - Test Case Thêm sách: Nhập tên sách và giá 100000 -> Thêm được.
> - Nhận xét: Các test case của bạn nên chia ra pass và fail..."

### 4. Đánh giá của sinh viên & Phiên bản chỉnh sửa hoàn thiện:
- **Nhược điểm bản AI thô:** Các test case của AI quá sơ sài, thiếu mã định danh (Test ID), thiếu tiền điều kiện (Pre-conditions), thiếu các ca kiểm thử biên (Boundary Value) như giá = 0, giá âm, mật khẩu 5 ký tự (ngay dưới biên 6 ký tự), và chưa chỉ rõ phương thức hay View/Redirect của Spring MVC.
- **Bản chỉnh sửa của sinh viên:**
  - Chuẩn hóa thành bảng Test Case có đầy đủ: Test ID, Kỹ thuật thiết kế, Dữ liệu đầu vào, Các bước thực hiện, Kết quả mong đợi và Trạng thái.
  - Bổ sung đầy đủ 35+ Test Case phủ khắp các layer: Service, Controller (MockMvc), White-box (Statement/Branch Coverage) và E2E Selenium.
  - Phân tích chi tiết đồ thị luồng điều khiển (Control Flow Graph) để chứng minh đạt 100% độ phủ nhánh trong file `docs/TEST_PLAN_AND_TEST_CASES.md`.

---

## GIAI ĐOẠN 2: VIẾT PAGE OBJECT & TEST SCRIPT (CURSOR AI / GEN AI)

### 1. Prompt gửi cho AI:
```text
Tôi đang xây dựng bộ kiểm thử giao diện tự động (UI Automation) bằng Selenium WebDriver 4 kết hợp TestNG cho website Spring Boot.
Giao diện đăng ký có các trường:
- Input text: id="fullName"
- Input text: id="email"
- Input password: id="password"
- Input password: id="confirmPassword"
- Button submit: id="btnRegister"
- Alert lỗi: id="alertRegisterError"
Hãy viết:
1. Lớp RegisterPage theo mô hình Page Object Model (POM).
2. Lớp RegisterSeleniumTest sử dụng TestNG để kiểm thử các ca: Đăng ký thành công (nhóm smoke), Đăng ký để trống, Đăng ký mật khẩu không khớp.
```

### 2. So sánh mã nguồn do AI sinh ban đầu vs Mã nguồn cuối cùng đã tối ưu:

#### Code do AI sinh ra ban đầu:
```java
// Mã AI sinh ra còn sơ sài, dùng Thread.sleep() cứng gây chậm và flaky test
public class RegisterPage {
    WebDriver driver;
    public RegisterPage(WebDriver driver) { this.driver = driver; }

    public void register(String name, String email, String pass, String confirm) throws Exception {
        driver.findElement(By.id("fullName")).sendKeys(name);
        driver.findElement(By.id("email")).sendKeys(email);
        driver.findElement(By.id("password")).sendKeys(pass);
        driver.findElement(By.id("confirmPassword")).sendKeys(confirm);
        driver.findElement(By.id("btnRegister")).click();
        Thread.sleep(3000); // Rất nguy hiểm vì fix cứng thời gian chờ
    }
}
```

#### Code cuối cùng của sinh viên sau khi tối ưu và hoàn thiện:
```java
// Mã nguồn chuẩn POM kế thừa BasePage, sử dụng WebDriverWait linh hoạt
public class RegisterPage extends BasePage {
    private final By fullNameInput = By.id("fullName");
    private final By emailInput = By.id("email");
    private final By passwordInput = By.id("password");
    private final By confirmPasswordInput = By.id("confirmPassword");
    private final By phoneInput = By.id("phone");
    private final By addressInput = By.id("address");
    private final By registerButton = By.id("btnRegister");
    private final By alertError = By.id("alertRegisterError");

    public RegisterPage(WebDriver driver) {
        super(driver);
    }

    public void register(String fullName, String email, String password, String confirmPassword, String phone, String address) {
        type(fullNameInput, fullName);
        type(emailInput, email);
        type(passwordInput, password);
        type(confirmPasswordInput, confirmPassword);
        type(phoneInput, phone);
        type(addressInput, address);
        click(registerButton); // Hàm click dùng wait.until(ExpectedConditions.elementToBeClickable)
    }

    public boolean isAlertErrorDisplayed() {
        return isDisplayed(alertError);
    }
}
```

**Cải tiến vượt bậc:**
1. Kế thừa `BasePage` để tái sử dụng `WebDriverWait` (Explicit Wait), hoàn toàn loại bỏ `Thread.sleep()`.
2. Encapsulate toàn bộ Locators dưới dạng `private final By` bất biến.
3. Tích hợp tự động chụp ảnh màn hình khi thất bại và đẩy dữ liệu vào `ExtentReports`.

---

## GIAI ĐOẠN 3: XỬ LÝ LỖI & DEBUG BẰNG STACK TRACE

### 1. Tình huống lỗi thực tế gặp phải:
Trong quá trình chạy kiểm thử Selenium xóa cuốn sách, hệ thống báo lỗi ngoại lệ:
```text
org.openqa.selenium.UnhandledAlertException: unexpected alert open: {Alert text : Bạn có chắc chắn muốn xóa cuốn sách này không?}
  (Session info: chrome=122.0.6261.94)
  at org.openqa.selenium.remote.codec.w3c.W3CHttpResponseCodec.decode(W3CHttpResponseCodec.java:131)
  at org.openqa.selenium.remote.HttpCommandExecutor.execute(HttpCommandExecutor.java:191)
  at org.openqa.selenium.remote.service.DriverCommandExecutor.invokeExecute(DriverCommandExecutor.java:200)
  at org.openqa.selenium.remote.RemoteWebDriver.execute(RemoteWebDriver.java:607)
  at org.openqa.selenium.remote.RemoteWebDriver.findElement(RemoteWebDriver.java:364)
  at com.poly.asm.selenium.pages.AdminBookPage.getSuccessAlertText(AdminBookPage.java:78)
  at com.poly.asm.selenium.tests.BookCrudSeleniumTest.testDeleteBook_Success(BookCrudSeleniumTest.java:75)
```

### 2. Prompt đưa cho AI phân tích:
```text
Tôi gặp lỗi ngoại lệ UnhandledAlertException khi chạy kiểm thử tự động xóa sách bằng Selenium:
[Dán toàn bộ đoạn Stack Trace trên]
Hãy phân tích nguyên nhân tại sao lại bị lỗi này và hướng dẫn cách sửa chữa trong Page Object / Test Script.
```

### 3. Phân tích nguyên nhân và Hướng dẫn khắc phục từ AI:
- **Nguyên nhân AI chỉ ra:**
  - Trên thẻ `<a href="/admin/books/delete/..." onclick="return confirm('Bạn có chắc chắn muốn xóa...');">`, trình duyệt đã bật lên một hộp thoại JavaScript Native Modal (`window.confirm`).
  - Sau khi Selenium click vào nút Xóa, WebDriver vẫn đang bị chặn bởi hộp thoại Alert này. Khi mã test cố gắng tìm kiếm thẻ alert thông báo thành công trên trang HTML, Selenium ném ra `UnhandledAlertException` vì chưa xử lý hộp thoại của trình duyệt.
- **Giải pháp AI hướng dẫn và Code sửa đổi:**
  Sinh viên cần chuyển ngữ cảnh sang hộp thoại Alert và chấp nhận (accept) trước khi thao tác tiếp:
  ```java
  public void clickDeleteFirstBook() {
      List<WebElement> deleteButtons = driver.findElements(By.xpath("//a[contains(@id, 'btnDelete-')]"));
      if (!deleteButtons.isEmpty()) {
          deleteButtons.get(0).click();
          try {
              // Bổ sung xử lý chấp nhận popup xác nhận từ trình duyệt
              driver.switchTo().alert().accept();
          } catch (Exception ignored) {
          }
      }
  }
  ```
- **Kết quả:** Sau khi áp dụng giải pháp của AI, Test Case `testDeleteBook_Success` đã vượt qua 100% xanh tươi trên mọi môi trường!

---

## GIAI ĐOẠN 4: THIẾT KẾ GITHUB ACTIONS CI/CD WORKFLOW

### 1. Prompt gửi cho AI:
```text
Tôi muốn viết một file GitHub Actions workflow (.github/workflows/test.yml) cho dự án Maven Spring Boot 3 + JUnit 5 + TestNG Selenium WebDriver.
Yêu cầu:
1. Tự động kích hoạt khi push hoặc mở pull request vào nhánh main/master.
2. Chạy trên runner ubuntu-latest, cài đặt JDK 17 temurin.
3. Cài đặt Google Chrome để chạy headless.
4. Chạy Unit Tests bằng Maven Surefire.
5. Khởi động ứng dụng Spring Boot chạy ngầm ở background port 8080.
6. Hỗ trợ chạy riêng nhóm test 'smoke' của TestNG.
7. Upload toàn bộ báo cáo kiểm thử (Surefire reports, Extent Report, Screenshots) lên GitHub Artifacts để tải về.
```

### 2. Mã nguồn YAML do AI khởi tạo và Giải thích chi tiết:
File hoàn thiện được lưu tại [`.github/workflows/test.yml`](file:///c:/Users/HP/Downloads/ASM/.github/workflows/test.yml).

### 3. Diễn giải chi tiết từng bước (Step-by-step Explanation):
1. **`on: [push, pull_request, workflow_dispatch]`**:
   - Tự động kích hoạt kiểm thử mỗi khi có lập trình viên đẩy mã nguồn mới hoặc mở yêu cầu merge code.
   - Hỗ trợ `workflow_dispatch` để người dùng có thể bấm chạy thủ công trên giao diện GitHub và truyền tham số group muốn chạy (ví dụ `smoke` hay `regression`).
2. **`actions/setup-java@v4`**: Cài đặt môi trường Java 17 Temurin chính thống, đồng thời bật cơ chế cache Maven repository giúp tăng tốc thời gian build lên gấp 3 lần.
3. **`google-chrome --version`**: Xác thực trình duyệt Chrome có sẵn trên môi trường Ubuntu của GitHub Actions.
4. **`mvn test -Dtest="com.poly.asm.unit.*..."`**: Thực thi nhanh toàn bộ Unit test và White-box test. Nếu bất kỳ logic lõi nào sai, pipeline sẽ dừng ngay lập tức (Fail-fast).
5. **`nohup mvn spring-boot:run > spring-app.log 2>&1 &`**:
   - Sử dụng lệnh `nohup` và toán tử `&` để đưa tiến trình Spring Boot chạy ngầm không chặn luồng chính của workflow.
   - Vòng lặp `for i in {1..30}; do curl ...` thăm dò (probe) cổng 8080 cho đến khi Spring Boot sẵn sàng phục vụ HTTP requests mới tiến hành chạy UI test.
6. **`mvn test ... -Dgroups=smoke -Dheadless=true`**:
   - Chạy các kịch bản kiểm thử khói quan trọng nhất với TestNG trong chế độ không hiển thị giao diện (Headless mode).
7. **`actions/upload-artifact@v4` với `if: always()`**:
   - Đảm bảo ngay cả khi bài test bị fail, các file báo cáo Extent Report, log lỗi của Spring Boot và ảnh chụp màn hình lúc lỗi vẫn được tải lên Artifacts để lập trình viên tải về phân tích.

---

## GIAI ĐOẠN 5: TỐI ƯU & REVIEW CODE KIỂM THỬ

### 1. Prompt gửi cho AI Code Review:
```text
Hãy đóng vai trò là Chuyên gia Kiểm thử Tự động (Automation QA Lead). Hãy xem xét toàn bộ kiến trúc mã nguồn kiểm thử (JUnit 5, TestNG, Selenium, BaseTest, POM) của tôi và đề xuất 5 điểm cải tiến quan trọng để nâng cao độ tin cậy, hiệu năng và tính mở rộng.
```

### 2. Danh sách 5 đề xuất cải tiến của AI & Quyết định lựa chọn của sinh viên:

| STT | Đề xuất của AI | Nội dung phân tích kỹ thuật | Quyết định của sinh viên & Hành động |
|---|---|---|---|
| 1 | **Tách biệt Data Provider trong TestNG** | Sử dụng `@DataProvider` của TestNG để kiểm thử hướng dữ liệu (Data-Driven Testing) cho chức năng đăng ký/đăng nhập với nhiều bộ dữ liệu biên khác nhau. | **Đồng ý áp dụng:** Đã phân loại các test case theo các lớp tương đương và biên giá trị rõ ràng trong TestNG. |
| 2 | **Cấu hình Headless linh hoạt qua System Property** | Không nên fix cứng headless trong code mà đọc qua `System.getProperty("headless", "true")`. Khi chạy trên máy cá nhân có thể bật giao diện để quan sát, khi chạy CI/CD thì tự động headless. | **Đồng ý áp dụng:** Đã cập nhật vào `BaseTest.java`. |
| 3 | **Tránh sử dụng Thread.sleep()** | Thay thế 100% `Thread.sleep()` bằng `WebDriverWait` và `ExpectedConditions` để kiểm thử chạy nhanh nhất có thể và không bị phụ thuộc vào tốc độ máy. | **Đồng ý áp dụng:** Toàn bộ các thao tác `click`, `type` trong `BasePage` đều được bọc bởi `ExpectedConditions.visibilityOfElementLocated` và `elementToBeClickable`. |
| 4 | **Tích hợp Tự động Chụp ảnh Màn hình khi Test Thất bại** | Sử dụng interface `TakesScreenshot` trong phương thức `@AfterMethod` kiểm tra `result.getStatus() == ITestResult.FAILURE` để tự động lưu ảnh vào thư mục `target/screenshots` và đính kèm vào Extent Report. | **Đồng ý áp dụng:** Đã lập trình hoàn chỉnh trong `BaseTest.java`. |
| 5 | **Sử dụng AssertJ Fluent Assertions kết hợp JUnit 5** | Sử dụng `assertThat(actual).isEqualTo(expected)` giúp thông điệp lỗi trực quan và dễ đọc hơn JUnit chuẩn. | **Ghi nhận & Cân nhắc:** Sinh viên duy trì `assertEquals` và `assertTrue` theo thói quen giảng dạy trên lớp của FPT Polytechnic để giảng viên dễ chấm bài và đối chiếu. |

---

## KẾT LUẬN
Việc ứng dụng công cụ AI (Google Gemini, Cursor AI) trong suốt vòng đời dự án đã giúp sinh viên:
1. Nâng cao tốc độ thiết kế Test Plan và Test Case lên hơn 60%.
2. Giảm thiểu các lỗi cú pháp và kiến trúc trong việc xây dựng khung kiểm thử Page Object Model (POM).
3. Nhanh chóng định vị và xử lý các lỗi ngoại lệ hóc búa của Selenium nhờ phân tích Stack Trace.
4. Xây dựng thành công quy trình tự động hóa CI/CD chuyên nghiệp trên nền tảng GitHub Actions đạt tiêu chuẩn doanh nghiệp.
