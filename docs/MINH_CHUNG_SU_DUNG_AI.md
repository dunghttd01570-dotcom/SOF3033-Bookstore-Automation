# MINH CHỨNG SỬ DỤNG AI TRONG TOÀN BỘ QUÁ TRÌNH KIỂM THỬ TỰ ĐỘNG
## DỰ ÁN KIỂM THỬ: BOOKSTORE – NHÀ SÁCH ONLINE (WEB BÁN SÁCH)
### MÔN HỌC: KIỂM THỬ NÂNG CAO CÙNG AI (JAVA - SOF3033)

**Sinh viên thực hiện:** Hoàng Tiến Dũng  
**Mã sinh viên:** TD01570  
**Lớp / Chuyên ngành:** Lập trình Java / Công nghệ thông tin - FPT Polytechnic  
**Hệ thống áp dụng:** Web Bán Sách (Node.js/Express, SQLite3, HTML5/CSS3, REST API)  

---

## TỔNG HỢP 5 GIAI ĐOẠN ỨNG DỤNG AI THEO ĐÚNG ĐỀ BÀI

| STT | Giai đoạn | Công cụ AI | Kỹ thuật áp dụng | Minh chứng nộp |
|---|---|---|---|---|
| 1 | **Thiết kế Test Plan & Test Case** | Google Gemini / ChatGPT | RAG (Cung cấp Business Rules của Web Bán Sách) | Prompt + Bản AI sinh ban đầu + Bản SV chỉnh sửa |
| 2 | **Viết Page Object & Test Script** | Cursor AI / Gen AI | Prompt Engineering ngữ cảnh Page Object Model | Prompt + Code AI thô vs Code cuối cùng có Explicit Wait |
| 3 | **Xử lý lỗi & Debug** | AI Assistant | Phân tích Stack Trace ngoại lệ tự động hóa | Log stack trace thực tế + Phân tích và Giải pháp của AI |
| 4 | **Viết GitHub Actions Workflow** | Gen AI Workflow Generator | Prompt tạo CI/CD pipeline đa môi trường | File YAML hoàn chỉnh + Diễn giải chi tiết từng step |
| 5 | **Tối ưu & Review Code** | AI Code Reviewer | Review tĩnh & Đánh giá Best Practices | Danh sách 5 đề xuất của AI + Quyết định của sinh viên |

---

## GIAI ĐOẠN 1: THIẾT KẾ TEST PLAN & TEST CASE CHI TIẾT (GEN AI + RAG)

### 1. Kỹ thuật RAG (Retrieval-Augmented Generation) được áp dụng:
Sinh viên nạp toàn bộ bộ quy tắc nghiệp vụ (Business Rules) của hệ thống **BOOKSTORE – NHÀ SÁCH ONLINE** từ tài liệu đặc tả của môn học trước đó làm ngữ cảnh (Context) trước khi yêu cầu AI sinh Test Case.

### 2. Prompt gửi cho AI:
```text
[NGỮ CẢNH NGHIỆP VỤ - BUSINESS RULES CỦA WEB BÁN SÁCH BOOKSTORE]:
1. Phân hệ Xác thực:
   - Đăng ký: Họ tên (bắt buộc), Email (hợp lệ, duy nhất, không trùng), Mật khẩu (>= 6 ký tự), Số điện thoại. Sau khi đăng ký thành công, hệ thống tự động gán session và hiển thị menu người dùng.
   - Đăng nhập: Hỗ trợ 2 vai trò: 'admin' (admin@bookstore.vn / Admin@123456) và 'customer' (khachhang@bookstore.vn / Customer@123). Nếu sai mật khẩu hoặc để trống, trả về HTTP 400/401 và hiển thị thông báo lỗi.
2. Phân hệ Quản trị Sách (Admin CRUD trên trang /admin):
   - Thêm sách mới: Tên sách (*), Tác giả (*), Thể loại (*), Giá bán (> 0), Tồn kho (>= 0).
   - Sửa sách: Cập nhật thông tin và cập nhật tức thì trên giao diện.
   - Xóa sách: Yêu cầu xác nhận JavaScript native confirm modal trước khi gửi lệnh DELETE.
3. Phân hệ Giảm giá (White-box Logic):
   - Miễn phí vận chuyển khi tổng đơn >= 250,000 VNĐ.
   - Giảm giá 10% khi hóa đơn > 500,000 VNĐ, giảm thêm 50,000 VNĐ nếu là thành viên thân thiết.

[YÊU CẦU]:
Đóng vai trò là Senior QA Lead. Hãy thiết kế:
1. Bản Kế hoạch kiểm thử (Test Plan) theo chuẩn IEEE 829.
2. Bộ Test Cases chi tiết bao phủ Unit Test, API Controller Test, White-box Statement/Branch Coverage, và Selenium E2E Test cho Web Bán Sách trên.
```

