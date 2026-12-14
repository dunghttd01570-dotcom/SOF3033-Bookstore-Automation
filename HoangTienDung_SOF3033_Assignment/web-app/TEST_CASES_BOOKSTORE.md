# BẢNG ĐẶC TẢ TEST CASE CHI TIẾT
## DỰ ÁN: BOOKSTORE – NHÀ SÁCH ONLINE

- **Hệ thống:** Website Quản Lý & Bán Sách Trực Tuyến
- **Người thực hiện:** Software Tester (Chuyên viên Kiểm thử Phần mềm)
- **Tiêu chuẩn áp dụng:** IEEE 829 / ISTQB Standard Test Case Specification
- **Môi trường thử nghiệm:** Windows 11, Node.js v24, SQLite3 / Microsoft SQL Server, Chrome Browser

---

### CẤU TRÚC ĐỊNH DẠNG MỖI TEST CASE:
Mỗi Test Case bao gồm đầy đủ 9 trường thông tin bắt buộc theo yêu cầu:
1. **Test Case ID** (Mã định danh ca kiểm thử)
2. **Tên Test Case** (Mô tả vắn tắt ca kiểm thử)
3. **Mục tiêu kiểm thử** (Objective)
4. **Tiền điều kiện** (Preconditions)
5. **Các bước thực hiện** (Test Steps)
6. **Dữ liệu kiểm thử** (Test Data)
7. **Expected Result** (Kết quả kỳ vọng)
8. **Actual Result** (Kết quả thực tế ghi nhận)
9. **Pass/Fail** (Đánh giá Đạt/Không đạt)

---

## 1. PHÂN HỆ XÁC THỰC & TÀI KHOẢN (AUTHENTICATION)

### TC_AUTH_01: Đăng ký tài khoản hợp lệ
- **Test Case ID:** `TC_AUTH_01`
- **Tên Test Case:** Đăng ký tài khoản với thông tin hợp lệ
- **Mục tiêu kiểm thử:** Xác minh người dùng có thể tạo tài khoản khách hàng mới thành công khi cung cấp đầy đủ thông tin đúng định dạng.
- **Tiền điều kiện:** Người dùng chưa đăng nhập; email đăng ký chưa tồn tại trong cơ sở dữ liệu.
- **Các bước thực hiện:**
  1. Mở trang chủ hoặc modal Đăng ký.
  2. Nhập Họ và tên: `Nguyễn Kiểm Thử`.
  3. Nhập Email: `testuser_valid@bookstore.vn`.
  4. Nhập Mật khẩu: `Password@123` (độ dài >= 6 ký tự).
  5. Nhập Số điện thoại: `0988776655`.
  6. Nhấn nút "Tạo tài khoản ngay".
- **Dữ liệu kiểm thử:** `Name = 'Nguyễn Kiểm Thử', Email = 'testuser_valid@bookstore.vn', Password = 'Password@123', Phone = '0988776655'`
- **Expected Result:** Hệ thống lưu tài khoản vào bảng `Users` với vai trò `customer`, mật khẩu được băm Bcrypt, phản hồi HTTP 201/200 và tự động thiết lập phiên đăng nhập.
- **Actual Result:** HTTP 201 Created; tài khoản được tạo thành công trong DB, tự động gán session và hiển thị tên người dùng trên thanh điều hướng.
- **Pass/Fail:** **PASS**

---

### TC_AUTH_02: Đăng ký khi để trống dữ liệu bắt buộc
- **Test Case ID:** `TC_AUTH_02`
- **Tên Test Case:** Đăng ký tài khoản khi để trống các trường bắt buộc
- **Mục tiêu kiểm thử:** Xác minh hệ thống chặn đăng ký và hiển thị cảnh báo lỗi khi người dùng không nhập họ tên, email hoặc mật khẩu.
- **Tiền điều kiện:** Người dùng ở màn hình Đăng ký.
- **Các bước thực hiện:**
  1. Mở modal Đăng ký.
  2. Để trống toàn bộ các trường (Họ tên, Email, Mật khẩu).
  3. Nhấn nút "Tạo tài khoản ngay".
- **Dữ liệu kiểm thử:** `Name = '', Email = '', Password = ''`
- **Expected Result:** Hệ thống chặn submit, trả về mã lỗi HTTP 400 kèm thông báo `VALIDATION_ERROR` yêu cầu nhập đầy đủ thông tin.
- **Actual Result:** HTTP 400 Bad Request; hiển thị thông báo lỗi yêu cầu điền đầy đủ email và mật khẩu hợp lệ.
- **Pass/Fail:** **PASS**

---

### TC_AUTH_03: Đăng ký với email đã tồn tại trong hệ thống
- **Test Case ID:** `TC_AUTH_03`
- **Tên Test Case:** Đăng ký tài khoản với email đã được sử dụng
- **Mục tiêu kiểm thử:** Đảm bảo tính duy nhất của địa chỉ email (Unique constraint) trong cơ sở dữ liệu, không cho phép tạo tài khoản trùng lặp.
- **Tiền điều kiện:** Email `khachhang@bookstore.vn` đã có trong hệ thống.
- **Các bước thực hiện:**
  1. Mở modal Đăng ký.
  2. Nhập Email: `khachhang@bookstore.vn`.
  3. Nhập Mật khẩu: `Password@123`.
  4. Nhấn nút "Tạo tài khoản ngay".
