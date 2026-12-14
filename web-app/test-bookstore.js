"use strict";

const http = require("node:http");
const { app, server, start } = require("./server");
const { db } = require("./db");
const fs = require("node:fs");

class SessionClient {
  constructor() {
    this.cookies = {};
    this.csrfToken = "";
  }

  getCookieHeader() {
    return Object.entries(this.cookies)
      .map(([k, v]) => `${k}=${v}`)
      .join("; ");
  }

  saveCookies(headers) {
    const setCookies = headers["set-cookie"] || [];
    for (const cookieStr of setCookies) {
      const parts = cookieStr.split(";")[0].split("=");
      if (parts.length >= 2) {
        this.cookies[parts[0].trim()] = parts.slice(1).join("=").trim();
      }
    }
  }

  async init() {
    const res = await this.request("GET", "/api/bootstrap");
    if (res.data.csrfToken) this.csrfToken = res.data.csrfToken;
    return res;
  }

  async request(method, path, body = null) {
    return new Promise((resolve, reject) => {
      const headers = {
        Accept: "application/json"
      };
      const cookieHeader = this.getCookieHeader();
      if (cookieHeader) headers.Cookie = cookieHeader;
      if (this.csrfToken && !["GET", "HEAD"].includes(method.toUpperCase())) {
        headers["X-CSRF-Token"] = this.csrfToken;
      }

      let payload = null;
      if (body && typeof body === "object") {
        headers["Content-Type"] = "application/json";
        payload = JSON.stringify(body);
      }

      const req = http.request({
        hostname: "127.0.0.1",
        port: 3000,
        path,
        method: method.toUpperCase(),
        headers
      }, res => {
        let data = "";
        res.on("data", chunk => { data += chunk; });
        res.on("end", () => {
          this.saveCookies(res.headers);
          let json = {};
          try { json = JSON.parse(data); } catch { json = { text: data }; }
          if (json.csrfToken) this.csrfToken = json.csrfToken;
          resolve({
            status: res.statusCode,
            headers: res.headers,
            data: json
          });
        });
      });

      req.on("error", reject);
      if (payload) req.write(payload);
      req.end();
    });
  }
}

const results = [];

function recordTest(id, name, objective, precondition, steps, testData, expected, actual, pass) {
  results.push({
    id,
    name,
    objective,
    precondition,
    steps,
    testData,
    expected,
    actual,
    status: pass ? "PASS" : "FAIL"
  });
  const symbol = pass ? "✓ PASS" : "✗ FAIL";
  console.log(`[${symbol}] ${id}: ${name}`);
  if (!pass) console.error(`   Expected: ${expected}\n   Actual: ${actual}`);
}