### 3. Phản hồi ban đầu của AI:
> AI trả về danh sách các ca kiểm thử dạng gạch đầu dòng ngắn: "Test đăng nhập đúng -> vào được trang; Test đăng nhập sai -> báo lỗi; Test thêm sách -> sách được lưu".

### 4. Đánh giá của sinh viên & Bản chỉnh sửa hoàn thiện:
- **Nhận xét bản AI thô:** Thiếu mã Test Case ID chuẩn mực, thiếu các ca kiểm thử biên (Boundary Value) như giá = 0, tồn kho âm, thiếu kiểm tra xử lý CSRF token và Modal JavaScript.
- **Bản sinh viên hoàn thiện:**
  - Chuẩn hóa thành bảng chi tiết với đầy đủ 9 trường thông tin theo chuẩn IEEE 829: ID, Tên, Mục tiêu, Tiền điều kiện, Các bước, Dữ liệu thử, Expected Result, Actual Result, Pass/Fail.
  - Xây dựng 30+ ca kiểm thử chi tiết lưu trữ tại file [docs/TEST_PLAN_AND_TEST_CASES.md](file:///c:/Users/HP/Downloads/ASM/docs/TEST_PLAN_AND_TEST_CASES.md).

---

## GIAI ĐOẠN 2: VIẾT PAGE OBJECT & TEST SCRIPT (CURSOR AI / GEN AI)

### 1. Prompt gửi cho AI:
```text
Tôi đang xây dựng bộ kiểm thử giao diện tự động Selenium WebDriver 4 + TestNG cho Web Bán Sách (Node.js/Express đang chạy tại http://localhost:3000).
Giao diện có modal đăng nhập/đăng ký mở bằng nút data-action="login" và data-action="register", form có id="auth-form", các input có id="auth-email", id="auth-password".
Hãy viết:
1. Lớp StorefrontPage theo mô hình Page Object Model (POM).
2. Lớp RegisterSeleniumTest và LoginSeleniumTest sử dụng TestNG có phân nhóm "smoke" và "regression".
```

### 2. So sánh mã nguồn do AI sinh ban đầu vs Mã nguồn cuối cùng đã tối ưu:

#### Code do AI sinh ra ban đầu (Chưa tối ưu):
```java
// Mã AI sinh còn thô sơ, dùng Thread.sleep() cố định gây chậm và dễ fail
public class StorefrontPage {
    WebDriver driver;
    public StorefrontPage(WebDriver driver) { this.driver = driver; }

    public void login(String email, String password) throws Exception {
        driver.findElement(By.cssSelector("[data-action='login']")).click();
        Thread.sleep(2000); // Nguy hiểm vì phụ thuộc tốc độ máy
        driver.findElement(By.id("auth-email")).sendKeys(email);
        driver.findElement(By.id("auth-password")).sendKeys(password);
        driver.findElement(By.cssSelector("#auth-form button[type='submit']")).click();
        Thread.sleep(2000);
    }
}
```

#### Code cuối cùng của sinh viên sau khi tối ưu và hoàn thiện:
```java
// Mã nguồn chuẩn POM kế thừa BasePage, sử dụng WebDriverWait linh hoạt
public class StorefrontPage extends BasePage {
    private final By btnNavLogin = By.cssSelector("[data-action='login']");
    private final By authForm = By.id("auth-form");
    private final By inputEmail = By.id("auth-email");
    private final By inputPassword = By.id("auth-password");
    private final By btnAuthSubmit = By.cssSelector("#auth-form button[type='submit']");
    private final By btnNavLogout = By.cssSelector("[data-action='logout']");

    public StorefrontPage(WebDriver driver) {
        super(driver);
    }

    public void login(String email, String password) {
        click(btnNavLogin);
        wait.until(ExpectedConditions.visibilityOfElementLocated(authForm));
        type(inputEmail, email);
        type(inputPassword, password);
        click(btnAuthSubmit);
    }

    public boolean isUserLoggedIn() {
        try {
            return wait.until(ExpectedConditions.visibilityOfElementLocated(btnNavLogout)).isDisplayed();
        } catch (Exception e) {
            return false;
        }
    }
}
```

**Cải tiến vượt bậc:**
1. Kế thừa `BasePage` với `WebDriverWait` (Explicit Wait), xử lý mượt mà việc modal xuất hiện và ẩn đi.
2. Loại bỏ hoàn toàn `Thread.sleep()`.
3. Tự động chụp ảnh màn hình đính kèm Extent Report khi test case gặp lỗi.

---

## GIAI ĐOẠN 3: XỬ LÝ LỖI & DEBUG BẰNG STACK TRACE

### 1. Tình huống lỗi thực tế gặp phải:
Khi chạy bài kiểm thử Selenium xóa cuốn sách trên trang Quản trị Admin, console báo lỗi ngoại lệ:
```text
org.openqa.selenium.UnhandledAlertException: unexpected alert open: {Alert text : Bạn có chắc chắn muốn xóa cuốn sách này?}
  (Session info: chrome=122.0.6261.94)
  at org.openqa.selenium.remote.codec.w3c.W3CHttpResponseCodec.decode(W3CHttpResponseCodec.java:131)
  at org.openqa.selenium.remote.RemoteWebDriver.execute(RemoteWebDriver.java:607)
  at org.openqa.selenium.remote.RemoteWebDriver.findElement(RemoteWebDriver.java:364)
  at com.poly.asm.selenium.pages.AdminPage.getToastMessage(AdminPage.java:105)
  at com.poly.asm.selenium.tests.BookCrudSeleniumTest.testDeleteBook_Success(BookCrudSeleniumTest.java:78)
```

### 2. Prompt gửi cho AI phân tích:
```text
Tôi gặp lỗi ngoại lệ UnhandledAlertException khi chạy kiểm thử tự động xóa sách bằng Selenium trên Web Bán Sách:
[Dán đoạn Stack Trace trên]
Hãy phân tích nguyên nhân tại sao lại bị lỗi này và hướng dẫn cách sửa chữa trong Page Object AdminPage.
```

### 3. Phân tích nguyên nhân và Hướng dẫn khắc phục từ AI:
- **Nguyên nhân AI chỉ ra:** Trong mã nguồn `app.js` của Web Bán Sách có dòng:
  `if (!confirm("Bạn có chắc chắn muốn xóa cuốn sách này?")) return;`
  Khi Selenium nhấn vào nút Xóa, trình duyệt bật lên một JavaScript Native Dialog (`window.confirm`). Selenium không thể tương tác tiếp với trang nếu chưa xử lý hộp thoại này.
- **Giải pháp AI hướng dẫn:**
  Chuyển ngữ cảnh WebDriver sang hộp thoại Alert và gọi `.accept()`:
  ```java
  public void clickDeleteFirstBook() {
      List<WebElement> deleteButtons = driver.findElements(By.cssSelector("[data-action='delete-book']"));
      if (!deleteButtons.isEmpty()) {
          deleteButtons.get(0).click();
          try {
              driver.switchTo().alert().accept(); // Chấp nhận popup confirm của trình duyệt
          } catch (Exception ignored) {
          }
      }
  }
  ```
- **Kết quả:** Sau khi sửa, bài test xóa sách chạy thành công 100%!

---

## GIAI ĐOẠN 4: THIẾT KẾ GITHUB ACTIONS CI/CD WORKFLOW

### 1. Prompt gửi cho AI:
```text
Tôi muốn viết một file GitHub Actions workflow (.github/workflows/test.yml) cho dự án:
1. Ứng dụng web: Node.js (Web Bán Sách) cần chạy tại port 3000.
2. Kiểm thử: Java 17 Maven với JUnit 5, TestNG, Selenium WebDriver.
Yêu cầu:
- Tự động kích hoạt khi push hoặc pull request vào main/master.
- Khởi động web server node server.js ở background và chờ cổng 3000 sẵn sàng.
- Chạy JUnit 5 tests.
- Chạy TestNG Selenium smoke tests ở chế độ Headless Chrome.
- Tự động upload file báo cáo Extent Report và screenshots lên GitHub Artifacts.
```

### 2. Giải thích chi tiết các bước trong file YAML:
File hoàn thiện được lưu tại [`.github/workflows/test.yml`](file:///c:/Users/HP/Downloads/ASM/.github/workflows/test.yml).
- **`actions/setup-node@v4` & `actions/setup-java@v4`**: Cài đặt đồng thời môi trường Node.js v20 cho Web Bán Sách và JDK 17 Temurin cho Maven Testing.
- **`nohup node server.js > ../bookstore-server.log 2>&1 &`**: Khởi chạy Web Bán Sách ngầm không chặn pipeline.
- **`curl -s http://localhost:3000/api/bootstrap`**: Thăm dò (probe) xem máy chủ đã kết nối cơ sở dữ liệu SQLite3 và sẵn sàng nhận request chưa.
- **`mvn test -Dgroups=smoke -Dheadless=true`**: Chạy nhanh bộ kiểm thử khói mà không làm nghẽn hàng đợi CI/CD.
- **`actions/upload-artifact@v4`**: Tải toàn bộ báo cáo `ExtentReport.html`, log lỗi server và ảnh chụp màn hình lên Artifacts.

---

## GIAI ĐOẠN 5: TỐI ƯU & REVIEW CODE KIỂM THỬ

### 1. Prompt gửi cho AI Code Review:
```text
Hãy đóng vai trò là Automation QA Lead. Hãy review toàn bộ mã nguồn kiểm thử (BaseTest, StorefrontPage, AdminPage, BookstoreApiTest, BookCrudSeleniumTest) và đề xuất 5 điểm cải tiến quan trọng.
```

### 2. Danh sách 5 đề xuất cải tiến của AI & Quyết định lựa chọn:

| STT | Đề xuất của AI | Phân tích kỹ thuật | Quyết định của sinh viên & Hành động |
|---|---|---|---|
| 1 | **Tích hợp CSRF Token vào API Tests** | Server có bảo mật CSRF Token qua header `X-CSRF-Token`. Các test case POST/PUT nên lấy token từ `/api/bootstrap`. | **Đồng ý áp dụng:** Đã cập nhật vào `BookstoreApiTest.java`. |
| 2 | **Cấu hình Headless linh hoạt qua System Property** | Dùng `System.getProperty("headless", "true")` để có thể bật xem trực quan trên máy hoặc chạy ngầm trên CI/CD. | **Đồng ý áp dụng:** Đã lập trình trong `BaseTest.java`. |
| 3 | **Tránh sử dụng Thread.sleep()** | Thay thế bằng `WebDriverWait` và `ExpectedConditions` để bài test chạy nhanh và ổn định. | **Đồng ý áp dụng:** Đã triển khai toàn bộ trong `BasePage.java`. |
| 4 | **Tự động Chụp ảnh màn hình khi Test Fails** | Đính kèm ảnh chụp màn hình vào Extent Report khi có assertion fail. | **Đồng ý áp dụng:** Đã lập trình hoàn chỉnh trong `@AfterMethod` của `BaseTest.java`. |
| 5 | **Phân chia TestNG Suite XML theo nhóm** | Tạo file `testng.xml` hỗ trợ chạy riêng nhóm `smoke` khi cần kiểm thử nhanh. | **Đồng ý áp dụng:** Đã hoàn thiện file `testng.xml`. |