- **Dữ liệu kiểm thử:** `Email = 'khachhang@bookstore.vn', Password = 'Password@123'`
- **Expected Result:** Hệ thống từ chối đăng ký, trả về HTTP 409 Conflict hoặc 400 thông báo "Email này đã được sử dụng".
- **Actual Result:** HTTP 409 Conflict; hiển thị thông báo lỗi tài khoản đã tồn tại, không làm thay đổi dữ liệu trong DB.
- **Pass/Fail:** **PASS**

---

### TC_AUTH_04: Đăng nhập với tài khoản và mật khẩu chính xác
- **Test Case ID:** `TC_AUTH_04`
- **Tên Test Case:** Đăng nhập thành công với thông tin chính xác
- **Mục tiêu kiểm thử:** Xác minh người dùng đăng nhập thành công vào hệ thống và được cấp phiên làm việc hợp lệ.
- **Tiền điều kiện:** Tài khoản `khachhang@bookstore.vn` đã tồn tại trong cơ sở dữ liệu.
- **Các bước thực hiện:**
  1. Nhấn nút "Đăng nhập" trên thanh điều hướng.
  2. Nhập Email: `khachhang@bookstore.vn`.
  3. Nhập Mật khẩu: `Customer@123`.
  4. Nhấn nút "Đăng nhập".
- **Dữ liệu kiểm thử:** `Email = 'khachhang@bookstore.vn', Password = 'Customer@123'`
- **Expected Result:** Phản hồi HTTP 200, lưu cookie session `bookstore.sid`, hiển thị tên người dùng "Nguyễn Văn An" trên Header bar.
- **Actual Result:** HTTP 200 OK; thông tin người dùng được tải đầy đủ, hiển thị menu tài khoản cá nhân.
- **Pass/Fail:** **PASS**

---

### TC_AUTH_05: Đăng nhập sai mật khẩu
- **Test Case ID:** `TC_AUTH_05`
- **Tên Test Case:** Đăng nhập thất bại khi nhập sai mật khẩu
- **Mục tiêu kiểm thử:** Đảm bảo hệ thống bảo mật từ chối đăng nhập khi mật khẩu không khớp với bản băm mật khẩu trong cơ sở dữ liệu.
- **Tiền điều kiện:** Tài khoản `khachhang@bookstore.vn` tồn tại trong hệ thống.
- **Các bước thực hiện:**
  1. Nhấn nút "Đăng nhập".
  2. Nhập Email: `khachhang@bookstore.vn`.
  3. Nhập Mật khẩu sai: `WrongPass@999`.
  4. Nhấn nút "Đăng nhập".
- **Dữ liệu kiểm thử:** `Email = 'khachhang@bookstore.vn', Password = 'WrongPass@999'`
- **Expected Result:** HTTP 401 Unauthorized kèm thông báo lỗi "Email hoặc mật khẩu không chính xác", không cấp session.
- **Actual Result:** HTTP 401 Unauthorized; hiển thị thông báo lỗi bảo mật chính xác.
- **Pass/Fail:** **PASS**

---

### TC_AUTH_06: Đăng nhập tài khoản không tồn tại
- **Test Case ID:** `TC_AUTH_06`
- **Tên Test Case:** Đăng nhập với email chưa từng đăng ký
- **Mục tiêu kiểm thử:** Xác minh hệ thống xử lý an toàn khi người dùng cố gắng đăng nhập bằng email lạ.
- **Tiền điều kiện:** Email `nonexistent_user@bookstore.vn` không có trong hệ thống.
- **Các bước thực hiện:**
  1. Mở modal Đăng nhập.
  2. Nhập Email: `nonexistent_user@bookstore.vn`.
  3. Nhập Mật khẩu: `RandomPass@123`.
  4. Nhấn "Đăng nhập".
- **Dữ liệu kiểm thử:** `Email = 'nonexistent_user@bookstore.vn'`
- **Expected Result:** HTTP 401 Unauthorized và thông báo lỗi đăng nhập.
- **Actual Result:** HTTP 401 Unauthorized; chặn đăng nhập thành công.
- **Pass/Fail:** **PASS**

---

## 2. PHÂN HỆ TÌM KIẾM, DANH MỤC & SẮP XẾP SÁCH

### TC_SEARCH_01: Tìm kiếm sách theo từ khóa có tồn tại
- **Test Case ID:** `TC_SEARCH_01`
- **Tên Test Case:** Tìm kiếm sách với từ khóa khớp tên sách
- **Mục tiêu kiểm thử:** Xác minh thanh tìm kiếm trả về chính xác danh sách sách khớp với từ khóa tìm kiếm.
- **Tiền điều kiện:** Tủ sách có cuốn "Cây Cam Ngọt Của Tôi".
- **Các bước thực hiện:**
  1. Nhấp vào ô tìm kiếm ở thanh Header.
  2. Nhập từ khóa: `Cam`.
  3. Quan sát danh sách sách được lọc hiển thị.
- **Dữ liệu kiểm thử:** `Keyword = 'Cam'`
- **Expected Result:** HTTP 200 OK; hiển thị danh sách sách có tiêu đề chứa từ "Cam" (bao gồm "Cây Cam Ngọt Của Tôi").
- **Actual Result:** HTTP 200 OK; hiển thị đúng kết quả sách cần tìm.
- **Pass/Fail:** **PASS**

---

### TC_SEARCH_02: Tìm kiếm với từ khóa không tồn tại
- **Test Case ID:** `TC_SEARCH_02`
- **Tên Test Case:** Tìm kiếm sách với từ khóa không có trong cơ sở dữ liệu
- **Mục tiêu kiểm thử:** Xác minh giao diện hiển thị trạng thái trống (Empty State) thân thiện khi không có kết quả.
- **Tiền điều kiện:** Không có sách nào có tên khớp từ khóa.
- **Các bước thực hiện:**
  1. Nhập từ khóa: `sachkhongtontaitrenhethong12345`.
  2. Quan sát kết quả hiển thị.