async function runTests() {
  console.log("================================================================");
  console.log("KHỞI CHẠY KIỂM THỬ HỆ THỐNG WEBSITE BOOKSTORE (SOFTWARE TESTER)");
  console.log("================================================================\n");

  let serverInstance = null;
  try {
    serverInstance = await start();
  } catch (err) {
    if (err.code === "EADDRINUSE") {
      console.log("-> Máy chủ đã đang chạy tại port 3000, tiến hành kiểm thử trực tiếp trên máy chủ đang hoạt động.\n");
    } else {
      throw err;
    }
  }

  const client = new SessionClient();
  await client.init();

  // -------------------------------------------------------------------------
  // 1. KIỂM THỬ ĐĂNG KÝ (REGISTRATION)
  // -------------------------------------------------------------------------
  // TC_AUTH_01: Đăng ký thành công với thông tin hợp lệ
  const regEmail = `testuser_${Date.now()}@example.com`;
  const regRes1 = await client.request("POST", "/api/auth/register", {
    name: "Nguyễn Kiểm Thử",
    email: regEmail,
    password: "Password@123",
    phone: "0988776655"
  });
  recordTest(
    "TC_AUTH_01",
    "Đăng ký tài khoản hợp lệ",
    "Xác minh người dùng có thể tạo tài khoản thành công khi nhập đủ dữ liệu hợp lệ",
    "Chưa đăng nhập, email chưa tồn tại trong hệ thống",
    "1. Gửi POST /api/auth/register với Name, Email, Password, Phone\n2. Kiểm tra status code và thông tin user trả về",
    `Email: ${regEmail}, Password: Password@123, Name: Nguyễn Kiểm Thử`,
    "Mã phản hồi HTTP 201 (Created), tài khoản được tạo và lưu phiên đăng nhập",
    `Status ${regRes1.status}, User ID: ${regRes1.data.user?.id}, Email: ${regRes1.data.user?.email}`,
    [200, 201].includes(regRes1.status) && regRes1.data.user?.email === regEmail
  );

  // TC_AUTH_02: Đăng ký thất bại khi bỏ trống thông tin bắt buộc
  const anonClient1 = new SessionClient();
  await anonClient1.init();
  const regRes2 = await anonClient1.request("POST", "/api/auth/register", {
    name: "",
    email: "",
    password: ""
  });
  recordTest(
    "TC_AUTH_02",
    "Đăng ký khi để trống dữ liệu bắt buộc",
    "Xác minh hệ thống từ chối đăng ký và trả về lỗi phù hợp khi bỏ trống các trường bắt buộc",
    "Chưa đăng nhập",
    "1. Gửi POST /api/auth/register với các trường rỗng\n2. Kiểm tra mã lỗi và thông báo",
    "Name: '', Email: '', Password: ''",
    "Mã phản hồi HTTP 400 và thông báo lỗi VALIDATION_ERROR",
    `Status ${regRes2.status}, Error: ${regRes2.data.error}`,
    regRes2.status === 400
  );

  // TC_AUTH_03: Đăng ký thất bại với email đã tồn tại
  const anonClient2 = new SessionClient();
  await anonClient2.init();
  const regRes3 = await anonClient2.request("POST", "/api/auth/register", {
    name: "Người Dùng Trùng",
    email: "khachhang@bookstore.vn",
    password: "Password@123"
  });
  recordTest(
    "TC_AUTH_03",
    "Đăng ký với email đã tồn tại",
    "Xác minh hệ thống không cho phép trùng lặp tài khoản email",
    "Email khachhang@bookstore.vn đã có trong cơ sở dữ liệu",
    "1. Gửi POST /api/auth/register với email đã có\n2. Kiểm tra phản hồi",
    "Email: khachhang@bookstore.vn",
    "Mã phản hồi HTTP 409 hoặc 400 thông báo email đã được đăng ký",
    `Status ${regRes3.status}, Error: ${regRes3.data.error}`,
    [400, 409].includes(regRes3.status)
  );

  // -------------------------------------------------------------------------
  // 2. KIỂM THỬ ĐĂNG NHẬP (LOGIN)
  // -------------------------------------------------------------------------
  // TC_AUTH_04: Đăng nhập thành công với tài khoản đúng
  const customerClient = new SessionClient();
  await customerClient.init();
  const loginRes1 = await customerClient.request("POST", "/api/auth/login", {
    email: "khachhang@bookstore.vn",
    password: "Customer@123"
  });
  recordTest(
    "TC_AUTH_04",
    "Đăng nhập tài khoản hợp lệ",
    "Xác minh người dùng đăng nhập thành công khi nhập đúng email và mật khẩu",
    "Tài khoản khachhang@bookstore.vn đã được kích hoạt",
    "1. Gửi POST /api/auth/login với thông tin chuẩn xác\n2. Kiểm tra phiên làm việc session",
    "Email: khachhang@bookstore.vn, Pass: Customer@123",
    "Mã phản hồi HTTP 200, trả về thông tin user và role 'customer'",
    `Status ${loginRes1.status}, User: ${loginRes1.data.user?.name}, Role: ${loginRes1.data.user?.role}`,
    loginRes1.status === 200 && loginRes1.data.user?.role === "customer"
  );

  // TC_AUTH_05: Đăng nhập thất bại khi sai mật khẩu
  const anonClient3 = new SessionClient();
  await anonClient3.init();
  const loginRes2 = await anonClient3.request("POST", "/api/auth/login", {
    email: "khachhang@bookstore.vn",
    password: "WrongPassword!999"
  });
  recordTest(
    "TC_AUTH_05",
    "Đăng nhập sai mật khẩu",
    "Xác minh hệ thống từ chối đăng nhập khi người dùng nhập sai mật khẩu",
    "Tài khoản tồn tại trong hệ thống",
    "1. Gửi POST /api/auth/login với mật khẩu sai\n2. Kiểm tra phản hồi",
    "Email: khachhang@bookstore.vn, Pass: WrongPassword!999",
    "Mã phản hồi HTTP 401 thông báo sai thông tin đăng nhập",
    `Status ${loginRes2.status}, Error: ${loginRes2.data.error}`,
    loginRes2.status === 401
  );

  // TC_AUTH_06: Đăng nhập thất bại với tài khoản không tồn tại
  const anonClient4 = new SessionClient();
  await anonClient4.init();
  const loginRes3 = await anonClient4.request("POST", "/api/auth/login", {
    email: "nonexistent_9999@bookstore.vn",
    password: "SomePassword@123"
  });
  recordTest(
    "TC_AUTH_06",
    "Đăng nhập tài khoản không tồn tại",
    "Xác minh thông báo lỗi bảo mật khi email chưa đăng ký",
    "Email nonexistent_9999@bookstore.vn chưa từng được tạo",
    "1. Gửi POST /api/auth/login với email không tồn tại\n2. Kiểm tra phản hồi",
    "Email: nonexistent_9999@bookstore.vn",
    "Mã phản hồi HTTP 401",
    `Status ${loginRes3.status}, Error: ${loginRes3.data.error}`,
    loginRes3.status === 401
  );

  // -------------------------------------------------------------------------
  // 3. KIỂM THỬ TÌM KIẾM & BỘ LỌC SÁCH (CATALOG, SEARCH, FILTER, SORT)
  // -------------------------------------------------------------------------
  // TC_SEARCH_01: Tìm kiếm sách theo tên sách có tồn tại
  const searchRes1 = await customerClient.request("GET", "/api/books?search=Cam");
  const foundBook = searchRes1.data.books?.some(b => b.title.includes("Cây Cam Ngọt Của Tôi"));
  recordTest(
    "TC_SEARCH_01",
    "Tìm kiếm sách theo từ khóa tên có tồn tại",
    "Xác minh tìm kiếm trả về danh sách sách khớp với từ khóa tìm kiếm",
    "Kho sách có sách 'Cây Cam Ngọt Của Tôi'",
    "1. Gửi GET /api/books?search=Cam\n2. Kiểm tra kết quả trả về",
    "Từ khóa: 'Cam'",
    "Tìm thấy ít nhất 1 cuốn sách chứa 'Cây Cam Ngọt Của Tôi'",
    `Tìm thấy ${searchRes1.data.books?.length} cuốn, Bao gồm: ${foundBook}`,
    searchRes1.status === 200 && foundBook
  );

  // TC_SEARCH_02: Tìm kiếm sách với từ khóa không tồn tại
  const searchRes2 = await customerClient.request("GET", "/api/books?search=sachkhongtontaitrenhethong12345");
  recordTest(
    "TC_SEARCH_02",
    "Tìm kiếm sách không tồn tại",
    "Xác minh hệ thống trả về mảng rỗng khi không có sách nào khớp",
    "Hệ thống hoạt động bình thường",
    "1. Gửi GET /api/books?search=sachkhongtontaitrenhethong12345\n2. Kiểm tra số lượng kết quả",
    "Từ khóa: 'sachkhongtontaitrenhethong12345'",
    "Số lượng sách tìm thấy = 0 (Empty Array)",
    `Total: ${searchRes2.data.total}, Length: ${searchRes2.data.books?.length}`,
    searchRes2.status === 200 && searchRes2.data.books?.length === 0
  );

  // TC_FILTER_01: Lọc sách theo danh mục (Văn học)
  const filterRes1 = await customerClient.request("GET", "/api/books?category=van-hoc");
  const allVanHoc = filterRes1.data.books?.every(b => b.category === "Văn học");
  recordTest(
    "TC_FILTER_01",
    "Lọc sách theo danh mục 'Văn học'",
    "Xác minh chỉ hiển thị các cuốn sách thuộc đúng thể loại được chọn",
    "Đã có sách thuộc danh mục 'Văn học' trong cơ sở dữ liệu",
    "1. Gửi GET /api/books?category=van-hoc\n2. Kiểm tra thể loại các sách trả về",
    "Danh mục: van-hoc",
    "Tất cả sách trả về đều có category = 'Văn học'",
    `Số lượng: ${filterRes1.data.books?.length}, Đúng thể loại: ${allVanHoc}`,
    filterRes1.status === 200 && filterRes1.data.books?.length > 0 && allVanHoc
  );

  // TC_SORT_01: Sắp xếp theo giá tăng dần
  const sortRes1 = await customerClient.request("GET", "/api/books?sort=price-low");
  const pricesLow = sortRes1.data.books?.map(b => b.price);
  const isAscending = pricesLow?.every((val, i, arr) => !i || arr[i - 1] <= val);
  recordTest(
    "TC_SORT_01",
    "Sắp xếp sách theo giá tăng dần",
    "Xác minh danh sách sách được sắp xếp từ giá thấp nhất đến cao nhất",
    "Có danh sách sách với nhiều mức giá khác nhau",
    "1. Gửi GET /api/books?sort=price-low\n2. Kiểm tra thứ tự mảng giá",
    "Tham số sort: price-low",
    "Mảng giá tăng dần: Price[i] >= Price[i-1]",
    `Mức giá đầu tiên: ${pricesLow?.[0]}₫, Cuối cùng: ${pricesLow?.[pricesLow.length - 1]}₫, Hợp lệ: ${isAscending}`,
    sortRes1.status === 200 && isAscending
  );

  // TC_SORT_02: Sắp xếp theo giá giảm dần
  const sortRes2 = await customerClient.request("GET", "/api/books?sort=price-high");
  const pricesHigh = sortRes2.data.books?.map(b => b.price);
  const isDescending = pricesHigh?.every((val, i, arr) => !i || arr[i - 1] >= val);
  recordTest(
    "TC_SORT_02",
    "Sắp xếp sách theo giá giảm dần",
    "Xác minh danh sách sách được sắp xếp từ giá cao nhất đến thấp nhất",
    "Có danh sách sách với nhiều mức giá khác nhau",
    "1. Gửi GET /api/books?sort=price-high\n2. Kiểm tra thứ tự mảng giá",
    "Tham số sort: price-high",
    "Mảng giá giảm dần: Price[i] <= Price[i-1]",
    `Mức giá đầu tiên: ${pricesHigh?.[0]}₫, Cuối cùng: ${pricesHigh?.[pricesHigh.length - 1]}₫, Hợp lệ: ${isDescending}`,
    sortRes2.status === 200 && isDescending
  );

  // -------------------------------------------------------------------------
  // 4. KIỂM THỬ GIỎ HÀNG (SHOPPING CART & STOCK VALIDATION)
  // -------------------------------------------------------------------------
  // TC_CART_01: Thêm sách còn hàng vào giỏ hàng
  const cartRes1 = await customerClient.request("POST", "/api/cart/items", {
    bookId: "cay-cam-ngot",
    quantity: 2
  });
  const itemInCart = cartRes1.data.items?.find(i => i.id === "cay-cam-ngot");
  recordTest(
    "TC_CART_01",
    "Thêm sách còn hàng vào giỏ hàng",
    "Xác minh người dùng có thể thêm cuốn sách có tồn kho > 0 vào giỏ",
    "Sách 'cay-cam-ngot' có tồn kho 25 cuốn",
    "1. Gửi POST /api/cart/items với bookId 'cay-cam-ngot', số lượng = 2\n2. Kiểm tra danh sách giỏ hàng",
    "BookID: 'cay-cam-ngot', Quantity: 2",
    "Mã phản hồi HTTP 201 hoặc 200, sách được lưu vào giỏ hàng với quantity = 2",
    `Status: ${cartRes1.status}, Items trong giỏ: ${cartRes1.data.items?.length}, Quantity: ${itemInCart?.quantity}`,
    [200, 201].includes(cartRes1.status) && itemInCart?.quantity === 2
  );

  // TC_CART_02: Thêm sách có tồn kho = 0 vào giỏ hàng (Kiểm thử lỗi)
  const cartRes2 = await customerClient.request("POST", "/api/cart/items", {
    bookId: "clean-code",
    quantity: 1
  });
  recordTest(
    "TC_CART_02",
    "Thêm sách hết hàng (tồn kho = 0) vào giỏ",
    "Xác minh hệ thống ngăn chặn không cho thêm sách đã hết hàng vào giỏ",
    "Sách 'clean-code' có số lượng tồn kho = 0",
    "1. Gửi POST /api/cart/items với bookId 'clean-code' (hết hàng)\n2. Kiểm tra thông báo lỗi",
    "BookID: 'clean-code', Stock: 0, Quantity: 1",
    "Mã phản hồi HTTP 409 hoặc 400 và thông báo sách đã hết hàng",
    `Status ${cartRes2.status}, Error: ${cartRes2.data.error}`,
    [400, 409].includes(cartRes2.status)
  );

  // TC_CART_03: Cập nhật tăng số lượng sách trong giỏ
  const cartRes3 = await customerClient.request("PATCH", "/api/cart/items/cay-cam-ngot", {
    quantity: 4
  });
  const updatedItem = cartRes3.data.items?.find(i => i.id === "cay-cam-ngot");
  recordTest(
    "TC_CART_03",
    "Cập nhật số lượng sản phẩm trong giỏ",
    "Xác minh người dùng có thể tăng số lượng sách hợp lệ trong giỏ",
    "Sách 'cay-cam-ngot' đang có trong giỏ với quantity = 2",
    "1. Gửi PATCH /api/cart/items/cay-cam-ngot với quantity = 4\n2. Kiểm tra giỏ hàng",
    "Quantity mới: 4",
    "Giỏ hàng cập nhật số lượng thành 4",
    `Quantity: ${updatedItem?.quantity}`,
    cartRes3.status === 200 && updatedItem?.quantity === 4
  );

  // TC_CART_04: Cập nhật số lượng vượt quá tồn kho thực tế (Kiểm thử giá trị biên)
  const cartRes4 = await customerClient.request("PATCH", "/api/cart/items/cay-cam-ngot", {
    quantity: 9999
  });
  recordTest(
    "TC_CART_04",
    "Cập nhật số lượng vượt quá tồn kho (Biên trên)",
    "Xác minh hệ thống từ chối cập nhật số lượng vượt quá tồn kho thực tế của sách",
    "Sách 'cay-cam-ngot' có tồn kho 25 cuốn",
    "1. Gửi PATCH /api/cart/items/cay-cam-ngot với quantity = 9999\n2. Kiểm tra phản hồi lỗi",
    "Quantity yêu cầu: 9999 (Tồn kho thực tế: 25)",
    "Mã phản hồi HTTP 400 hoặc 409 từ chối do vượt quá tồn kho",
    `Status ${cartRes4.status}, Error: ${cartRes4.data.error}`,
    [400, 409].includes(cartRes4.status)
  );

  // TC_CART_05: Xóa sản phẩm khỏi giỏ hàng
  const cartRes5 = await customerClient.request("DELETE", "/api/cart/items/cay-cam-ngot");
  const hasItem = cartRes5.data.items?.some(i => i.id === "cay-cam-ngot");
  recordTest(
    "TC_CART_05",
    "Xóa sách khỏi giỏ hàng",
    "Xác minh sản phẩm được loại bỏ hoàn toàn khỏi giỏ hàng",
    "Sách 'cay-cam-ngot' đang có trong giỏ hàng",
    "1. Gửi DELETE /api/cart/items/cay-cam-ngot\n2. Kiểm tra danh sách còn lại",
    "BookID: 'cay-cam-ngot'",
    "Sách không còn xuất hiện trong giỏ hàng",
    `Sách còn trong giỏ: ${hasItem}`,
    cartRes5.status === 200 && !hasItem
  );

  // -------------------------------------------------------------------------
  // 5. KIỂM THỬ ĐẶT HÀNG & TRỪ TỒN KHO (ORDER & INVENTORY CHECK)
  // -------------------------------------------------------------------------
  // Thêm lại 2 cuốn sách 'cay-cam-ngot' vào giỏ để chuẩn bị đặt hàng
  await customerClient.request("POST", "/api/cart/items", {
    bookId: "cay-cam-ngot",
    quantity: 2
  });

  // Lấy số lượng tồn kho trước khi đặt hàng
  const bookBefore = await db("books").where({ id: "cay-cam-ngot" }).first("stock_quantity");
  const stockBefore = Number(bookBefore.stock_quantity);

  // TC_CHECKOUT_01: Đặt hàng thất bại khi bỏ trống địa chỉ
  const orderRes1 = await customerClient.request("POST", "/api/orders", {
    name: "Nguyễn Văn An",
    phone: "0912345678",
    address: "",
    payment: "cod"
  });
  recordTest(
    "TC_CHECKOUT_01",
    "Đặt hàng khi để trống địa chỉ giao",
    "Xác minh hệ thống bắt buộc phải có địa chỉ giao hàng hợp lệ",
    "Giỏ hàng có sản phẩm",
    "1. Gửi POST /api/orders với address rỗng\n2. Kiểm tra mã lỗi",
    "Name: 'Nguyễn Văn An', Phone: '0912345678', Address: ''",
    "Mã phản hồi HTTP 400 báo lỗi địa chỉ không hợp lệ",
    `Status ${orderRes1.status}, Error: ${orderRes1.data.error}`,
    orderRes1.status === 400
  );

  // TC_CHECKOUT_02: Đặt hàng thành công với thông tin đầy đủ & kiểm tra trừ tồn kho
  const orderRes2 = await customerClient.request("POST", "/api/orders", {
    name: "Nguyễn Văn An",
    phone: "0912345678",
    address: "Số 123 Đường Sách, Phường Bến Nghé, Quận 1, TP.HCM",
    note: "Giao trong giờ hành chính",
    payment: "cod",
    coupon: "BOOKSTORE10"
  });

  const placedOrder = orderRes2.data.order;
  const bookAfter = await db("books").where({ id: "cay-cam-ngot" }).first("stock_quantity");
  const stockAfter = Number(bookAfter.stock_quantity);

  recordTest(
    "TC_CHECKOUT_02",
    "Đặt hàng thành công & tự động trừ kho",
    "Xác minh đơn hàng được tạo thành công và số lượng tồn kho của sách bị trừ chính xác 2 cuốn trong Transaction",
    "Giỏ hàng có 2 cuốn 'cay-cam-ngot', thông tin người nhận hợp lệ",
    "1. Gửi POST /api/orders với thông tin giao hàng và voucher BOOKSTORE10\n2. Kiểm tra mã đơn hàng trả về\n3. Truy vấn trực tiếp database bảng Books kiểm tra StockQuantity",
    "Mã voucher: BOOKSTORE10, Số lượng đặt: 2 cuốn",
    `Tạo đơn hàng thành công (HTTP 201/200), Stock kho giảm từ ${stockBefore} xuống ${stockBefore - 2}`,
    `Status: ${orderRes2.status}, Mã đơn: #${placedOrder?.id}, Stock trước: ${stockBefore}, Stock sau: ${stockAfter}`,
    [200, 201].includes(orderRes2.status) && placedOrder?.id && stockAfter === stockBefore - 2
  );

  // TC_ORDER_01: Xem lịch sử đơn hàng của khách hàng
  const ordersListRes = await customerClient.request("GET", "/api/orders");
  const foundPlacedOrder = ordersListRes.data.orders?.some(o => o.id === placedOrder?.id);
  recordTest(
    "TC_ORDER_01",
    "Xem lịch sử đơn hàng cá nhân",
    "Xác minh khách hàng xem được danh sách đơn hàng vừa đặt",
    "Đã đăng nhập bằng tài khoản khachhang@bookstore.vn",
    "1. Gửi GET /api/orders\n2. Kiểm tra danh sách đơn hàng",
    `Mã đơn vừa đặt: #${placedOrder?.id}`,
    "Tìm thấy đơn hàng vừa tạo trong danh sách",
    `Tổng số đơn: ${ordersListRes.data.orders?.length}, Chứa đơn vừa tạo: ${foundPlacedOrder}`,
    ordersListRes.status === 200 && foundPlacedOrder
  );

  // TC_ORDER_02: Khách hàng tự hủy đơn hàng Chờ xác nhận & hoàn tồn kho tự động
  const cancelRes = await customerClient.request("PATCH", `/api/orders/${placedOrder.id}/cancel`);

  const bookRestored = await db("books").where({ id: "cay-cam-ngot" }).first("stock_quantity");
  const stockRestored = Number(bookRestored.stock_quantity);

  recordTest(
    "TC_ORDER_02",
    "Khách hàng hủy đơn & tự động hoàn kho",
    "Xác minh khách hàng có thể hủy đơn 'pending' và hệ thống tự động hoàn lại số lượng tồn kho cho sách",
    "Đơn hàng đang ở trạng thái 'pending' (Chờ xác nhận)",
    "1. Gửi PATCH /api/orders/:id/cancel\n2. Kiểm tra trạng thái đơn hàng = 'cancelled'\n3. Kiểm tra số lượng sách trong kho được hoàn trả",
    `Mã đơn: #${placedOrder?.id}`,
    `Đơn hàng chuyển sang 'cancelled', kho hoàn trả 2 cuốn về ${stockBefore}`,
    `Trạng thái trả về: ${cancelRes.status}, Stock sau hoàn: ${stockRestored}`,
    cancelRes.status === 200 && stockRestored === stockBefore
  );

  // -------------------------------------------------------------------------
  // 6. KIỂM THỬ KHU VỰC QUẢN TRỊ VIÊN (ADMIN DASHBOARD & CRUD)
  // -------------------------------------------------------------------------
  // TC_ADMIN_01: Đăng nhập Admin thành công
  const adminClient = new SessionClient();
  await adminClient.init();
  const adminLoginRes = await adminClient.request("POST", "/api/auth/login", {
    email: "admin@bookstore.vn",
    password: "Admin@123456"
  });

  recordTest(
    "TC_ADMIN_01",
    "Đăng nhập Admin thành công",
    "Xác minh quản trị viên đăng nhập vào quyền quản trị hệ thống",
    "Tài khoản admin@bookstore.vn với role 'admin'",
    "1. Gửi POST /api/auth/login với tài khoản admin\n2. Kiểm tra role trả về",
    "Email: admin@bookstore.vn, Pass: Admin@123456",
    "Mã phản hồi HTTP 200, role = 'admin'",
    `Status ${adminLoginRes.status}, Role: ${adminLoginRes.data.user?.role}`,
    adminLoginRes.status === 200 && adminLoginRes.data.user?.role === "admin"
  );

  // TC_ADMIN_02: Thống kê tổng quan Admin
  const summaryRes = await adminClient.request("GET", "/api/admin/summary");
  recordTest(
    "TC_ADMIN_02",
    "Thống kê tổng quan hệ thống Admin",
    "Xác minh trang quản trị lấy được số liệu thống kê: Tổng số sách, đơn hàng, doanh thu",
    "Đã đăng nhập quyền Admin",
    "1. Gửi GET /api/admin/summary\n2. Kiểm tra các trường dữ liệu thống kê",
    "Endpoint: /api/admin/summary",
    "Trả về các chỉ số: books, orders, revenue, lowStock",
    `Books: ${summaryRes.data.books}, Orders: ${summaryRes.data.orders}, Revenue: ${summaryRes.data.revenue}₫`,
    summaryRes.status === 200 && Number.isFinite(Number(summaryRes.data.books))
  );

  // TC_ADMIN_03: Thêm sách mới thành công
  const addBookRes1 = await adminClient.request("POST", "/api/admin/books", {
    title: "Sách Kiểm Thử Phần Mềm Tự Động",
    author: "Nguyễn Văn Tester",
    category: "Công nghệ thông tin",
    price: 150000,
    oldPrice: 180000,
    stock: 30,
    publisher: "NXB Bách Khoa",
    isbn: `978-604-${Date.now().toString().slice(-6)}`,
    description: "Cuốn sách hướng dẫn kiểm thử tự động toàn diện."
  });

  const createdBookId = addBookRes1.data.book?.id;
  recordTest(
    "TC_ADMIN_03",
    "Admin thêm sách mới hợp lệ",
    "Xác minh Admin có thể thêm một cuốn sách mới vào kho",
    "Đăng nhập quyền Admin, thông tin sách đầy đủ",
    "1. Gửi POST /api/admin/books với tiêu đề, tác giả, giá, tồn kho\n2. Kiểm tra dữ liệu được lưu",
    "Tiêu đề: Sách Kiểm Thử Phần Mềm Tự Động, Giá: 150.000₫, Tồn kho: 30",
    "Mã phản hồi HTTP 201 hoặc 200, sách mới được tạo với ID hợp lệ",
    `Status ${addBookRes1.status}, Book ID: ${createdBookId}, Title: ${addBookRes1.data.book?.title}`,
    [200, 201].includes(addBookRes1.status) && createdBookId
  );

  // TC_ADMIN_04: Thêm sách mới thất bại khi giá âm hoặc tiêu đề rỗng
  const addBookRes2 = await adminClient.request("POST", "/api/admin/books", {
    title: "",
    author: "Unknown",
    price: -5000,
    stock: 10,
    category: "Văn học"
  });
  recordTest(
    "TC_ADMIN_04",
    "Admin thêm sách khi giá âm hoặc tên rỗng",
    "Xác minh hệ thống từ chối thêm sách khi dữ liệu không hợp lệ",
    "Đăng nhập quyền Admin",
    "1. Gửi POST /api/admin/books với title rỗng và price = -5000\n2. Kiểm tra phản hồi lỗi",
    "Title: '', Price: -5000",
    "Mã phản hồi HTTP 400",
    `Status ${addBookRes2.status}, Error: ${addBookRes2.data.error}`,
    addBookRes2.status === 400
  );

  // TC_ADMIN_05: Sửa thông tin sách và cập nhật tồn kho
  const editBookRes = await adminClient.request("PATCH", `/api/admin/books/${createdBookId}`, {
    title: "Sách Kiểm Thử Phần Mềm Nâng Cao (Đã Cập Nhật)",
    author: "Nguyễn Văn Tester",
    category: "Công nghệ thông tin",
    price: 175000,
    stock: 45,
    publisher: "NXB Bách Khoa"
  });
  recordTest(
    "TC_ADMIN_05",
    "Admin sửa thông tin sách",
    "Xác minh Admin cập nhật được giá và số lượng tồn kho của sách",
    "Cuốn sách đã tồn tại trong cơ sở dữ liệu",
    "1. Gửi PATCH /api/admin/books/:id với giá mới 175.000₫ và stock = 45\n2. Kiểm tra thông tin cập nhật",
    "Price mới: 175000, Stock mới: 45",
    "Mã phản hồi HTTP 200, giá và tồn kho được cập nhật",
    `Status ${editBookRes.status}, Giá mới: ${editBookRes.data.book?.price}₫, Stock: ${editBookRes.data.book?.stock}`,
    editBookRes.status === 200 && editBookRes.data.book?.price === 175000 && editBookRes.data.book?.stock === 45
  );

  // TC_ADMIN_06: Xóa sách khỏi kho
  const deleteBookRes = await adminClient.request("DELETE", `/api/admin/books/${createdBookId}`);
  const checkDeleted = await db("books").where({ id: createdBookId }).first();
  recordTest(
    "TC_ADMIN_06",
    "Admin xóa sách khỏi kho",
    "Xác minh cuốn sách được xóa an toàn khỏi hệ thống",
    "Cuốn sách tồn tại trong hệ thống",
    "1. Gửi DELETE /api/admin/books/:id\n2. Truy vấn trực tiếp database kiểm tra cuốn sách",
    `BookID: ${createdBookId}`,
    "Sách bị xóa hoàn toàn hoặc chuyển sang status inactive",
    `Status ${deleteBookRes.status}, Tồn tại trong DB: ${checkDeleted ? checkDeleted.status : "Đã xóa hẳn"}`,
    deleteBookRes.status === 200 && (!checkDeleted || checkDeleted.status === "inactive")
  );

  // TC_ADMIN_07: Quản lý danh mục (Thêm danh mục mới)
  const addCatRes = await adminClient.request("POST", "/api/admin/categories", {
    name: `Danh Mục Test ${Date.now()}`,
    description: "Mô tả danh mục kiểm thử"
  });
  recordTest(
    "TC_ADMIN_07",
    "Admin thêm danh mục sách mới",
    "Xác minh Admin có thể thêm danh mục thể loại sách mới vào hệ thống",
    "Đăng nhập quyền Admin",
    "1. Gửi POST /api/admin/categories với tên và mô tả danh mục\n2. Kiểm tra phản hồi",
    "Tên danh mục mới",
    "Mã phản hồi HTTP 201 hoặc 200, danh mục được lưu thành công",
    `Status ${addCatRes.status}, Category ID: ${addCatRes.data.category?.id}`,
    [200, 201].includes(addCatRes.status) && addCatRes.data.category?.id
  );

  // TC_ADMIN_08: Quản lý và cập nhật trạng thái đơn hàng
  // Thêm sách vào giỏ trước khi tạo đơn hàng mới để admin cập nhật
  await customerClient.request("POST", "/api/cart/items", {
    bookId: "nha-gia-kim",
    quantity: 1
  });

  const testOrderForAdminRes = await customerClient.request("POST", "/api/orders", {
    name: "Khách Kiểm Thử Đơn",
    phone: "0933221100",
    address: "Số 99 Đường Test, Quận 1, TP.HCM",
    note: "Đơn test admin status",
    payment: "cod"
  });
  const testOrderId = testOrderForAdminRes.data.order?.id;

  let updateStatusSuccess = false;
  let statusAfter = "";

  if (testOrderId) {
    // pending -> confirmed
    const statusRes = await adminClient.request("PATCH", `/api/admin/orders/${testOrderId}/status`, {
      status: "confirmed"
    });
    updateStatusSuccess = statusRes.status === 200;
    statusAfter = statusRes.data.order?.status;
  }

  recordTest(
    "TC_ADMIN_08",
    "Admin cập nhật trạng thái đơn hàng",
    "Xác minh quản trị viên có thể đổi trạng thái đơn hàng theo đúng quy trình nghiệp vụ (pending -> confirmed)",
    "Có đơn hàng đang ở trạng thái pending",
    "1. Gửi PATCH /api/admin/orders/:id/status với status = 'confirmed'\n2. Kiểm tra trạng thái đơn được cập nhật",
    `Mã đơn: #${testOrderId}, Trạng thái mới: confirmed`,
    "Mã phản hồi HTTP 200, trạng thái được cập nhật thành 'confirmed'",
    `Cập nhật thành công: ${updateStatusSuccess}, Trạng thái mới: ${statusAfter}`,
    updateStatusSuccess && statusAfter === "confirmed"
  );

  // -------------------------------------------------------------------------
  // TỔNG KẾT KẾT QUẢ KIỂM THỬ
  // -------------------------------------------------------------------------
  console.log("\n================================================================");
  console.log("TỔNG HỢP KẾT QUẢ BÁO CÁO KIỂM THỬ (TEST SUMMARY REPORT)");
  console.log("================================================================");
  const passCount = results.filter(r => r.status === "PASS").length;
  const failCount = results.filter(r => r.status === "FAIL").length;
  const passRate = Math.round((passCount / results.length) * 100);

  console.log(`Tổng số Test Case đã chạy : ${results.length}`);
  console.log(`Số Test Case ĐẠT (PASS)   : ${passCount}`);
  console.log(`Số Test Case THẤT BẠI     : ${failCount}`);
  console.log(`Tỉ lệ thành công (Pass Rate): ${passRate}%`);
  console.log("================================================================\n");

  fs.writeFileSync("test-results.json", JSON.stringify({
    timestamp: new Date().toISOString(),
    total: results.length,
    passed: passCount,
    failed: failCount,
    passRate: `${passRate}%`,
    results
  }, null, 2));

  if (serverInstance && typeof serverInstance.close === "function") {
    serverInstance.close(() => {
      process.exit(failCount === 0 ? 0 : 1);
    });
  } else {
    process.exit(failCount === 0 ? 0 : 1);
  }
}

runTests().catch(err => {
  console.error("Lỗi khi chạy kiểm thử:", err);
  process.exit(1);
});