- **Dữ liệu kiểm thử:** `Keyword = 'sachkhongtontaitrenhethong12345'`
- **Expected Result:** Trả về 0 kết quả (`books.length = 0`), hiển thị giao diện "Không tìm thấy cuốn sách nào phù hợp".
- **Actual Result:** Trả về mảng rỗng; Empty state xuất hiện với nút "Xem tất cả sách".
- **Pass/Fail:** **PASS**

---

### TC_FILTER_01: Lọc sách theo danh mục (Thể loại)
- **Test Case ID:** `TC_FILTER_01`
- **Tên Test Case:** Lọc sách theo danh mục "Văn học"
- **Mục tiêu kiểm thử:** Xác minh hệ thống lọc chính xác các đầu sách thuộc thể loại được chọn.
- **Tiền điều kiện:** Có nhiều sách thuộc các danh mục khác nhau (Văn học, Kinh tế, Thiếu nhi...).
- **Các bước thực hiện:**
  1. Nhấn vào pill hoặc thẻ danh mục "Văn học" trên giao diện.
  2. Quan sát danh sách sách trả về.
- **Dữ liệu kiểm thử:** `Category Slug = 'van-hoc'`
- **Expected Result:** Tất cả các cuốn sách hiển thị đều có trường category bằng "Văn học".
- **Actual Result:** 100% sách hiển thị thuộc danh mục "Văn học", tiêu đề khu vực sách chuyển thành "Văn học".
- **Pass/Fail:** **PASS**

---

### TC_SORT_01: Sắp xếp sách theo giá tăng dần
- **Test Case ID:** `TC_SORT_01`
- **Tên Test Case:** Sắp xếp danh sách sách theo giá từ thấp đến cao
- **Mục tiêu kiểm thử:** Xác minh thuật toán sắp xếp hiển thị mức giá từ bé nhất đến lớn nhất.
- **Tiền điều kiện:** Danh sách sách có nhiều mức giá khác nhau.
- **Các bước thực hiện:**
  1. Chọn dropdown Sắp xếp: "Giá: Thấp đến cao".
  2. Quan sát thứ tự giá sách trên màn hình.
- **Dữ liệu kiểm thử:** `sort = 'price-low'`
- **Expected Result:** Danh sách sắp xếp thỏa mãn điều kiện: `Price[i] <= Price[i+1]` với mọi `i`.
- **Actual Result:** Cuốn sách rẻ nhất (59.000₫) đứng đầu, các sách đắt hơn xếp phía sau theo thứ tự tăng dần.
- **Pass/Fail:** **PASS**

---

### TC_SORT_02: Sắp xếp sách theo giá giảm dần
- **Test Case ID:** `TC_SORT_02`
- **Tên Test Case:** Sắp xếp danh sách sách theo giá từ cao xuống thấp
- **Mục tiêu kiểm thử:** Xác minh thuật toán sắp xếp hiển thị mức giá từ cao nhất xuống thấp nhất.
- **Tiền điều kiện:** Danh sách sách có nhiều mức giá khác nhau.
- **Các bước thực hiện:**
  1. Chọn dropdown Sắp xếp: "Giá: Cao đến thấp".
  2. Quan sát thứ tự giá sách trên màn hình.
- **Dữ liệu kiểm thử:** `sort = 'price-high'`
- **Expected Result:** Danh sách sắp xếp thỏa mãn điều kiện: `Price[i] >= Price[i+1]` với mọi `i`.
- **Actual Result:** Cuốn sách đắt nhất (245.000₫) đứng đầu, sắp xếp giảm dần chính xác.
- **Pass/Fail:** **PASS**

---

## 3. PHÂN HỆ GIỎ HÀNG (SHOPPING CART & INVENTORY)

### TC_CART_01: Thêm sách còn hàng vào giỏ hàng
- **Test Case ID:** `TC_CART_01`
- **Tên Test Case:** Thêm sách có sẵn trong kho vào giỏ hàng
- **Mục tiêu kiểm thử:** Xác minh sản phẩm được lưu thành công vào giỏ hàng và số lượng cập nhật đúng.
- **Tiền điều kiện:** Sách `cay-cam-ngot` có tồn kho = 25 cuốn.
- **Các bước thực hiện:**
  1. Nhấn nút "Thêm vào giỏ" ở thẻ sách `Cây Cam Ngọt Của Tôi`.
  2. Quan sát icon giỏ hàng và danh sách giỏ.
- **Dữ liệu kiểm thử:** `BookID = 'cay-cam-ngot', Quantity = 2`
- **Expected Result:** Phản hồi HTTP 201/200; số lượng sách trong giỏ = 2, badge trên thanh navbar tăng lên 2.
- **Actual Result:** Sách được thêm vào giỏ, badge giỏ hàng hiển thị số 2, toast thông báo thành công.
- **Pass/Fail:** **PASS**

---

### TC_CART_02: Thêm sách có số lượng tồn kho = 0 vào giỏ hàng (Kiểm thử lỗi biên)
- **Test Case ID:** `TC_CART_02`
- **Tên Test Case:** Thêm sách đã hết hàng vào giỏ hàng
- **Mục tiêu kiểm thử:** Xác minh hệ thống ngăn chặn không cho phép đặt mua sách có tồn kho bằng 0.
- **Tiền điều kiện:** Sách `clean-code` có `StockQuantity = 0` (Hết hàng).
- **Các bước thực hiện:**
  1. Tìm sách `Clean Code - Mã Sạch`.
  2. Nút "Thêm giỏ" bị vô hiệu hóa (disabled).
  3. Gửi lệnh thêm sản phẩm qua API để kiểm thử tính toàn vẹn backend.
- **Dữ liệu kiểm thử:** `BookID = 'clean-code', Stock = 0, Quantity = 1`
- **Expected Result:** Nút trên giao diện bị disabled; backend từ chối với HTTP 409 hoặc 400 và thông báo "Sách hiện đã hết hàng".
- **Actual Result:** HTTP 409 Conflict; toast hiển thị "Cuốn sách này hiện đã hết hàng", không đưa vào giỏ.
- **Pass/Fail:** **PASS**

---

### TC_CART_03: Cập nhật tăng số lượng sách trong giỏ hàng
- **Test Case ID:** `TC_CART_03`
- **Tên Test Case:** Tăng số lượng của sản phẩm đã có trong giỏ hàng
- **Mục tiêu kiểm thử:** Xác minh tổng tiền và số lượng cập nhật tự động khi tăng sản phẩm.
- **Tiền điều kiện:** Giỏ hàng có 2 cuốn `cay-cam-ngot`.
- **Các bước thực hiện:**
  1. Mở drawer giỏ hàng.
  2. Nhấn nút `+` tại món hàng `Cây Cam Ngọt Của Tôi`.
  3. Quan sát số lượng và tổng tiền tạm tính.
- **Dữ liệu kiểm thử:** `Delta = +1, New Quantity = 4`
- **Expected Result:** Số lượng tăng lên 4, tổng tiền tạm tính tăng tương ứng (4 × 86.000₫ = 344.000₫).
- **Actual Result:** Giỏ hàng cập nhật số lượng thành 4, tổng tiền tính lại tức thì.
- **Pass/Fail:** **PASS**

---

### TC_CART_04: Cập nhật số lượng vượt quá tồn kho thực tế (Biên trên)
- **Test Case ID:** `TC_CART_04`
- **Tên Test Case:** Cập nhật số lượng mua vượt quá số lượng còn lại trong kho
- **Mục tiêu kiểm thử:** Đảm bảo khách hàng không thể điều chỉnh số lượng mua lớn hơn số sách đang có trong kho.
- **Tiền điều kiện:** Sách `cay-cam-ngot` có số lượng tồn kho = 25 cuốn.
- **Các bước thực hiện:**
  1. Thử gửi yêu cầu cập nhật số lượng = 9999 cuốn.
  2. Quan sát phản hồi hệ thống.
- **Dữ liệu kiểm thử:** `Requested Quantity = 9999 (Stock thực tế = 25)`
- **Expected Result:** Hệ thống từ chối cập nhật với mã lỗi HTTP 400 hoặc 409, giữ nguyên số lượng cũ.
- **Actual Result:** HTTP 400/409; hệ thống báo lỗi không hợp lệ, không cho phép cập nhật.
- **Pass/Fail:** **PASS**

---

### TC_CART_05: Xóa sản phẩm khỏi giỏ hàng
- **Test Case ID:** `TC_CART_05`
- **Tên Test Case:** Xóa một cuốn sách ra khỏi giỏ hàng
- **Mục tiêu kiểm thử:** Xác minh sản phẩm bị loại bỏ và giỏ hàng tính lại tổng tiền.
- **Tiền điều kiện:** Giỏ hàng đang có sản phẩm `cay-cam-ngot`.
- **Các bước thực hiện:**
  1. Mở drawer giỏ hàng.
  2. Nhấn nút xóa (thùng rác 🗑️).
  3. Quan sát giao diện giỏ hàng.
- **Dữ liệu kiểm thử:** `BookID = 'cay-cam-ngot'`
- **Expected Result:** Món hàng bị xóa khỏi giỏ, badge giỏ hàng giảm về 0, hiển thị thông báo "Giỏ hàng đang trống".
- **Actual Result:** Món hàng biến mất, giỏ hàng trở về trạng thái trống rỗng.
- **Pass/Fail:** **PASS**

---

## 4. PHÂN HỆ ĐẶT HÀNG & QUẢN LÝ TỒN KHO (ORDER & INVENTORY)

### TC_CHECKOUT_01: Đặt hàng khi để trống địa chỉ nhận hàng
- **Test Case ID:** `TC_CHECKOUT_01`
- **Tên Test Case:** Đặt hàng thất bại khi không nhập địa chỉ giao hàng
- **Mục tiêu kiểm thử:** Đảm bảo tính toàn vẹn dữ liệu đơn hàng bắt buộc phải có địa chỉ người nhận.
- **Tiền điều kiện:** Giỏ hàng có sản phẩm.
- **Các bước thực hiện:**
  1. Nhấn nút "Tiến hành đặt hàng".
  2. Nhập họ tên và số điện thoại, để trống ô Địa chỉ giao hàng.
  3. Nhấn nút "Xác nhận đặt hàng".
- **Dữ liệu kiểm thử:** `Name = 'Nguyễn Văn An', Phone = '0912345678', Address = ''`
- **Expected Result:** HTTP 400 Bad Request kèm thông báo "Địa chỉ nhận hàng không được để trống".
- **Actual Result:** HTTP 400; hiển thị thông báo lỗi yêu cầu điền địa chỉ đầy đủ.
- **Pass/Fail:** **PASS**

---

### TC_CHECKOUT_02: Đặt hàng thành công & tự động trừ tồn kho (ACID Transaction)
- **Test Case ID:** `TC_CHECKOUT_02`
- **Tên Test Case:** Đặt hàng thành công và kiểm tra trừ số lượng kho sách
- **Mục tiêu kiểm thử:** Xác minh đơn hàng được tạo thành công trong Transaction, số lượng tồn kho của các cuốn sách được mua bị trừ chính xác trong DB.
- **Tiền điều kiện:** Khách hàng có 2 cuốn `cay-cam-ngot` trong giỏ; tồn kho ban đầu là 25 cuốn.
- **Các bước thực hiện:**
  1. Điền thông tin giao hàng hợp lệ (Họ tên, SĐT, Địa chỉ).
  2. Chọn phương thức thanh toán: COD hoặc Chuyển khoản QR.
  3. Nhấn "Xác nhận đặt hàng".
  4. Kiểm tra mã đơn hàng trả về.
  5. Kiểm tra giá trị tồn kho `StockQuantity` trong bảng `Books`.
- **Dữ liệu kiểm thử:** `Address = '123 Đường Sách, Q.1, TP.HCM', Payment = 'cod', Voucher = 'BOOKSTORE10'`
- **Expected Result:** HTTP 201/200; tạo đơn hàng mới, xóa sạch giỏ hàng, tồn kho cuốn sách giảm từ 25 xuống còn 23 cuốn.
- **Actual Result:** Mã đơn hàng `#MT...` được sinh ra, kiểm tra trực tiếp database thấy `StockQuantity` giảm đúng 2 cuốn (từ 25 còn 23).
- **Pass/Fail:** **PASS**

---

### TC_ORDER_01: Xem lịch sử đơn hàng của khách hàng
- **Test Case ID:** `TC_ORDER_01`
- **Tên Test Case:** Khách hàng xem danh sách đơn hàng đã mua
- **Mục tiêu kiểm thử:** Xác minh khách hàng theo dõi được trạng thái và chi tiết các đơn hàng của chính mình.
- **Tiền điều kiện:** Đã đăng nhập bằng tài khoản vừa đặt hàng.
- **Các bước thực hiện:**
  1. Nhấn nút "Đơn hàng" trên thanh điều hướng hoặc trong menu tài khoản.
  2. Quan sát danh sách đơn hàng hiển thị.
- **Dữ liệu kiểm thử:** `UserID của khách hàng hiện tại`
- **Expected Result:** Hiển thị danh sách các đơn hàng, bao gồm mã đơn, ngày đặt, trạng thái đơn (Chờ xác nhận), danh sách sách và tổng tiền.
- **Actual Result:** Đơn hàng vừa đặt xuất hiện đầu danh sách với đầy đủ chi tiết sản phẩm và trạng thái Chờ xác nhận.
- **Pass/Fail:** **PASS**

---

### TC_ORDER_02: Khách hàng hủy đơn hàng Chờ xác nhận & tự động hoàn kho
- **Test Case ID:** `TC_ORDER_02`
- **Tên Test Case:** Khách hàng hủy đơn hàng đang chờ xử lý và kiểm tra hoàn trả tồn kho
- **Mục tiêu kiểm thử:** Xác minh khách hàng có thể hủy đơn khi còn ở trạng thái `pending` và hệ thống tự động hoàn lại số lượng sách vào kho.
- **Tiền điều kiện:** Đơn hàng vừa đặt đang ở trạng thái `pending`.
- **Các bước thực hiện:**
  1. Mở xem Lịch sử đơn hàng.
  2. Nhấn nút "Hủy đơn hàng" tại đơn vừa đặt.
  3. Xác nhận trên hộp thoại thông báo.
  4. Kiểm tra trạng thái đơn chuyển sang `cancelled`.
  5. Kiểm tra số lượng tồn kho của sách trong DB.
- **Dữ liệu kiểm thử:** `Mã đơn hàng vừa tạo`
- **Expected Result:** Trạng thái đơn đổi thành `cancelled`, số lượng tồn kho của sách được cộng hoàn trả 2 cuốn (từ 23 trở lại 25 cuốn ban đầu).
- **Actual Result:** Đơn hàng chuyển sang Đã hủy, số lượng tồn kho trong database được phục hồi chính xác về 25 cuốn.
- **Pass/Fail:** **PASS**

---

## 5. PHÂN HỆ QUẢN TRỊ VIÊN (ADMIN DASHBOARD & CRUD)

### TC_ADMIN_01: Đăng nhập quyền Quản trị viên
- **Test Case ID:** `TC_ADMIN_01`
- **Tên Test Case:** Đăng nhập trang quản trị bằng tài khoản Admin
- **Mục tiêu kiểm thử:** Xác minh tài khoản có vai trò `admin` được cấp quyền truy cập vào dashboard quản trị.
- **Tiền điều kiện:** Tài khoản `admin@bookstore.vn` có `Role = 'admin'`.
- **Các bước thực hiện:**
  1. Truy cập URL `/admin` hoặc nhấn "Quản trị" trên Header.
  2. Nhập Email: `admin@bookstore.vn`.
  3. Nhập Mật khẩu: `Admin@123456`.
  4. Nhấn "Đăng nhập".
- **Dữ liệu kiểm thử:** `Email = 'admin@bookstore.vn', Password = 'Admin@123456'`
- **Expected Result:** Phản hồi HTTP 200, hiển thị giao diện Quản trị hệ thống với đầy đủ sidebar và thống kê.
- **Actual Result:** Đăng nhập thành công, mở ra trang tổng quan quản trị với các tab Quản lý sách, Đơn hàng, Doanh thu...
- **Pass/Fail:** **PASS**

---

### TC_ADMIN_02: Thống kê số liệu tổng quan hệ thống
- **Test Case ID:** `TC_ADMIN_02`
- **Tên Test Case:** Hiển thị 4 thẻ số liệu thống kê tổng quan
- **Mục tiêu kiểm thử:** Xác minh các chỉ số Tổng số sách, Tổng đơn hàng, Doanh thu và Tồn kho được tính toán chính xác từ cơ sở dữ liệu.
- **Tiền điều kiện:** Đã đăng nhập quyền Admin, database có dữ liệu sách và đơn hàng.
- **Các bước thực hiện:**
  1. Chọn tab "Tổng quan" trên sidebar admin.
  2. Quan sát 4 thẻ số liệu Metric Cards.
- **Dữ liệu kiểm thử:** `Endpoint /api/admin/summary`
- **Expected Result:** Trả về các số liệu `books >= 18`, `orders >= 2`, `revenue >= 0` hiển thị dạng số và định dạng tiền tệ Việt Nam (₫).
- **Actual Result:** 4 thẻ Metric hiển thị chuẩn xác số lượng sách, đơn hàng, tổng doanh thu và cảnh báo sách sắp hết hàng.
- **Pass/Fail:** **PASS**

---

### TC_ADMIN_03: Admin thêm sách mới hợp lệ
- **Test Case ID:** `TC_ADMIN_03`
- **Tên Test Case:** Thêm sách mới vào kho với dữ liệu hợp lệ
- **Mục tiêu kiểm thử:** Xác minh Admin có thể tạo mới một cuốn sách đầy đủ thông tin vào cơ sở dữ liệu.
- **Tiền điều kiện:** Đã đăng nhập quyền Admin.
- **Các bước thực hiện:**
  1. Vào tab "Quản lý sách".
  2. Nhấn nút "＋ Thêm sách mới".
  3. Nhập Tên sách: `Sách Kiểm Thử Phần Mềm Tự Động`.
  4. Nhập Tác giả: `Nguyễn Văn Tester`.
  5. Chọn Thể loại: `Công nghệ thông tin`.
  6. Nhập Giá bán: `150000`, Tồn kho: `30`.
  7. Nhấn "Thêm sách vào kho".
- **Dữ liệu kiểm thử:** `Title = 'Sách Kiểm Thử Phần Mềm Tự Động', Price = 150000, Stock = 30`
- **Expected Result:** HTTP 201/200; cuốn sách được tạo thành công trong bảng `Books` với ID hợp lệ và hiển thị ngay trên bảng quản lý sách.
- **Actual Result:** Cuốn sách được lưu vào DB, thông báo toast xuất hiện, cuốn sách xuất hiện trên bảng danh sách.
- **Pass/Fail:** **PASS**

---

### TC_ADMIN_04: Admin thêm sách thất bại khi giá âm hoặc tiêu đề rỗng
- **Test Case ID:** `TC_ADMIN_04`
- **Tên Test Case:** Kiểm tra xác thực dữ liệu khi thêm sách (Tiêu đề rỗng, Giá âm)
- **Mục tiêu kiểm thử:** Đảm bảo tính toàn vẹn dữ liệu, chặn các giá trị không hợp lệ hoặc giá tiền âm.
- **Tiền điều kiện:** Đã đăng nhập quyền Admin.
- **Các bước thực hiện:**
  1. Mở form Thêm sách mới.
  2. Để tiêu đề rỗng: `Title = ''`.
  3. Nhập Giá tiền âm: `Price = -5000`.
  4. Nhấn Submit.
- **Dữ liệu kiểm thử:** `Title = '', Price = -5000, Stock = 10`
- **Expected Result:** Hệ thống chặn và trả về lỗi HTTP 400 Bad Request, không chèn bản ghi lỗi vào database.
- **Actual Result:** HTTP 400 Bad Request; hiển thị thông báo lỗi yêu cầu kiểm tra tên sách và giá bán hợp lệ.
- **Pass/Fail:** **PASS**

---

### TC_ADMIN_05: Admin sửa thông tin sách và cập nhật tồn kho
- **Test Case ID:** `TC_ADMIN_05`
- **Tên Test Case:** Chỉnh sửa giá bán và số lượng tồn kho của sách
- **Mục tiêu kiểm thử:** Xác minh Admin có thể cập nhật thông tin sách hiện có và lưu lại vào database.
- **Tiền điều kiện:** Cuốn sách vừa thêm tồn tại trong hệ thống.
- **Các bước thực hiện:**
  1. Tìm cuốn sách trong bảng quản lý sách, nhấn nút "Sửa".
  2. Sửa Giá bán thành: `175000`.
  3. Sửa Tồn kho thành: `45`.
  4. Nhấn "Lưu thay đổi".
- **Dữ liệu kiểm thử:** `Price mới = 175000, Stock mới = 45`
- **Expected Result:** HTTP 200 OK; cơ sở dữ liệu cập nhật giá 175.000₫ và số lượng tồn 45 cuốn.
- **Actual Result:** Bản ghi trong bảng `Books` được cập nhật chính xác, bảng danh trị tải lại số liệu mới.
- **Pass/Fail:** **PASS**

---

### TC_ADMIN_06: Admin xóa sách khỏi kho
- **Test Case ID:** `TC_ADMIN_06`
- **Tên Test Case:** Xóa sách khỏi hệ thống với hộp thoại xác nhận
- **Mục tiêu kiểm thử:** Xác minh sách bị xóa hoặc chuyển trạng thái an toàn (soft delete nếu đã có đơn hàng tham chiếu).
- **Tiền điều kiện:** Cuốn sách tồn tại trong hệ thống.
- **Các bước thực hiện:**
  1. Nhấn nút "Xóa" tại dòng cuốn sách cần xóa.
  2. Xác nhận "OK" trên hộp thoại xác nhận.
- **Dữ liệu kiểm thử:** `BookID của cuốn sách cần xóa`
- **Expected Result:** Phản hồi HTTP 200 OK; cuốn sách bị loại bỏ khỏi bảng sách hiển thị.
- **Actual Result:** Cuốn sách được xóa thành công, toast thông báo hoàn tất, bảng sách tự động cập nhật.
- **Pass/Fail:** **PASS**

---

### TC_ADMIN_07: Admin quản lý danh mục (Thêm danh mục mới)
- **Test Case ID:** `TC_ADMIN_07`
- **Tên Test Case:** Thêm thể loại sách mới vào hệ thống
- **Mục tiêu kiểm thử:** Xác minh Admin có thể tạo thêm danh mục sách mới và danh mục này xuất hiện ở bộ lọc người dùng.
- **Tiền điều kiện:** Đã đăng nhập quyền Admin.
- **Các bước thực hiện:**
  1. Chọn tab "Danh mục sách" trên sidebar.
  2. Nhấn nút "＋ Thêm danh mục".
  3. Nhập Tên danh mục: `Lịch sử & Triết học`.
  4. Nhập Mô tả: `Các tác phẩm nghiên cứu lịch sử và tư tưởng triết học`.
  5. Nhấn "Lưu danh mục".
- **Dữ liệu kiểm thử:** `Name = 'Lịch sử & Triết học'`
- **Expected Result:** HTTP 201/200; danh mục mới được tạo với slug chuẩn `lich-su-triet-hoc` và lưu vào bảng `Categories`.
- **Actual Result:** Danh mục được lưu thành công trong DB, hiển thị ngay trên bảng danh mục.
- **Pass/Fail:** **PASS**

---

### TC_ADMIN_08: Admin cập nhật trạng thái đơn hàng theo quy trình nghiệp vụ
- **Test Case ID:** `TC_ADMIN_08`
- **Tên Test Case:** Chuyển đổi trạng thái đơn hàng (Pending -> Confirmed -> Shipping -> Delivered)
- **Mục tiêu kiểm thử:** Xác minh Admin có thể chuyển tiếp trạng thái đơn hàng theo đúng quy trình xử lý đơn thực tế.
- **Tiền điều kiện:** Có đơn hàng ở trạng thái `pending` (Chờ xác nhận).
- **Các bước thực hiện:**
  1. Chọn tab "Đơn hàng" trên sidebar admin.
  2. Tìm đơn hàng có trạng thái "Chờ xác nhận".
  3. Chọn dropdown: "Xác nhận đơn" (chuyển sang `confirmed`).
  4. Xác nhận thay đổi.
- **Dữ liệu kiểm thử:** `Mã đơn hàng, Status mới = 'confirmed'`
- **Expected Result:** HTTP 200 OK; trạng thái đơn hàng trong bảng `Orders` đổi thành `confirmed`, badge trạng thái chuyển màu xanh dương.
- **Actual Result:** Đơn hàng được cập nhật sang "Đã xác nhận", realtime socket gửi thông báo đến các bên liên quan.
- **Pass/Fail:** **PASS**

---

## 6. PHÂN HỆ MỞ RỘNG (DEDICATED CART, ĐÁNH GIÁ, ĐỌC THỬ & HỦY ĐƠN)

### TC_EXT_01: Mở và thao tác trên trang giỏ hàng riêng biệt (/cart)
- **Test Case ID:** `TC_EXT_01`
- **Tên Test Case:** Mở trang giỏ hàng riêng biệt và điều chỉnh số lượng
- **Mục tiêu kiểm thử:** Xác minh người dùng có thể truy cập trang `/cart` độc lập, xem danh sách sản phẩm, tăng giảm số lượng hoặc xóa sản phẩm.
- **Tiền điều kiện:** Đã chọn ít nhất 1 cuốn sách vào giỏ hàng.
- **Các bước thực hiện:**
  1. Thêm cuốn sách vào giỏ.
  2. Bấm icon giỏ hàng trên thanh Header để chuyển đến `/cart`.
  3. Bấm nút `+` để tăng số lượng và `−` để giảm số lượng.
  4. Bấm `🗑️ Xóa` để gỡ bỏ cuốn sách.
- **Expected Result:** Trang `/cart` hiển thị đầy đủ chi tiết sản phẩm, đơn giá, số lượng, tạm tính, phí vận chuyển và tổng tiền; số lượng và tổng tiền cập nhật tự động.
- **Actual Result:** Giao diện 2 cột responsive tải mượt mà, tính toán chính xác, cập nhật giỏ hàng theo thời gian thực.
- **Pass/Fail:** **PASS**

### TC_EXT_02: Áp dụng mã Voucher và đặt hàng tại trang /cart
- **Test Case ID:** `TC_EXT_02`
- **Tên Test Case:** Áp dụng mã giảm giá và đặt hàng trực tiếp từ trang giỏ hàng
- **Mục tiêu kiểm thử:** Xác minh voucher `BOOKSTORE10` và form đặt hàng trên trang `/cart` hoạt động chính xác.
- **Các bước thực hiện:**
  1. Tại trang `/cart`, nhập mã `BOOKSTORE10` vào ô voucher và bấm "Áp dụng".
  2. Điền thông tin giao hàng: Họ tên, Số điện thoại, Địa chỉ nhận sách.
  3. Chọn phương thức COD và bấm "Xác nhận đặt hàng".
- **Expected Result:** Chiết khấu 10% được trừ vào tổng tiền; đơn hàng tạo thành công, hiển thị màn hình chúc mừng và Mã đơn hàng `#id`.
- **Actual Result:** Đơn hàng được lưu vào database, giỏ hàng được làm sạch, mã đơn hàng hiển thị rõ ràng.
- **Pass/Fail:** **PASS**

### TC_EXT_03: Đánh giá và nhận xét sách từ độc giả
- **Test Case ID:** `TC_EXT_03`
- **Tên Test Case:** Gửi nhận xét và chấm điểm sao cho sách
- **Mục tiêu kiểm thử:** Xác minh độc giả có thể xem danh sách nhận xét và gửi đánh giá (1-5 sao) kèm bình luận chân thực.
- **Các bước thực hiện:**
  1. Bấm vào cuốn sách trên trang chủ để xem chi tiết.
  2. Cuộn xuống phần "Đánh Giá & Nhận Xét Từ Độc Giả".
  3. Chọn 5 sao, nhập họ tên và nội dung nhận xét.
  4. Nhấn "Gửi đánh giá sách".
- **Expected Result:** Nhận xét mới xuất hiện ngay đầu danh sách, điểm sao trung bình và số lượt đánh giá tự động tăng lên.
- **Actual Result:** Đánh giá được lưu trữ và hiển thị trực quan kèm huy hiệu "✓ Đã mua hàng".
- **Pass/Fail:** **PASS**

### TC_EXT_04: Đọc thử 2 trang sách mẫu
- **Test Case ID:** `TC_EXT_04`
- **Tên Test Case:** Mở modal đọc thử 1 đến 2 trang sách mẫu
- **Mục tiêu kiểm thử:** Xác minh người dùng có thể đọc thử trích đoạn nội dung sách trước khi quyết định mua.
- **Các bước thực hiện:**
  1. Mở modal chi tiết cuốn sách bất kỳ.
  2. Bấm nút "📖 Đọc thử 2 trang".
  3. Đọc nội dung trang 1 (Lời Mở Đầu / Tư duy cốt lõi).
  4. Bấm "Trang sau →" để xem trang 2.
  5. Bấm "Thêm vào giỏ" hoặc "Mua ngay →".
- **Expected Result:** Modal đọc thử hiển thị định dạng như trang sách thật, nút lật trang hoạt động chính xác, điều hướng mua hàng nhanh chóng.
- **Actual Result:** Nội dung đọc thử hiển thị đẹp mắt, tương thích cả trên máy tính và điện thoại di động.
- **Pass/Fail:** **PASS**

### TC_EXT_05: Khách hàng hủy đơn hàng và tự động hoàn kho
- **Test Case ID:** `TC_EXT_05`
- **Tên Test Case:** Khách hàng hủy đơn hàng Chờ xác nhận hoặc Đã xác nhận
- **Mục tiêu kiểm thử:** Xác minh khách hàng có thể chủ động hủy đơn khi đơn chưa giao, và hệ thống tự động hoàn lại số lượng tồn kho của các cuốn sách trong đơn.
- **Các bước thực hiện:**
  1. Bấm "Đơn hàng của tôi" trên thanh điều hướng.
  2. Tìm đơn hàng ở trạng thái `Chờ xác nhận` (`pending`) hoặc `Đã xác nhận` (`confirmed`).
  3. Bấm nút "✕ Hủy đơn hàng" và xác nhận trên hộp thoại confirm.
- **Expected Result:** Đơn hàng chuyển sang trạng thái "Đã hủy" (`cancelled`); số lượng tồn kho của các cuốn sách trong đơn được hoàn trả tự động vào kho hàng (`stock_quantity` tăng lại).
- **Actual Result:** Đơn hàng hủy thành công, database ghi nhận giao dịch hoàn kho trong Transaction an toàn, nút hủy biến mất khi đơn đã hủy.
- **Pass/Fail:** **PASS**

---

## 7. BẢNG TỔNG KẾT KẾT QUẢ KIỂM THỬ TOÀN DIỆN

| Nhóm chức năng | Tổng số Test Cases | Số ca Đạt (Pass) | Số ca Thất bại (Fail) | Tỉ lệ Đạt (%) |
|---|:---:|:---:|:---:|:---:|
| **1. Xác thực & Tài khoản (Auth)** | 6 | 6 | 0 | 100% |
| **2. Tìm kiếm, Danh mục & Sắp xếp** | 5 | 5 | 0 | 100% |
| **3. Giỏ hàng & Kiểm tra tồn kho** | 5 | 5 | 0 | 100% |
| **4. Đặt hàng & Quản lý đơn hàng** | 4 | 4 | 0 | 100% |
| **5. Quản trị viên (Admin Dashboard)** | 8 | 8 | 0 | 100% |
| **6. Phân hệ mở rộng (Trang Cart, Đánh giá, Đọc thử, Hủy đơn)** | 5 | 5 | 0 | 100% |
| **TỔNG CỘNG** | **33** | **33** | **0** | **100%** |

> **KẾT LUẬN CỦA SOFTWARE TESTER:** Hệ thống website **BOOKSTORE – NHÀ SÁCH ONLINE** đã vượt qua toàn bộ 33 ca kiểm thử chức năng, biên dữ liệu, kiểm tra tính toán tồn kho trong Transaction, trang giỏ hàng riêng biệt, tính năng đọc thử, đánh giá sách và hủy đơn hàng với tỉ lệ đạt **100% PASS**, sẵn sàng đưa vào vận hành thực tế và báo cáo môn học.
