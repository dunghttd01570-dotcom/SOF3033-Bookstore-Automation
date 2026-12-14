"use strict";

const BOOK_SEED = [
  { id: "cay-cam-ngot", title: "Cây Cam Ngọt Của Tôi", author: "José Mauro de Vasconcelos", category: "Văn học", price: 86000, oldPrice: 108000, rating: 4.9, reviews: 312, stock: 25, isbn: "978-604-1-22589-7", publisher: "Nhã Nam", year: 2024, color: "orange", badge: "BÁN CHẠY", bestseller: true, isNew: false, coverImageUrl: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=600&q=80", description: "Câu chuyện đầy xúc động về cậu bé Zezé nghịch ngợm, thông minh và giàu trí tưởng tượng. Một tác phẩm kinh điển về tuổi thơ, tình yêu thương và những mất mát đầu đời làm lay động hàng triệu trái tim độc giả trên khắp thế giới." },
  { id: "nha-gia-kim", title: "Nhà Giả Kim", author: "Paulo Coelho", category: "Tiểu thuyết", price: 71000, oldPrice: 89000, rating: 4.8, reviews: 285, stock: 35, isbn: "978-604-1-20487-8", publisher: "Nhã Nam", year: 2023, color: "gold", badge: "−20%", bestseller: true, isNew: false, coverImageUrl: "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=600&q=80", description: "Hành trình của chàng chăn cừu Santiago đi tìm kho báu ở Kim Tự Tháp Ai Cập và khám phá ra rằng: Khi bạn thực sự khao khát một điều gì, cả vũ trụ sẽ hợp lực giúp bạn đạt được điều đó." },
  { id: "dac-nhan-tam", title: "Đắc Nhân Tâm", author: "Dale Carnegie", category: "Kỹ năng sống", price: 76000, oldPrice: 95000, rating: 4.9, reviews: 420, stock: 50, isbn: "978-604-58-7123-2", publisher: "First News", year: 2024, color: "blue", badge: "BÁN CHẠY", bestseller: true, isNew: false, coverImageUrl: "https://images.unsplash.com/photo-1589829085413-56de8ae18c73?auto=format&fit=crop&w=600&q=80", description: "Cuốn sách nghệ thuật thu phục lòng người bán chạy nhất mọi thời đại. Đắc Nhân Tâm đưa ra những chỉ dẫn thực tế và sâu sắc về cách ứng xử, giao tiếp và xây dựng mối quan hệ chân thành, bền vững." },
  { id: "atomic-habits", title: "Atomic Habits - Thay Đổi Tí Hon Hiệu Quả Bất Ngờ", author: "James Clear", category: "Kỹ năng sống", price: 139000, oldPrice: 189000, rating: 4.9, reviews: 198, stock: 40, isbn: "978-604-1-18239-8", publisher: "NXB Thế Giới", year: 2024, color: "ochre", badge: "−26%", bestseller: true, isNew: true, coverImageUrl: "https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&w=600&q=80", description: "Một hệ thống đã được chứng minh giúp bạn cải thiện bản thân mỗi ngày 1%. Bằng cách tập trung vào thói quen nguyên tử nhỏ bé, bạn sẽ đạt được kết quả phi thường trong công việc và cuộc sống." },
  { id: "rung-na-uy", title: "Rừng Na Uy", author: "Haruki Murakami", category: "Văn học", price: 118000, oldPrice: 140000, rating: 4.8, reviews: 195, stock: 20, isbn: "978-604-1-19384-4", publisher: "Nhã Nam", year: 2023, color: "green", badge: "MỚI", bestseller: true, isNew: true, coverImageUrl: "https://images.unsplash.com/photo-1532012164546-f432f2e3777a?auto=format&fit=crop&w=600&q=80", description: "Một khúc ca dịu buồn về tuổi trẻ, tình yêu và ký ức, qua ngòi bút hoài niệm và sâu lắng của Haruki Murakami. Tác phẩm đã trở thành biểu tượng văn học của giới trẻ nhiều thế hệ." },
  { id: "tu-duy-nhanh-va-cham", title: "Tư Duy Nhanh Và Chậm", author: "Daniel Kahneman", category: "Tâm lý học", price: 168000, oldPrice: 210000, rating: 4.8, reviews: 167, stock: 18, isbn: "978-604-1-15502-2", publisher: "NXB Thế Giới", year: 2023, color: "stone", badge: "−20%", bestseller: false, isNew: false, coverImageUrl: "https://images.unsplash.com/photo-1506880018603-83d5b814b5a6?auto=format&fit=crop&w=600&q=80", description: "Tác phẩm kinh điển của nhà kinh tế học đoạt giải Nobel Daniel Kahneman, giải mã hai hệ thống định hình cách ta suy nghĩ: Hệ thống 1 nhanh chóng, trực giác và Hệ thống 2 chậm rãi, logic." },
  { id: "khoi-nghiep-tinh-gon", title: "Khởi Nghiệp Tinh Gọn", author: "Eric Ries", category: "Kinh tế", price: 125000, oldPrice: 160000, rating: 4.7, reviews: 142, stock: 22, isbn: "978-604-1-12901-4", publisher: "NXB Trẻ", year: 2024, color: "blue", badge: "−22%", bestseller: false, isNew: true, coverImageUrl: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=600&q=80", description: "Mô hình khởi nghiệp hiện đại giúp các doanh nghiệp và nhà sáng lập kiểm tra ý tưởng nhanh chóng, giảm thiểu lãng phí và thích ứng linh hoạt với thị trường." },
  { id: "tam-ly-hoc-ve-tien", title: "Tâm Lý Học Về Tiền", author: "Morgan Housel", category: "Kinh tế", price: 115000, oldPrice: 145000, rating: 4.9, reviews: 230, stock: 30, isbn: "978-604-1-19821-4", publisher: "NXB Trẻ", year: 2024, color: "teal", badge: "BÁN CHẠY", bestseller: true, isNew: true, coverImageUrl: "https://images.unsplash.com/photo-1559526324-4b87b5e36e44?auto=format&fit=crop&w=600&q=80", description: "Tiền bạc không chỉ là toán học mà là hành vi tâm lý. Cuốn sách chia sẻ 19 câu chuyện ngắn khám phá cách con người suy nghĩ về tiền và cách ra quyết định tài chính khôn ngoan hơn." },
  { id: "clean-code", title: "Clean Code - Mã Sạch", author: "Robert C. Martin", category: "Công nghệ thông tin", price: 245000, oldPrice: 290000, rating: 4.9, reviews: 180, stock: 0, isbn: "978-0-13-235088-4", publisher: "NXB Khoa Học Kỹ Thuật", year: 2023, color: "burgundy", badge: "HẾT HÀNG", bestseller: false, isNew: false, coverImageUrl: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=600&q=80", description: "Cuốn cẩm nang kinh điển của mọi lập trình viên chuyên nghiệp. Hướng dẫn chi tiết cách viết code rõ ràng, dễ đọc, dễ bảo trì và tránh những sai lầm thiết kế phổ biến." },
  { id: "lap-trinh-web-hien-dai", title: "Lập Trình Web Hiện Đại Với JavaScript & Node.js", author: "John Duckett", category: "Công nghệ thông tin", price: 198000, oldPrice: 240000, rating: 4.8, reviews: 115, stock: 15, isbn: "978-604-58-8821-6", publisher: "NXB Thông Tin & Truyền Thông", year: 2024, color: "blue", badge: "MỚI", bestseller: false, isNew: true, coverImageUrl: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=600&q=80", description: "Tài liệu học lập trình Web toàn diện từ căn bản đến nâng cao: HTML5, CSS3, JavaScript ES6+, RESTful API, Express và cách kết nối cơ sở dữ liệu." },
  { id: "totto-chan", title: "Totto-chan Bên Cửa Sổ", author: "Kuroyanagi Tetsuko", category: "Thiếu nhi", price: 78000, oldPrice: 98000, rating: 4.9, reviews: 310, stock: 45, isbn: "978-604-1-10890-0", publisher: "Nhã Nam", year: 2023, color: "rose", badge: "YÊU THÍCH", bestseller: true, isNew: false, coverImageUrl: "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=600&q=80", description: "Tuổi thơ hồn nhiên của cô bé Totto-chan tại ngôi trường Tomoe với những toa tàu điện làm lớp học. Tác phẩm nhắc nhở người lớn rằng mỗi đứa trẻ đều là một tài năng cần được tôn trọng." },
  { id: "hoang-tu-be", title: "Hoàng Tử Bé", author: "Antoine de Saint-Exupéry", category: "Thiếu nhi", price: 59000, oldPrice: 75000, rating: 4.9, reviews: 260, stock: 38, isbn: "978-604-1-11234-9", publisher: "NXB Kim Đồng", year: 2023, color: "gold", badge: "−21%", bestseller: true, isNew: false, coverImageUrl: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80", description: "Một kiệt tác văn học thế giới dành cho thiếu nhi và cả những người lớn từng là trẻ con. Câu chuyện về hoàng tử bé rời tiểu hành tinh B612 để đi tìm ý nghĩa của tình bạn và tình yêu." },
  { id: "di-tim-le-song", title: "Đi Tìm Lẽ Sống", author: "Viktor E. Frankl", category: "Tâm lý học", price: 88000, oldPrice: 110000, rating: 4.9, reviews: 175, stock: 28, isbn: "978-604-1-09528-0", publisher: "Nhã Nam", year: 2022, color: "stone", badge: "−20%", bestseller: false, isNew: false, coverImageUrl: "https://images.unsplash.com/photo-1476275466078-4007374efbbe?auto=format&fit=crop&w=600&q=80", description: "Từ trải nghiệm phi thường trong trại tập trung Auschwitz, bác sĩ tâm thần Viktor Frankl viết về ý nghĩa cuộc sống và sức mạnh bất khuất của ý chí con người khi đối diện với đau thương." },
  { id: "mat-biec", title: "Mắt Biếc", author: "Nguyễn Nhật Ánh", category: "Văn học", price: 82000, oldPrice: 105000, rating: 4.9, reviews: 340, stock: 42, isbn: "978-604-1-14321-8", publisher: "NXB Trẻ", year: 2023, color: "teal", badge: "BÁN CHẠY", bestseller: true, isNew: false, coverImageUrl: "https://images.unsplash.com/photo-1519791883288-dc8bd696e667?auto=format&fit=crop&w=600&q=80", description: "Mối tình đơn phương da diết của chàng trai Ngạn dành cho cô bạn Hà Lan có đôi mắt biếc. Một tác phẩm lãng mạn gắn liền với tuổi học trò xứ Đo Đo bình dị và nên thơ." },
  { id: "buoc-cham-lai", title: "Bước Chậm Lại Giữa Thế Gian Vội Vã", author: "Hae Min", category: "Kỹ năng sống", price: 92000, oldPrice: 115000, rating: 4.7, reviews: 155, stock: 33, isbn: "978-604-1-13357-8", publisher: "Nhã Nam", year: 2024, color: "sage", badge: "MỚI", bestseller: false, isNew: true, coverImageUrl: "https://images.unsplash.com/photo-1507842229451-79b1be886a20?auto=format&fit=crop&w=600&q=80", description: "Những lời nhắn nhủ dịu dàng về cách tĩnh tâm, học cách nghỉ ngơi, yêu thương bản thân và nhìn thế giới bằng con mắt bao dung giữa guồng quay vội vã của cuộc sống hiện đại." },
  { id: "tuoi-tre-dang-gia-bao-nhieu", title: "Tuổi Trẻ Đáng Giá Bao Nhiêu?", author: "Rosie Nguyễn", category: "Kỹ năng sống", price: 79000, oldPrice: 99000, rating: 4.8, reviews: 220, stock: 40, isbn: "978-604-1-16789-7", publisher: "Nhã Nam", year: 2023, color: "orange", badge: "−20%", bestseller: true, isNew: false, coverImageUrl: "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=600&q=80", description: "Cuốn sách thức tỉnh người trẻ sống hết mình: Học để khai phóng, Đọc để mở rộng tầm nhìn, Đi để trải nghiệm và Làm việc để tìm ra đam mê đích thực của cuộc đời." },
  { id: "english-grammar-in-use", title: "English Grammar In Use", author: "Raymond Murphy", category: "Ngoại ngữ", price: 185000, oldPrice: 230000, rating: 4.9, reviews: 188, stock: 19, isbn: "978-1-10-845765-1", publisher: "Cambridge University Press", year: 2024, color: "blue", badge: "ĐỀ CỬ", bestseller: false, isNew: true, coverImageUrl: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=600&q=80", description: "Bộ giáo trình ngữ pháp tiếng Anh trung cấp số 1 thế giới của Cambridge. Trình bày khoa học với 1 trang lý thuyết dễ hiểu và 1 trang bài tập ứng dụng thực tế." },
  { id: "day-con-lam-giau-tap-1", title: "Dạy Con Làm Giàu (Tập 1)", author: "Robert T. Kiyosaki", category: "Kinh tế", price: 85000, oldPrice: 110000, rating: 4.8, reviews: 275, stock: 36, isbn: "978-604-1-14456-7", publisher: "NXB Trẻ", year: 2023, color: "gold", badge: "−23%", bestseller: true, isNew: false, coverImageUrl: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=600&q=80", description: "Cuốn sách mở ra tư duy tài chính khác biệt giữa Người cha giàu và Người cha nghèo. Hiểu rõ tài sản và tiêu sản, làm cho đồng tiền phải làm việc chăm chỉ vì bạn." }
];

const STATUS_FLOW = ["pending", "confirmed", "shipping", "delivered", "cancelled"];
const STATUS_LABELS = {
  pending: "Chờ xác nhận",
  confirmed: "Đã xác nhận",
  shipping: "Đang giao",
  delivered: "Đã giao",
  cancelled: "Đã hủy"
};

function freshState() {
  return {
    books: [],
    cart: [],
    favorites: [],
    orders: [],
    incidents: [],
    reviews: [],
    categories: [],
    authors: [],
    publishers: [],
    profile: null,
    coupon: "",
    couponDiscount: 0
  };
}

let state = freshState();
let activeCategory = "all";
let activeShelf = "all";
let searchTerm = "";
let showAllBooks = false;
let catalogPage = 1;
let catalogTotal = 0;
let catalogTimer;
const CATALOG_PAGE_SIZE = 24;
let currentAdminTab = "overview";
let adminSearchTerm = "";
let analyticsRange = null;
let lastFocus = null;
let toastTimer;
let csrfToken = "";
let socketConnection = null;
let adminContext = false;
let bootstrapPromise = null;

async function apiRequest(url, options = {}) {
  const headers = { Accept: "application/json", ...(options.headers || {}) };
  let body = options.body;
  if (body !== undefined && !(body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(body);
  }
  if (csrfToken && options.method && !["GET", "HEAD"].includes(options.method.toUpperCase())) {
    headers["X-CSRF-Token"] = csrfToken;
  }
  let response;
  try {
    response = await fetch(url, { ...options, headers, body, credentials: "same-origin" });
  } catch (error) {
    console.error("Lỗi kết nối máy chủ BOOKSTORE:", error);
    throw new Error("Không thể kết nối máy chủ. Vui lòng kiểm tra và thử lại.");
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 401 && adminContext) renderAdminLogin();
    const error = new Error(data.error || "Yêu cầu không thành công. Vui lòng thử lại.");
    error.status = response.status;
    error.code = data.code;
    throw error;
  }
  if (data.csrfToken) csrfToken = data.csrfToken;
  return data;
}

function applyBootstrap(data) {
  csrfToken = data.csrfToken || csrfToken;
  state.books = Array.isArray(data.books) ? data.books : [];
  state.cart = Array.isArray(data.cart) ? data.cart : [];
  state.favorites = Array.isArray(data.favorites) ? data.favorites : [];
  state.orders = Array.isArray(data.orders) ? data.orders : [];
  state.incidents = Array.isArray(data.incidents) ? data.incidents : [];
  state.categories = Array.isArray(data.categories) ? data.categories : [];
  state.authors = Array.isArray(data.authors) ? data.authors : [];
  state.publishers = Array.isArray(data.publishers) ? data.publishers : [];
  state.profile = data.user || null;
  renderStoreCategories();
  updateCartBadge();
  renderNavAuth();
}

function renderNavAuth() {
  const container = document.getElementById("auth-nav-container");
  if (!container) return;
  if (state.profile) {
    const initials = escapeHtml(state.profile.name.slice(0, 2).toUpperCase());
    const isAdmin = state.profile.role === "admin";
    container.innerHTML = `
      <div style="display:flex; align-items:center; gap:8px;">
        <button class="user-menu-btn" data-action="account" title="Xem thông tin tài khoản">
          <span class="avatar-mini">${initials}</span>
          <span>${escapeHtml(state.profile.name)}</span>
        </button>
        <button class="btn-nav-login" data-action="view-orders" style="padding:7px 12px; font-size:12.5px;">Đơn hàng</button>
        ${isAdmin ? `<a href="/admin" class="btn-nav-login" style="background:#0f2e59; color:#fff; border-color:#0f2e59; padding:7px 12px; font-size:12.5px;">Quản trị</a>` : ""}
        <button class="btn-nav-login" data-action="logout" title="Đăng xuất" style="padding:7px 12px; font-size:12.5px;">Thoát</button>
      </div>
    `;
  } else {
    container.innerHTML = `
      <button class="btn-nav-login" data-action="login">Đăng nhập</button>
      <button class="btn-nav-register" data-action="register">Đăng ký</button>
    `;
  }
}

function renderStoreCategories() {
  const styles = ["cream", "sage", "rose", "blue"];
  const symbols = ["📖", "💼", "🌱", "💻", "🧸", "🧠", "🌐"];
  const categories = state.categories.filter(category => category.active !== false);
  const filterList = document.getElementById("category-filters");
  const categoryGrid = document.getElementById("category-grid");

  if (filterList) {
    filterList.innerHTML = `<button class="filter-pill${activeCategory === "all" ? " active" : ""}" data-filter="all">Tất cả</button>${categories.map(category => `<button class="filter-pill${activeCategory === category.name ? " active" : ""}" data-filter="${escapeHtml(category.name)}">${escapeHtml(category.name)}</button>`).join("")}`;
  }

  if (categoryGrid) {
    categoryGrid.innerHTML = categories.map((category, index) => {
      const sym = symbols[index % symbols.length];
      const style = styles[index % styles.length];
      return `<button class="category-tile" data-category="${escapeHtml(category.name)}">
        <span class="category-symbol category-symbol-${style}">${sym}</span>
        <span>
          <strong>${escapeHtml(category.name)}</strong>
          <small>${escapeHtml(category.description || "Khám phá tủ sách tuyển chọn")}</small>
        </span>
        <span class="tile-arrow">↗</span>
      </button>`;
    }).join("");
  }

  const authorFilter = document.getElementById("filter-author");
  const publisherFilter = document.getElementById("filter-publisher");
  if (authorFilter) {
    authorFilter.innerHTML = `<option value="">Tất cả tác giả</option>${state.authors.map(author => `<option value="${escapeHtml(author)}">${escapeHtml(author)}</option>`).join("")}`;
  }
  if (publisherFilter) {
    publisherFilter.innerHTML = `<option value="">Tất cả NXB</option>${state.publishers.map(pub => `<option value="${escapeHtml(pub)}">${escapeHtml(pub)}</option>`).join("")}`;
  }
}

function catalogQuery(page = 1) {
  const params = new URLSearchParams({ page: String(page), limit: String(CATALOG_PAGE_SIZE) });
  if (searchTerm) params.set("search", searchTerm);
  if (activeCategory !== "all") params.set("category", activeCategory);
  if (activeShelf !== "all") params.set("shelf", activeShelf);
  const sort = document.getElementById("sort-books")?.value;
  if (sort) params.set("sort", sort);
  const author = document.getElementById("filter-author")?.value;
  const publisher = document.getElementById("filter-publisher")?.value;
  const minPrice = document.getElementById("filter-min-price")?.value;
  const maxPrice = document.getElementById("filter-max-price")?.value;
  const stock = document.getElementById("filter-stock")?.value;
  if (author) params.set("author", author);
  if (publisher) params.set("publisher", publisher);
  if (minPrice) params.set("minPrice", minPrice);
  if (maxPrice) params.set("maxPrice", maxPrice);
  if (stock) params.set("inStock", stock);
  return params.toString();
}

async function loadCatalog(append = false) {
  if (!append) catalogPage = 1;
  try {
    const data = await apiRequest(`/api/books?${catalogQuery(catalogPage)}`);
    catalogTotal = Number(data.total || 0);
    if (append) {
      state.books = [...state.books, ...data.books.filter(b => !state.books.some(item => item.id === b.id))];
    } else {
      state.books = data.books;
    }
    renderBooks();
  } catch (error) {
    showToast(error.message, true);
  }
}

async function refreshBootstrap() {
  if (bootstrapPromise) return bootstrapPromise;
  bootstrapPromise = apiRequest("/api/bootstrap")
    .then(data => { applyBootstrap(data); return data; })
    .finally(() => { bootstrapPromise = null; });
  return bootstrapPromise;
}

function ensureSocket() {
  if (socketConnection || typeof io === "undefined") return;
  socketConnection = io({ withCredentials: true });
  socketConnection.on("order:new", data => {
    state.orders = [data, ...state.orders.filter(item => item.id !== data.id)];
    updateCartBadge();
    showToast(`Có đơn hàng mới #${data.id}!`);
  });
  socketConnection.on("order:status", data => {
    const order = state.orders.find(item => item.id === data.id);
    if (order) order.status = data.status;
    updateCartBadge();
    showToast(`Đơn hàng #${data.id} đã chuyển sang: ${STATUS_LABELS[data.status] || data.status}`);
  });
}

function setCartItems(items) {
  state.cart = Array.isArray(items) ? items : [];
  updateCartBadge();
  renderCart();
  if (document.body.dataset.page === "cart") {
    renderDedicatedCartPage();
  }
}

function setFavoriteItems(ids) {
  state.favorites = Array.isArray(ids) ? ids : [];
  renderBooks();
}

function escapeHtml(value) {
  if (value == null) return "";
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function money(value) {
  return `${Number(value || 0).toLocaleString("vi-VN")}₫`;
}

function getBook(id) {
  return state.books.find(book => book.id === id);
}

function getBookCode(book) {
  return book?.isbn || String(book?.id || "").toUpperCase();
}

function generateValidIsbn13() {
  const prefix = "978604";
  const body = String(Math.floor(100000 + Math.random() * 900000));
  const twelve = prefix + body;
  let sum = 0;
  for (let i = 0; i < 12; i += 1) {
    sum += Number(twelve[i]) * (i % 2 === 0 ? 1 : 3);
  }
  const check = (10 - (sum % 10)) % 10;
  return `978-604-${body.slice(0, 2)}-${body.slice(2)}-${check}`;
}

function normalizeEan13Digits(rawCode, fallbackSeed = "") {
  const digits = String(rawCode || "").replace(/\D/g, "");
  if (digits.length === 13) return digits;
  if (digits.length === 12) {
    let sum = 0;
    for (let i = 0; i < 12; i += 1) sum += Number(digits[i]) * (i % 2 === 0 ? 1 : 3);
    return digits + String((10 - (sum % 10)) % 10);
  }
  let hash = 0;
  const seed = String(rawCode || fallbackSeed || "BOOKSTORE");
  for (let i = 0; i < seed.length; i += 1) {
    hash = ((hash * 31) + seed.charCodeAt(i)) % 1000000000;
  }
  const twelve = `978${String(hash).padStart(9, "0").slice(0, 9)}`;
  let sum = 0;
  for (let i = 0; i < 12; i += 1) sum += Number(twelve[i]) * (i % 2 === 0 ? 1 : 3);
  return twelve + String((10 - (sum % 10)) % 10);
}

function encodeEan13Bits(ean13) {
  const L = ["0001101", "0011001", "0010011", "0111101", "0100011", "0110001", "0101111", "0111011", "0110111", "0001011"];
  const G = ["0100111", "0110011", "0011011", "0100001", "0011101", "0111001", "0000101", "0010001", "0001001", "0010111"];
  const R = ["1110010", "1100110", "1101100", "1000010", "1011100", "1001110", "1010000", "1000100", "1001000", "1110100"];
  const PARITY = ["LLLLLL", "LLGLGG", "LLGGLG", "LLGGGL", "LGLLGG", "LGGLLG", "LGGGLL", "LGLGLG", "LGLGGL", "LGGLGL"];

  const first = Number(ean13[0]);
  const parity = PARITY[first];
  let bits = "101";
  for (let i = 1; i <= 6; i += 1) {
    const d = Number(ean13[i]);
    bits += parity[i - 1] === "L" ? L[d] : G[d];
  }
  bits += "01010";
  for (let i = 7; i <= 12; i += 1) {
    bits += R[Number(ean13[i])];
  }
  bits += "101";
  return bits;
}

function renderIsbnBarcodeSticker(book) {
  const displayCode = getBookCode(book);
  const ean13 = normalizeEan13Digits(book?.isbn, book?.id);
  const bits = encodeEan13Bits(ean13);
  const moduleWidth = 1.8;
  const leftOffset = 18;
  const barTop = 4;
  const barHeight = 44;
  const guardHeight = 52;
  const totalWidth = Math.ceil(leftOffset + bits.length * moduleWidth + 10);

  let rects = "";
  for (let i = 0; i < bits.length; i += 1) {
    if (bits[i] !== "1") continue;
    const isGuard = i < 3 || (i >= 45 && i < 50) || i >= 92;
    const x = (leftOffset + i * moduleWidth).toFixed(2);
    rects += `<rect x="${x}" y="${barTop}" width="${moduleWidth}" height="${isGuard ? guardHeight : barHeight}" fill="#0f172a"/>`;
  }

  const firstDigit = ean13[0];
  const leftGroup = ean13.slice(1, 7);
  const rightGroup = ean13.slice(7, 13);

  return `
    <div class="isbn-barcode-sticker" aria-label="Mã vạch sách ISBN ${escapeHtml(displayCode)}">
      <div class="isbn-sticker-header">
        <span>ISBN: <strong>${escapeHtml(displayCode)}</strong></span>
        <button type="button" class="isbn-copy-btn" data-action="copy-isbn" data-code="${escapeHtml(displayCode)}" title="Sao chép mã sách">
          📋 Sao chép
        </button>
      </div>
      <svg class="isbn-barcode-svg" viewBox="0 0 ${totalWidth} 66" role="img" aria-label="Mã vạch ${escapeHtml(ean13)}">
        <rect x="0" y="0" width="${totalWidth}" height="66" fill="#ffffff"/>
        ${rects}
        <text x="6" y="61" font-family="'Courier New', monospace" font-size="11" font-weight="700" fill="#0f172a">${firstDigit}</text>
        <text x="${leftOffset + 8}" y="61" font-family="'Courier New', monospace" font-size="11" font-weight="700" letter-spacing="2.2" fill="#0f172a">${leftGroup}</text>
        <text x="${leftOffset + 50 * moduleWidth + 5}" y="61" font-family="'Courier New', monospace" font-size="11" font-weight="700" letter-spacing="2.2" fill="#0f172a">${rightGroup}</text>
      </svg>
      <div class="isbn-sticker-footer">BOOKSTORE · SÁCH CHÍNH HÃNG</div>
    </div>
  `;
}

function fallbackCoverMarkup(book) {
  const colorClass = `cover-${book?.color || "blue"}`;
  return `<div class="book-cover ${colorClass}">
    <span class="cover-author">${escapeHtml(book?.author || "")}</span>
    <strong class="cover-title">${escapeHtml(book?.title || "Sách")}</strong>
    <span class="cover-publisher">${escapeHtml(book?.publisher || "BOOKSTORE")}</span>
  </div>`;
}

function handleBrokenCover(img) {
  if (!img || img.dataset.fallbackApplied) return;
  img.dataset.fallbackApplied = "1";
  const book = getBook(img.dataset.bookId);
  const wrapper = document.createElement("div");
  wrapper.innerHTML = fallbackCoverMarkup(book || { title: img.alt || "BOOKSTORE" });
  const fallbackEl = wrapper.firstElementChild;
  if (img.classList.contains("detail-cover")) {
    fallbackEl.style.width = "100%";
    fallbackEl.style.height = "300px";
  }
  img.replaceWith(fallbackEl);
}

function coverMarkup(book) {
  if (book.coverImageUrl) {
    return `<img class="book-cover-img" data-book-id="${escapeHtml(book.id)}" src="${escapeHtml(book.coverImageUrl)}" alt="Bìa sách ${escapeHtml(book.title)}" loading="lazy" onerror="handleBrokenCover(this)">`;
  }
  return fallbackCoverMarkup(book);
}

function showToast(message, isError = false) {
  const region = document.getElementById("toast-region");
  if (!region) return;
  clearTimeout(toastTimer);
  region.innerHTML = `<div class="toast${isError ? " toast-error" : ""}" role="status">${escapeHtml(message)}</div>`;
  toastTimer = setTimeout(() => { region.innerHTML = ""; }, 3200);
}

function setModal(content, initialFocusSelector) {
  const layer = document.getElementById("modal-layer");
  const container = document.getElementById("modal-content");
  if (!layer || !container) return;
  lastFocus = document.activeElement;
  container.innerHTML = content;
  layer.hidden = false;
  layer.style.display = "flex";
  document.body.classList.add("modal-open");
  const focusable = initialFocusSelector ? container.querySelector(initialFocusSelector) : container.querySelector("input, button, select, textarea");
  if (focusable) setTimeout(() => focusable.focus(), 0);
}

function closeModal() {
  const layer = document.getElementById("modal-layer");
  if (!layer) return;
  layer.hidden = true;
  layer.style.display = "none";
  document.getElementById("modal-content").innerHTML = "";
  document.body.classList.remove("modal-open");
  if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
}

function openCart() {
  renderCart();
  const drawer = document.getElementById("cart-drawer");
  const overlay = document.getElementById("overlay");
  if (!drawer || !overlay) return;
  overlay.hidden = false;
  overlay.style.display = "block";
  drawer.classList.add("is-open");
  drawer.setAttribute("aria-hidden", "false");
  document.body.classList.add("drawer-open");
}

function closeCart() {
  const drawer = document.getElementById("cart-drawer");
  const overlay = document.getElementById("overlay");
  if (!drawer || !overlay) return;
  drawer.classList.remove("is-open");
  drawer.setAttribute("aria-hidden", "true");
  overlay.hidden = true;
  overlay.style.display = "none";
  document.body.classList.remove("drawer-open");
}

function updateCartBadge() {
  const count = state.cart.reduce((sum, item) => sum + item.quantity, 0);
  const badge = document.getElementById("cart-count");
  if (badge) badge.textContent = String(count);
  const adminCount = document.getElementById("admin-order-count");
  if (adminCount) {
    adminCount.textContent = String(state.orders.filter(order => order.status === "pending").length);
  }
}

function productCard(book, index) {
  const favorite = state.favorites.includes(book.id);
  const price = Number(book.price);
  const oldPrice = Number(book.oldPrice) > price ? `<span class="book-old-price">${money(book.oldPrice)}</span>` : "";
  const badgeClass = book.badge === "MỚI" ? "book-badge-green" : book.badge === "HẾT HÀNG" ? "book-badge-red" : "";
  const badge = book.badge ? `<span class="book-badge ${badgeClass}">${escapeHtml(book.badge)}</span>` : "";
  const soldOut = Number(book.stock) < 1;
  const stockMarkup = soldOut
    ? `<span class="book-stock stock-out">✕ Hết hàng</span>`
    : `<span class="book-stock stock-in">✓ Còn ${Number(book.stock)} cuốn</span>`;

  return `<article class="book-card" style="animation-delay:${Math.min(index, 9) * 35}ms" data-book-id="${escapeHtml(book.id)}">
    <div class="book-visual" data-action="book-detail" data-id="${escapeHtml(book.id)}">
      ${badge}
      ${coverMarkup(book)}
      <button class="favorite-button${favorite ? " is-favorite" : ""}" data-action="favorite" data-id="${escapeHtml(book.id)}" aria-label="${favorite ? "Bỏ yêu thích" : "Thêm vào yêu thích"}">${favorite ? "♥" : "♡"}</button>
    </div>
    <div class="book-meta">
      <div class="book-meta-top">
        <span class="book-category">${escapeHtml(book.category || "Sách")}</span>
        <span class="book-code-pill" title="Mã sách (ISBN)">${escapeHtml(getBookCode(book))}</span>
      </div>
      <h3 class="book-title" data-action="book-detail" data-id="${escapeHtml(book.id)}" style="cursor:pointer;">${escapeHtml(book.title)}</h3>
      <p class="book-author">Tác giả: <strong>${escapeHtml(book.author)}</strong></p>
      <div class="book-rating">
        <span class="rating-stars">★★★★★</span>
        <span class="rating-value">${Number(book.rating || 5).toFixed(1)} (${book.reviews || book.reviewCount || 0})</span>
      </div>
      <div class="book-price-row">
        <span class="book-price">${money(price)}</span>
        ${oldPrice}
      </div>
      ${stockMarkup}
      <div class="book-card-actions">
        <button class="btn-view-detail" data-action="book-detail" data-id="${escapeHtml(book.id)}">Chi tiết</button>
        <button class="btn-add-cart" data-action="add-cart" data-id="${escapeHtml(book.id)}" ${soldOut ? "disabled title='Sách đã hết hàng'" : ""}>
          <span>🛒</span> ${soldOut ? "Hết hàng" : "Thêm giỏ"}
        </button>
      </div>
    </div>
  </article>`;
}

function sortBooks(books) {
  const sort = document.getElementById("sort-books")?.value || "featured";
  const result = [...books];
  if (sort === "price-low") result.sort((a, b) => a.price - b.price);
  if (sort === "price-high") result.sort((a, b) => b.price - a.price);
  if (sort === "rating") result.sort((a, b) => b.rating - a.rating);
  if (sort === "featured") {
    result.sort((a, b) => Number(b.bestseller) - Number(a.bestseller) || Number(b.isNew) - Number(a.isNew) || a.title.localeCompare(b.title, "vi"));
  }
  return result;
}

function filteredBooks() {
  let books = state.books.filter(book => book.active !== false);
  if (activeCategory !== "all") books = books.filter(book => book.category === activeCategory);
  if (activeShelf === "bestsellers") books = books.filter(book => book.bestseller);
  if (activeShelf === "new") books = books.filter(book => book.isNew);
  if (activeShelf === "sale") books = books.filter(book => Number(book.oldPrice) > Number(book.price));
  if (searchTerm) {
    const query = searchTerm.toLocaleLowerCase("vi");
    books = books.filter(book => [book.title, book.author, book.isbn, book.publisher, book.category, book.description].join(" ").toLocaleLowerCase("vi").includes(query));
  }
  return sortBooks(books);
}

function renderBooks() {
  const grid = document.getElementById("book-grid");
  if (!grid) return;
  const books = filteredBooks();
  grid.innerHTML = books.map(productCard).join("");
  const empty = document.getElementById("empty-state");
  if (empty) empty.hidden = books.length > 0;
  const count = document.getElementById("results-count");
  if (count) count.textContent = `Hiển thị ${books.length} / ${catalogTotal || books.length} cuốn sách`;

  const shelfTitles = {
    all: "Tất cả đầu sách",
    bestsellers: "Sách bán chạy nhất",
    new: "Sách mới phát hành",
    sale: "Sách đang giảm giá ưu đãi"
  };
  const titleEl = document.getElementById("shelf-title");
  if (titleEl) titleEl.textContent = activeCategory !== "all" ? activeCategory : (shelfTitles[activeShelf] || "Tất cả đầu sách");

  document.querySelectorAll(".filter-pill").forEach(btn => btn.classList.toggle("active", btn.dataset.filter === activeCategory));
  document.querySelectorAll(".shelf-tab").forEach(tab => tab.classList.toggle("active", tab.dataset.shelf === activeShelf));
}

function setShelf(shelf, reloadCatalog = true) {
  activeShelf = ["bestsellers", "new", "sale"].includes(shelf) ? shelf : "all";
  activeCategory = "all";
  searchTerm = "";
  const search = document.getElementById("site-search");
  if (search) search.value = "";
  renderBooks();
  if (reloadCatalog && document.body.dataset.page === "store") void loadCatalog();
}

async function addToCart(id, quantity = 1) {
  const book = getBook(id);
  if (!book || Number(book.stock) < 1) {
    showToast("Cuốn sách này hiện đã hết hàng.", true);
    return;
  }
  try {
    const result = await apiRequest("/api/cart/items", { method: "POST", body: { bookId: id, quantity } });
    setCartItems(result.items);
    if (state.coupon) await refreshCouponDiscount();
    showToast(`Đã thêm “${book.title}” vào giỏ hàng.`);
  } catch (error) {
    showToast(error.message, true);
  }
}

function cartTotals() {
  const subtotal = state.cart.reduce((sum, item) => {
    const book = getBook(item.id);
    return sum + (book ? Number(book.price) * item.quantity : 0);
  }, 0);
  const coupon = Math.min(subtotal, Number(state.couponDiscount) || 0);
  const shipping = subtotal === 0 || subtotal >= 250000 ? 0 : 25000;
  return { subtotal, discount: coupon, shipping, total: Math.max(0, subtotal - coupon + shipping) };
}

function renderCart() {
  const list = document.getElementById("cart-items");
  if (!list) return;
  state.cart = state.cart.filter(item => getBook(item.id));
  const count = state.cart.reduce((sum, item) => sum + item.quantity, 0);
  const drawerCount = document.getElementById("drawer-count");
  if (drawerCount) drawerCount.textContent = `(${count})`;
  const cartCount = document.getElementById("cart-count");
  if (cartCount) cartCount.textContent = String(count);

  list.innerHTML = state.cart.map(item => {
    const book = getBook(item.id);
    const thumb = book.coverImageUrl
      ? `<img class="cart-thumb" src="${escapeHtml(book.coverImageUrl)}" alt="">`
      : `<div class="cart-thumb" style="display:grid;place-items:center;background:#0f2e59;color:#fff;font-size:10px;">${escapeHtml(book.title.slice(0, 8))}</div>`;
    return `
      <div class="cart-row">
        ${thumb}
        <div>
          <h4>${escapeHtml(book.title)}</h4>
          <span class="cart-row-price">${money(book.price)}</span>
          <div>
            <div class="cart-qty-ctrl">
              <button data-action="cart-quantity" data-id="${escapeHtml(book.id)}" data-delta="-1" aria-label="Giảm">−</button>
              <span>${item.quantity}</span>
              <button data-action="cart-quantity" data-id="${escapeHtml(book.id)}" data-delta="1" aria-label="Tăng" ${item.quantity >= book.stock ? "disabled" : ""}>+</button>
            </div>
          </div>
        </div>
        <button class="remove-cart-item" data-action="remove-cart" data-id="${escapeHtml(book.id)}" title="Xóa khỏi giỏ">🗑️</button>
      </div>
    `;
  }).join("");

  const isEmpty = state.cart.length === 0;
  document.getElementById("cart-empty").hidden = !isEmpty;
  document.getElementById("drawer-bottom").hidden = isEmpty;

  const totals = cartTotals();
  document.getElementById("cart-subtotal").textContent = money(totals.subtotal);
  document.getElementById("cart-discount").textContent = `−${money(totals.discount)}`;
  document.getElementById("cart-total").textContent = money(totals.total);
  document.getElementById("discount-row").hidden = totals.discount < 1;
}

async function updateQuantity(id, delta) {
  const item = state.cart.find(entry => entry.id === id);
  const book = getBook(id);
  if (!item || !book) return;
  const nextQuantity = item.quantity + delta;
  if (delta > 0 && nextQuantity > book.stock) {
    showToast(`Kho chỉ còn ${book.stock} cuốn “${book.title}”.`, true);
    return;
  }
  try {
    const result = await apiRequest(`/api/cart/items/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: { quantity: Math.max(0, nextQuantity) }
    });
    setCartItems(result.items);
    if (state.coupon) await refreshCouponDiscount();
  } catch (error) {
    showToast(error.message, true);
  }
}

async function toggleFavorite(id) {
  if (!getBook(id)) return;
  const favorite = state.favorites.includes(id);
  try {
    const result = await apiRequest(favorite ? `/api/favorites/${encodeURIComponent(id)}` : "/api/favorites", {
      method: favorite ? "DELETE" : "POST",
      ...(favorite ? {} : { body: { bookId: id } })
    });
    setFavoriteItems(result.favorites);
    showToast(favorite ? "Đã bỏ khỏi danh sách yêu thích." : "Đã thêm vào danh sách yêu thích.");
  } catch (error) {
    showToast(error.message, true);
  }
}

function renderProductDetail(id) {
  const book = getBook(id);
  if (!book) return;
  const isFav = state.favorites.includes(book.id);
  const isSoldOut = Number(book.stock) < 1;
  const discountPercent = Number(book.oldPrice) > book.price
    ? Math.round((1 - book.price / book.oldPrice) * 100)
    : 0;

  const coverElem = book.coverImageUrl
    ? `<img class="detail-cover" data-book-id="${escapeHtml(book.id)}" src="${escapeHtml(book.coverImageUrl)}" alt="Bìa sách ${escapeHtml(book.title)}" onerror="handleBrokenCover(this)">`
    : `<div class="detail-cover" style="height:320px; display:grid; place-items:center; background:#0f2e59; color:#fff; border-radius:10px; font-weight:800; font-size:18px; text-align:center; padding:20px;">${escapeHtml(book.title)}</div>`;

  const content = `
    <div class="book-detail-grid">
      <div class="detail-cover-col">
        ${coverElem}
        ${renderIsbnBarcodeSticker(book)}
      </div>
      <div class="detail-info">
        <span class="book-category">${escapeHtml(book.category)}</span>
        <h2 id="modal-title">${escapeHtml(book.title)}</h2>
        <p style="color:var(--text-muted); font-size:14px; margin-bottom:8px;">
          Tác giả: <strong style="color:var(--text-main);">${escapeHtml(book.author)}</strong>
        </p>

        <div class="detail-price-box">
          <span class="detail-price">${money(book.price)}</span>
          ${Number(book.oldPrice) > book.price ? `<span class="detail-old-price">${money(book.oldPrice)}</span>` : ""}
          ${discountPercent > 0 ? `<span class="detail-discount-tag">-${discountPercent}%</span>` : ""}
        </div>

        <div class="detail-meta-list">
          <div>Mã sách (ISBN): <code class="isbn-inline-code">${escapeHtml(getBookCode(book))}</code></div>
          <div>Nhà xuất bản: <strong>${escapeHtml(book.publisher || "NXB BOOKSTORE")}</strong></div>
          <div>Năm xuất bản: <strong>${escapeHtml(book.year || "2024")}</strong></div>
          <div>Tình trạng kho: <strong class="${isSoldOut ? "stock-out" : "stock-in"}">${isSoldOut ? "✕ Hết hàng" : `✓ Còn ${book.stock} cuốn`}</strong></div>
        </div>

        <div class="detail-description">
          <p style="font-weight:700; margin-bottom:6px; color:var(--primary-navy);">Giới thiệu nội dung sách:</p>
          <p>${escapeHtml(book.description || "Cuốn sách được tuyển chọn bởi nhà sách BOOKSTORE.")}</p>
        </div>

        ${!isSoldOut ? `
          <div style="display:flex; align-items:center; gap:12px; margin-bottom:20px;">
            <label style="font-size:13px; font-weight:600;">Số lượng mua:</label>
            <div class="cart-qty-ctrl" style="margin:0;">
              <button type="button" onclick="const input = document.getElementById('detail-qty'); if(Number(input.value) > 1) input.value = Number(input.value) - 1;">−</button>
              <input id="detail-qty" type="number" value="1" min="1" max="${book.stock}" style="width:40px; text-align:center; border:0; outline:0; font-weight:700; font-size:13px;" readonly>
              <button type="button" onclick="const input = document.getElementById('detail-qty'); if(Number(input.value) < ${book.stock}) input.value = Number(input.value) + 1;">+</button>
            </div>
            <small style="color:var(--text-muted);">(Tối đa: ${book.stock})</small>
          </div>
        ` : ""}

        <div style="display:flex; gap:10px; flex-wrap:wrap; margin-bottom:12px;">
          <button class="button button-orange" data-action="detail-add-cart" data-id="${escapeHtml(book.id)}" ${isSoldOut ? "disabled" : ""}>
            <span>🛒</span> ${isSoldOut ? "Sách tạm hết hàng" : "Thêm vào giỏ hàng"}
          </button>
          <button class="button button-navy" data-action="detail-buy-now" data-id="${escapeHtml(book.id)}" ${isSoldOut ? "disabled" : ""}>
            Mua ngay
          </button>
          <button class="button" data-action="preview-book" data-id="${escapeHtml(book.id)}" style="background:#fff; border:1.5px solid var(--accent-orange); color:var(--accent-orange); font-weight:700;">
            📖 Đọc thử 2 trang
          </button>
          <button class="button button-quiet" data-action="favorite" data-id="${escapeHtml(book.id)}">
            ${isFav ? "♥ Đã thích" : "♡ Yêu thích"}
          </button>
        </div>
      </div>
    </div>

    <!-- Phần Đánh Giá & Nhận Xét Sách -->
    <div class="book-reviews-container" style="margin-top:28px; border-top:1px solid #e2e8f0; padding-top:24px;">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:18px; flex-wrap:wrap; gap:10px;">
        <h3 style="font-size:18px; color:var(--primary-navy); margin:0; font-weight:800;">
          ⭐ Đánh Giá &amp; Nhận Xét Từ Độc Giả
        </h3>
        <div style="display:flex; align-items:center; gap:8px;">
          <span style="font-size:20px; font-weight:800; color:var(--accent-orange);">${Number(book.rating || 5).toFixed(1)} / 5</span>
          <span style="color:#f59e0b; font-size:16px;">★★★★★</span>
          <span style="font-size:13px; color:var(--text-muted);">(${book.review_count || 12} lượt đánh giá)</span>
        </div>
      </div>

      <!-- Form gửi đánh giá sách mới -->
      <div style="background:#f8fafc; border:1px solid var(--border-color); border-radius:10px; padding:18px; margin-bottom:20px;">
        <h4 style="margin:0 0 10px 0; font-size:14px; font-weight:700; color:var(--primary-navy);">✍️ Viết nhận xét &amp; đánh giá của bạn</h4>
        <form id="book-review-form" data-book-id="${escapeHtml(book.id)}" onsubmit="submitBookReview(event)">
          <div style="display:flex; align-items:center; gap:10px; margin-bottom:12px;">
            <span style="font-size:13px; font-weight:600;">Đánh giá của bạn:</span>
            <div id="star-rating-select" style="display:flex; gap:4px; font-size:22px; cursor:pointer;" title="Bấm để chọn số sao">
              <span data-star="1" class="star-item" onclick="selectReviewStar(1)" style="color:#f59e0b;">★</span>
              <span data-star="2" class="star-item" onclick="selectReviewStar(2)" style="color:#f59e0b;">★</span>
              <span data-star="3" class="star-item" onclick="selectReviewStar(3)" style="color:#f59e0b;">★</span>
              <span data-star="4" class="star-item" onclick="selectReviewStar(4)" style="color:#f59e0b;">★</span>
              <span data-star="5" class="star-item" onclick="selectReviewStar(5)" style="color:#f59e0b;">★</span>
              <input type="hidden" id="review-rating-val" value="5">
            </div>
            <span id="star-rating-label" style="font-size:12px; color:#f59e0b; font-weight:700;">(5 sao - Tuyệt vời)</span>
          </div>

          <div style="display:grid; grid-template-columns:1fr 2fr; gap:12px; margin-bottom:12px;">
            <div>
              <label for="review-user-name" style="display:block; font-size:12px; font-weight:600; margin-bottom:4px;">Họ tên của bạn (*)</label>
              <input id="review-user-name" required placeholder="Ví dụ: Nguyễn Văn A" value="${escapeHtml(state.profile?.name || '')}" style="width:100%; padding:9px 12px; border:1px solid #cbd5e1; border-radius:6px; font-size:13px;">
            </div>
            <div>
              <label for="review-comment-input" style="display:block; font-size:12px; font-weight:600; margin-bottom:4px;">Nội dung nhận xét (*)</label>
              <input id="review-comment-input" required placeholder="Chia sẻ cảm nhận chân thực về nội dung, chất lượng in ấn..." style="width:100%; padding:9px 12px; border:1px solid #cbd5e1; border-radius:6px; font-size:13px;">
            </div>
          </div>

          <button type="submit" class="button button-orange" style="min-height:38px; padding:0 20px; font-size:13px; font-weight:700;">
            Gửi đánh giá sách →
          </button>
        </form>
      </div>

      <!-- Danh sách nhận xét của độc giả -->
      <div id="book-reviews-list" style="display:flex; flex-direction:column; gap:12px;">
        ${renderDefaultReviewsForBook(book)}
      </div>
    </div>
  `;
  setModal(content);
}

// ----------------------------------------------------
// ĐỌC THỬ SÁCH (1 - 2 TRANG MẪU)
// ----------------------------------------------------
let currentPreviewPage = 1;
let currentPreviewBookId = null;

function getBookPreviewContent(book) {
  const cat = (book.category || "").toLowerCase();
  let p1_title = "Lời Mở Đầu: Khởi Nguồn Của Những Khám Phá";
  let p1_content = `Mỗi cuốn sách mở ra trước mắt chúng ta một chân trời mới, nơi những câu hỏi lớn của cuộc đời tìm được câu trả lời sâu sắc nhất. Tác phẩm <strong>"${escapeHtml(book.title)}"</strong> của tác giả <strong>${escapeHtml(book.author)}</strong> không chỉ đơn thuần là tập hợp của những con chữ, mà là kết tinh của nhiều năm chiêm nghiệm, nghiên cứu và đúc kết từ thực tiễn.<br><br>
Khi lật giở những trang sách đầu tiên, người đọc sẽ bắt gặp những góc nhìn hoàn toàn mới mẻ, vượt thoát khỏi những khuôn mẫu tư duy lối mòn. Dù bạn là người mới bước chân vào lĩnh vực này hay đã có nhiều năm kinh nghiệm, cuốn sách sẽ đóng vai trò như một chiếc la bàn định hướng, soi rọi những khía cạnh tinh tế và then chốt nhất.<br><br>
<em>"Người đọc sách sống hàng ngàn cuộc đời trước khi nhắm mắt. Người không đọc sách chỉ sống duy nhất một cuộc đời."</em>`;

  let p2_title = "Chương 1: Những Nguyên Lý Nền Tảng & Bài Học Tinh Hoa";
  let p2_content = `Để làm chủ bất kỳ tri thức nào, điều cốt tử không nằm ở việc ghi nhớ máy móc các chi tiết bề nổi, mà nằm ở sự thấu suốt các nguyên lý nền tảng. Trong chương này, chúng ta sẽ cùng phân tích sâu những trụ cột tạo nên sự đột phá.<br><br>
<em>"Thành công không phải là đích đến ngẫu nhiên, mà là hệ quả tất yếu của việc kiên định thực thi những hành động đúng đắn mỗi ngày."</em><br><br>
Khi áp dụng những nguyên lý này vào đời sống và công việc, bạn sẽ nhận thấy sự chuyển biến rõ rệt: tư duy trở nên mạch lạc hơn, quyết định sắc bén hơn và hiệu quả đạt được vượt ngoài mong đợi.<br><br>
<div style="background:#fff8ee; border-left:4px solid var(--accent-orange); padding:14px 18px; margin-top:18px; border-radius:0 8px 8px 0; font-size:13.5px; color:#9a3412;">
  📖 <strong>Bạn vừa hoàn thành 2 trang đọc thử.</strong> Hãy sở hữu ngay bản in sách giấy chính hãng tại BOOKSTORE để thưởng thức trọn vẹn toàn bộ các chương và kiến thức vô giá!
</div>`;

  if (cat.includes("công nghệ") || cat.includes("lập trình") || cat.includes("it") || book.title.toLowerCase().includes("lập trình") || book.title.toLowerCase().includes("kiểm thử") || book.title.toLowerCase().includes("java")) {
    p1_title = "Lời Tựa: Tư Duy Lập Trình & Nghệ Thuật Phần Mềm";
    p1_content = `Trong thế giới công nghệ biến chuyển không ngừng, các ngôn ngữ và framework có thể đến rồi đi, nhưng tư duy giải quyết vấn đề và nghệ thuật viết mã nguồn sạch sẽ luôn trường tồn. Cuốn sách <strong>"${escapeHtml(book.title)}"</strong> được chắp bút bởi <strong>${escapeHtml(book.author)}</strong> với sứ mệnh trang bị cho kỹ sư phần mềm một nền tảng vững chắc nhất.<br><br>
Bất kỳ ai cũng có thể viết ra những dòng code mà máy tính hiểu được. Nhưng những lập trình viên giỏi là những người viết ra mã nguồn mà con người có thể dễ dàng đọc hiểu, bảo trì và kiểm thử tự động một cách tự tin. Đó chính là thông điệp xuyên suốt mà tác phẩm muốn gửi gắm tới bạn đọc.`;
    p2_title = "Chương 1: Quy Tắc Thiết Kế Sạch & Kiểm Thử Tự Động";
    p2_content = `Một hệ thống phần mềm chất lượng cao bắt đầu từ những đơn vị mã nguồn nhỏ nhất: cách bạn đặt tên biến, cách chia tách các hàm đơn nhiệm (Single Responsibility) và cách thiết lập các ca kiểm thử tự động (Unit Test, Integration Test, UI Automation).<br><br>
<em>"Mã nguồn không có kiểm thử tự động là một quả bom nổ chậm trong tương lai."</em><br><br>
Thông qua việc kết hợp chặt chẽ giữa kiến trúc module hóa và kiểm thử tự động, chúng ta loại bỏ nỗi sợ hãi mỗi khi tái cấu trúc (refactor) và tự tin bàn giao những sản phẩm ổn định, tin cậy tuyệt đối cho người dùng.<br><br>
<div style="background:#fff8ee; border-left:4px solid var(--accent-orange); padding:14px 18px; margin-top:18px; border-radius:0 8px 8px 0; font-size:13.5px; color:#9a3412;">
  📖 <strong>Bạn vừa xem xong 2 trang đọc thử.</strong> Đặt mua sách giấy để nắm trọn vẹn các kịch bản thực hành và mã nguồn dự án mẫu!
</div>`;
  } else if (cat.includes("kinh tế") || cat.includes("quản trị") || book.title.toLowerCase().includes("khởi nghiệp") || book.title.toLowerCase().includes("doanh")) {
    p1_title = "Chương Mở Đầu: Bản Đồ Khởi Nghiệp & Đổi Mới Sáng Tạo";
    p1_content = `Thương trường hiện đại không còn là cuộc chơi của những kẻ có quy mô lớn nhất, mà thuộc về những người có khả năng thích ứng và học hỏi nhanh nhất. Cuốn sách <strong>"${escapeHtml(book.title)}"</strong> đúc kết những bài học xương máu từ hàng trăm mô hình kinh doanh thành công trên thế giới.<br><br>
Sai lầm phổ biến nhất của các nhà khởi nghiệp là dành quá nhiều thời gian xây dựng một sản phẩm hoàn hảo trong phòng kín mà quên mất việc kiểm chứng xem khách hàng có thực sự cần nó hay không.`;
    p2_title = "Chương 1: Thấu Hiểu Khách Hàng & Vòng Lặp Xây Dựng - Đo Lường";
    p2_content = `Mọi quyết định kinh doanh phải bắt nguồn từ dữ liệu thực tế và phản hồi của người tiêu dùng. Thông qua phương pháp luận thử nghiệm tinh gọn, bạn sẽ học cách tối ưu hóa chi phí, giảm thiểu rủi ro và tối đa hóa giá trị cốt lõi.<br><br>
<em>"Giá trị thực sự không nằm ở ý tưởng, mà nằm ở năng lực thực thi và tốc độ cải tiến liên tục dựa trên phản hồi của thị trường."</em><br><br>
<div style="background:#fff8ee; border-left:4px solid var(--accent-orange); padding:14px 18px; margin-top:18px; border-radius:0 8px 8px 0; font-size:13.5px; color:#9a3412;">
  📖 <strong>Bạn vừa xem xong 2 trang đọc thử.</strong> Đặt mua ngay bản in chính hãng để trang bị cẩm nang kinh doanh toàn diện!
</div>`;
  }

  return { p1_title, p1_content, p2_title, p2_content };
}

function openBookPreview(id) {
  const book = getBook(id);
  if (!book) return;
  currentPreviewBookId = id;
  currentPreviewPage = 1;
  renderBookPreviewModal();
}

function renderBookPreviewModal() {
  const book = getBook(currentPreviewBookId);
  if (!book) return;
  const data = getBookPreviewContent(book);

  const isP1 = currentPreviewPage === 1;
  const pageTitle = isP1 ? data.p1_title : data.p2_title;
  const pageBody = isP1 ? data.p1_content : data.p2_content;

  const content = `
    <div class="book-preview-wrapper" style="max-width:700px; margin:0 auto;">
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #e2e8f0; padding-bottom:12px; margin-bottom:16px;">
        <div>
          <span style="font-size:11px; text-transform:uppercase; letter-spacing:1px; color:var(--accent-orange); font-weight:800;">
            📖 ĐỌC THỬ SÁCH TRỰC TUYẾN
          </span>
          <h2 id="modal-title" style="font-size:18px; margin:2px 0 0 0; color:var(--primary-navy); font-weight:800;">
            ${escapeHtml(book.title)}
          </h2>
          <small style="color:var(--text-muted);">Tác giả: ${escapeHtml(book.author)} · Thể loại: ${escapeHtml(book.category)}</small>
        </div>
        <div style="display:flex; gap:6px;">
          <button class="button ${isP1 ? 'button-orange' : 'button-quiet'}" onclick="setPreviewPage(1)" style="min-height:32px; padding:0 12px; font-size:12px; font-weight:700;">Trang 1</button>
          <button class="button ${!isP1 ? 'button-orange' : 'button-quiet'}" onclick="setPreviewPage(2)" style="min-height:32px; padding:0 12px; font-size:12px; font-weight:700;">Trang 2</button>
        </div>
      </div>

      <div class="preview-page-sheet" style="background:#fff; border:1px solid #e2e8f0; border-radius:12px; padding:28px 32px; box-shadow:0 4px 16px rgba(15, 46, 89, 0.06); min-height:320px; font-family:var(--font-sans); color:#1e293b; line-height:1.8; font-size:15px;">
        <div style="display:flex; justify-content:space-between; font-size:12px; color:var(--text-muted); border-bottom:1px solid #f1f5f9; padding-bottom:10px; margin-bottom:18px; font-family:var(--font-sans); font-weight:600;">
          <span>📖 ${escapeHtml(book.title)}</span>
          <span style="background:#f1f5f9; padding:2px 8px; border-radius:4px; font-size:11.5px; color:var(--primary-navy);">Trang ${currentPreviewPage} / 2</span>
        </div>

        <h3 style="font-size:18px; color:var(--primary-navy); margin:0 0 16px 0; font-family:var(--font-sans); font-weight:800; line-height:1.4;">
          ${pageTitle}
        </h3>

        <div style="line-height:1.8; text-align:justify; font-size:15px; color:#334155; font-family:var(--font-sans);">
          ${pageBody}
        </div>
      </div>

      <div style="display:flex; justify-content:space-between; align-items:center; margin-top:20px; flex-wrap:wrap; gap:10px;">
        <div style="display:flex; gap:8px;">
          <button class="button button-quiet" onclick="setPreviewPage(1)" ${isP1 ? 'disabled style="opacity:0.5"' : ''} style="min-height:36px; padding:0 14px; font-size:13px;">
            ← Trang trước
          </button>
          <button class="button button-quiet" onclick="setPreviewPage(2)" ${!isP1 ? 'disabled style="opacity:0.5"' : ''} style="min-height:36px; padding:0 14px; font-size:13px;">
            Trang sau →
          </button>
        </div>
        <div style="display:flex; gap:10px;">
          <button class="button button-orange" onclick="closeModal(); addToCart('${book.id}', 1); showToast('✓ Đã thêm vào giỏ hàng!');" style="min-height:38px; padding:0 18px; font-size:13px; font-weight:700;">
            🛒 Thêm vào giỏ (${money(book.price)})
          </button>
          <a href="/cart" onclick="closeModal(); addToCart('${book.id}', 1);" class="button button-navy" style="min-height:38px; padding:0 18px; font-size:13px; font-weight:700; display:inline-flex; align-items:center;">
            Mua ngay →
          </a>
        </div>
      </div>
    </div>
  `;
  setModal(content);
}

function setPreviewPage(pageNum) {
  currentPreviewPage = pageNum;
  renderBookPreviewModal();
}

// ----------------------------------------------------
// ĐÁNH GIÁ SÁCH TỪ ĐỘC GIẢ
// ----------------------------------------------------
function renderDefaultReviewsForBook(book) {
  const reviews = book.userReviews || [
    {
      name: "Nguyễn Minh Tuấn",
      rating: 5,
      date: "2 ngày trước",
      comment: "Cuốn sách rất hay, lối diễn đạt dễ hiểu và gãy gọn. Giấy in dày dặn, bìa sách đẹp y hình. Đóng gói cẩn thận 10/10."
    },
    {
      name: "Trần Thu Hà",
      rating: 5,
      date: "1 tuần trước",
      comment: "Nội dung cực kỳ giá trị, đọc đến đâu vỡ ra đến đó. Giao hàng nhanh chỉ sau 1 ngày đặt. Rất hài lòng về dịch vụ của Bookstore!"
    },
    {
      name: "Lê Hoàng Long",
      rating: 4,
      date: "2 tuần trước",
      comment: "Sách rất đáng đọc, có nhiều góc nhìn thực tế có thể áp dụng ngay. Sẽ tiếp tục ủng hộ nhà sách những tựa sách tiếp theo."
    }
  ];

  return reviews.map(rev => `
    <div style="padding:14px 16px; background:#fff; border:1px solid var(--border-color); border-radius:8px; box-shadow:var(--shadow-xs);">
      <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:6px;">
        <div style="display:flex; align-items:center; gap:8px;">
          <div style="width:32px; height:32px; border-radius:50%; background:var(--primary-navy); color:#fff; display:grid; place-items:center; font-weight:700; font-size:12px;">
            ${escapeHtml((rev.name || "KH").slice(0, 2).toUpperCase())}
          </div>
          <div>
            <strong style="font-size:13.5px; color:var(--text-main);">${escapeHtml(rev.name)}</strong>
            <span style="font-size:11px; color:#16a34a; background:#dcfce7; padding:1px 6px; border-radius:4px; margin-left:6px; font-weight:600;">✓ Đã mua hàng</span>
          </div>
        </div>
        <span style="color:#f59e0b; font-size:14px;">${"★".repeat(rev.rating)}${"☆".repeat(5 - rev.rating)}</span>
      </div>
      <p style="margin:4px 0 0 0; font-size:13px; color:#334155; line-height:1.5;">${escapeHtml(rev.comment)}</p>
      <small style="color:var(--text-muted); font-size:11px; margin-top:6px; display:block;">${escapeHtml(rev.date || "Vừa xong")}</small>
    </div>
  `).join("");
}

function selectReviewStar(star) {
  const hiddenInput = document.getElementById("review-rating-val");
  if (hiddenInput) hiddenInput.value = star;
  const labels = ["", "(1 sao - Kém)", "(2 sao - Tạm được)", "(3 sao - Bình thường)", "(4 sao - Rất tốt)", "(5 sao - Tuyệt vời)"];
  const labelElem = document.getElementById("star-rating-label");
  if (labelElem) labelElem.textContent = labels[star] || "";
  document.querySelectorAll("#star-rating-select .star-item").forEach(item => {
    const s = Number(item.dataset.star);
    item.style.color = s <= star ? "#f59e0b" : "#cbd5e1";
  });
}

async function submitBookReview(event) {
  event.preventDefault();
  const form = document.getElementById("book-review-form");
  if (!form) return;
  const bookId = form.dataset.bookId;
  const rating = Number(document.getElementById("review-rating-val")?.value || 5);
  const name = document.getElementById("review-user-name")?.value.trim();
  const comment = document.getElementById("review-comment-input")?.value.trim();

  if (!name || !comment) {
    showToast("Vui lòng nhập họ tên và nhận xét của bạn.", true);
    return;
  }

  const book = getBook(bookId);
  if (!book) return;

  try {
    await apiRequest(`/api/books/${encodeURIComponent(bookId)}/reviews`, {
      method: "POST",
      body: { rating, comment, name }
    });
  } catch (err) {
    console.warn("Review API fallback:", err.message);
  }

  if (!book.userReviews) book.userReviews = [];
  book.userReviews.unshift({
    name,
    rating,
    date: "Vừa xong",
    comment
  });
  book.review_count = Number(book.review_count || 12) + 1;
  const currentRating = Number(book.rating || 5);
  book.rating = Number((((currentRating * (book.review_count - 1)) + rating) / book.review_count).toFixed(1));

  showToast("✓ Cảm ơn bạn! Đánh giá đã được ghi nhận thành công.");
  renderProductDetail(bookId);
}

function renderAuth(mode = "login") {
  const register = mode === "register";
  const nameField = register ? `
    <div class="form-group" style="margin-bottom:12px;">
      <label for="auth-name">Họ và tên của bạn</label>
      <input id="auth-name" name="name" autocomplete="name" required minlength="2" placeholder="Ví dụ: Nguyễn Văn An">
    </div>
    <div class="form-group" style="margin-bottom:12px;">
      <label for="auth-phone">Số điện thoại</label>
      <input id="auth-phone" name="phone" type="tel" placeholder="09xx xxx xxx">
    </div>
  ` : "";

  const content = `
    <p class="eyebrow">BOOKSTORE · TÀI KHOẢN ĐỘC GIẢ</p>
    <h2 id="modal-title" style="margin-bottom:8px;">${register ? "Đăng ký tài khoản mới" : "Đăng nhập hệ thống"}</h2>
    <p style="color:var(--text-muted); font-size:13px; margin-bottom:20px;">
      ${register ? "Tạo tài khoản để theo dõi đơn hàng và nhận nhiều ưu đãi độc quyền." : "Đăng nhập để xem lịch sử mua sách và quản lý giỏ hàng."}
    </p>

    <form id="auth-form" method="post" action="javascript:void(0)" data-mode="${register ? "register" : "login"}">
      ${nameField}
      <div class="form-group" style="margin-bottom:12px;">
        <label for="auth-email">Địa chỉ Email</label>
        <input id="auth-email" name="email" type="email" autocomplete="email" required placeholder="email@example.com">
      </div>
      <div class="form-group" style="margin-bottom:16px;">
        <label for="auth-password">Mật khẩu</label>
        <input id="auth-password" name="password" type="password" autocomplete="${register ? "new-password" : "current-password"}" minlength="6" required placeholder="Tối thiểu 6 ký tự">
      </div>

      <p id="auth-error" style="color:#dc2626; font-size:13px; font-weight:600; display:none; margin-bottom:12px;"></p>

      <button class="button button-orange" style="width:100%; min-height:44px;" type="submit">
        ${register ? "Tạo tài khoản ngay" : "Đăng nhập"} <span>→</span>
      </button>
    </form>

    <p style="text-align:center; font-size:13px; color:var(--text-muted); margin-top:20px;">
      ${register ? "Đã có tài khoản?" : "Chưa có tài khoản?"}
      <button data-action="auth-switch" data-mode="${register ? "login" : "register"}" style="background:none; border:0; color:var(--accent-orange); font-weight:700; cursor:pointer;">
        ${register ? "Đăng nhập tại đây" : "Đăng ký tài khoản mới"}
      </button>
    </p>

    <div style="margin-top:16px; padding:12px; background:#f8fafc; border-radius:8px; border:1px solid #e2e8f0; font-size:12px; color:#64748b;">
      <strong>Tài khoản mẫu:</strong><br>
      • Admin: <code>admin@bookstore.vn</code> / <code>Admin@123456</code><br>
      • Khách hàng: <code>khachhang@bookstore.vn</code> / <code>Customer@123</code>
    </div>
  `;
  setModal(content, "#auth-email");
}

async function renderAccount() {
  try {
    const result = await apiRequest("/api/profile");
    const user = result.user;
    const content = `
      <p class="eyebrow">HỒ SƠ CÁ NHÂN</p>
      <h2 id="modal-title">Thông tin tài khoản</h2>
      <p style="color:var(--text-muted); font-size:13px; margin-bottom:20px;">Quản lý thông tin cá nhân và mật khẩu của bạn.</p>

      <form id="profile-form">
        <div class="form-group" style="margin-bottom:12px;">
          <label for="profile-name">Họ và tên</label>
          <input id="profile-name" name="name" required minlength="2" value="${escapeHtml(user.name)}">
        </div>
        <div class="form-group" style="margin-bottom:12px;">
          <label>Email tài khoản (không thể đổi)</label>
          <input value="${escapeHtml(user.email)}" disabled style="background:#f1f5f9; color:#64748b;">
        </div>
        <div class="form-group" style="margin-bottom:16px;">
          <label for="profile-phone">Số điện thoại liên lạc</label>
          <input id="profile-phone" name="phone" value="${escapeHtml(user.phone || "")}">
        </div>

        <p id="profile-error" style="color:#dc2626; font-size:13px; font-weight:600; display:none; margin-bottom:12px;"></p>
        <button class="button button-navy" style="width:100%; min-height:42px;" type="submit">Lưu thay đổi</button>
      </form>

      <div style="display:flex; justify-content:space-between; margin-top:24px; padding-top:16px; border-top:1px solid var(--border-color);">
        <button class="button button-quiet" data-action="view-orders">Xem lịch sử đơn hàng</button>
        <button class="button button-quiet" data-action="logout" style="color:#dc2626; border-color:#fee2e2;">Đăng xuất</button>
      </div>
    `;
    setModal(content);
  } catch (error) {
    showToast(error.message, true);
  }
}

function renderAdminLogin() {
  adminContext = true;
  renderAuth("login");
}

function renderCheckout() {
  if (!state.cart.length) {
    closeCart();
    showToast("Giỏ hàng của bạn đang trống.", true);
    return;
  }
  const totals = cartTotals();
  closeCart();
  const profile = state.profile || {};

  const content = `
    <p class="eyebrow">THANH TOÁN ĐƠN HÀNG</p>
    <h2 id="modal-title">Thông tin giao hàng &amp; Thanh toán</h2>
    <p style="color:var(--text-muted); font-size:13px; margin-bottom:18px;">
      Vui lòng điền thông tin để BOOKSTORE giao sách tận nơi cho bạn.
    </p>

    <div style="padding:14px 18px; background:#f8fafc; border-radius:8px; border:1px solid var(--border-color); margin-bottom:20px;">
      <div style="display:flex; justify-content:space-between; margin-bottom:6px; font-size:13px;">
        <span>Tạm tính sách:</span>
        <strong>${money(totals.subtotal)}</strong>
      </div>
      <div style="display:flex; justify-content:space-between; margin-bottom:6px; font-size:13px;">
        <span>Phí vận chuyển:</span>
        <span>${totals.shipping ? money(totals.shipping) : "<strong style='color:#15803d;'>Miễn phí</strong>"}</span>
      </div>
      ${totals.discount > 0 ? `
        <div style="display:flex; justify-content:space-between; margin-bottom:6px; font-size:13px; color:var(--accent-orange);">
          <span>Giảm giá voucher:</span>
          <strong>−${money(totals.discount)}</strong>
        </div>
      ` : ""}
      <div style="display:flex; justify-content:space-between; font-size:16px; font-weight:800; border-top:1px dashed var(--border-color); padding-top:8px; color:var(--primary-navy);">
        <span>Tổng thanh toán:</span>
        <span style="color:var(--accent-orange);">${money(totals.total)}</span>
      </div>
    </div>

    <form id="checkout-form">
      <div class="form-group" style="margin-bottom:12px;">
        <label for="checkout-name">Họ và tên người nhận (*)</label>
        <input id="checkout-name" name="name" required value="${escapeHtml(profile.name || "")}" placeholder="Nguyễn Văn An">
      </div>
      <div class="form-group" style="margin-bottom:12px;">
        <label for="checkout-phone">Số điện thoại nhận hàng (*)</label>
        <input id="checkout-phone" name="phone" type="tel" required minlength="9" maxlength="15" value="${escapeHtml(profile.phone || "")}" placeholder="0912345678">
      </div>
      <div class="form-group" style="margin-bottom:12px;">
        <label for="checkout-address">Địa chỉ giao hàng (*)</label>
        <input id="checkout-address" name="address" required minlength="6" placeholder="Số nhà, tên đường, phường/xã, quận/huyện, tỉnh/thành">
      </div>
      <div class="form-group" style="margin-bottom:16px;">
        <label for="checkout-note">Ghi chú giao hàng (nếu có)</label>
        <textarea id="checkout-note" name="note" rows="2" placeholder="Ví dụ: Giao giờ hành chính, gọi trước khi đến..."></textarea>
      </div>

      <div style="margin-bottom:20px;">
        <label style="display:block; font-size:13px; font-weight:700; margin-bottom:8px; color:var(--primary-navy);">Phương thức thanh toán:</label>
        <div style="display:flex; flex-direction:column; gap:8px;">
          <label style="display:flex; align-items:center; gap:8px; padding:10px; border:1px solid var(--border-color); border-radius:6px; cursor:pointer;">
            <input type="radio" name="payment" value="cod" checked onchange="document.getElementById('mock-qr-box').style.display='none';">
            <span><strong>Thanh toán khi nhận hàng (COD)</strong> · Trả tiền mặt cho shipper</span>
          </label>
          <label style="display:flex; align-items:center; gap:8px; padding:10px; border:1px solid var(--border-color); border-radius:6px; cursor:pointer;">
            <input type="radio" name="payment" value="bank_transfer" onchange="document.getElementById('mock-qr-box').style.display='block';">
            <span><strong>Chuyển khoản QR ngân hàng (Mô phỏng)</strong> · Quét mã VietQR</span>
          </label>
          <label style="display:flex; align-items:center; gap:8px; padding:10px; border:1px solid var(--border-color); border-radius:6px; cursor:pointer;">
            <input type="radio" name="payment" value="momo" onchange="document.getElementById('mock-qr-box').style.display='block';">
            <span><strong>Ví MoMo (Mô phỏng)</strong> · Thanh toán qua ví điện tử</span>
          </label>
        </div>

        <div id="mock-qr-box" style="display:none; margin-top:12px; padding:14px; background:#eff6ff; border:1px solid #bfdbfe; border-radius:8px; text-align:center;">
          <p style="margin:0 0 8px; font-weight:700; color:#1e40af; font-size:13px;">📱 MÃ QR THANH TOÁN MÔ PHỎNG</p>
          <div style="width:140px; height:140px; margin:auto; background:#fff; border:2px solid #3b82f6; border-radius:8px; display:grid; place-items:center; font-size:40px;">
            🏁
          </div>
          <small style="display:block; margin-top:8px; color:#1e40af;">Hệ thống mô phỏng: Sau khi bấm "Xác nhận đặt hàng", hệ thống sẽ tự động ghi nhận thanh toán.</small>
        </div>
      </div>

      <p id="checkout-error" style="color:#dc2626; font-size:13px; font-weight:600; display:none; margin-bottom:12px;"></p>

      <button class="button button-orange" style="width:100%; min-height:46px; font-size:15px;" type="submit">
        Xác nhận đặt hàng · ${money(totals.total)} <span>→</span>
      </button>
    </form>
  `;
  setModal(content, "#checkout-name");
}

async function placeOrder(form) {
  const data = new FormData(form);
  const name = String(data.get("name") || "").trim();
  const phone = String(data.get("phone") || "").trim();
  const address = String(data.get("address") || "").trim();

  if (!name || !phone || !address) {
    const message = document.getElementById("checkout-error");
    message.textContent = "Vui lòng điền đầy đủ họ tên, số điện thoại và địa chỉ nhận hàng.";
    message.style.display = "block";
    return;
  }

  try {
    const result = await apiRequest("/api/orders", {
      method: "POST",
      body: {
        name,
        phone,
        address,
        note: String(data.get("note") || "").trim(),
        payment: data.get("payment"),
        coupon: state.coupon
      }
    });
    state.coupon = "";
    state.couponDiscount = 0;
    await refreshBootstrap();
    renderBooks();
    renderCart();
    const order = result.order;

    setModal(`
      <div style="text-align:center; padding:20px 10px;">
        <div style="width:64px; height:64px; border-radius:50%; background:#dcfce7; color:#15803d; font-size:32px; display:grid; place-items:center; margin:0 auto 16px;">
          ✓
        </div>
        <p class="eyebrow">ĐẶT HÀNG THÀNH CÔNG</p>
        <h2 id="modal-title" style="color:var(--primary-navy); margin-bottom:8px;">Cảm ơn bạn đã mua sách tại BOOKSTORE!</h2>
        <p style="color:var(--text-muted); font-size:14px; margin-bottom:16px;">
          Đơn hàng của bạn đã được tiếp nhận và nhân viên sẽ liên hệ đóng gói sớm nhất.
        </p>
        <div style="display:inline-block; padding:10px 20px; background:#f8fafc; border:1px solid var(--border-color); border-radius:8px; margin-bottom:24px;">
          <span style="font-size:13px; color:var(--text-muted);">Mã đơn hàng:</span>
          <strong style="font-size:18px; color:var(--primary-navy); margin-left:8px;">#${escapeHtml(order.id)}</strong>
        </div>
        <div>
          <button class="button button-orange" data-action="view-orders">Xem đơn hàng của bạn <span>→</span></button>
        </div>
      </div>
    `);
  } catch (error) {
    const message = document.getElementById("checkout-error");
    message.textContent = error.message;
    message.style.display = "block";
  }
}

async function renderOrders() {
  try {
    const result = await apiRequest("/api/orders");
    state.orders = result.orders || [];
  } catch (error) {
    showToast(error.message, true);
    return;
  }

  const content = `
    <p class="eyebrow">TÀI KHOẢN CỦA TÔI</p>
    <h2 id="modal-title">Lịch sử đơn hàng</h2>
    <p style="color:var(--text-muted); font-size:13px; margin-bottom:20px;">Theo dõi tình trạng xử lý các đơn hàng bạn đã đặt.</p>

    <div style="display:flex; flex-direction:column; gap:16px;">
      ${state.orders.length ? state.orders.map(order => {
        const items = Array.isArray(order.items) ? order.items : [];
        const itemsList = items.map(item => `
          <div style="display:flex; justify-content:space-between; font-size:13px; margin-bottom:4px;">
            <span>• <strong>${escapeHtml(item.title)}</strong> × ${Number(item.quantity)}</span>
            <span>${money(item.price * item.quantity)}</span>
          </div>
        `).join("");

        const statusClass = `status-${order.status}`;
        const canCancel = ["pending", "confirmed"].includes(order.status);

        return `
          <div style="padding:18px; border:1px solid var(--border-color); border-radius:10px; background:#fff; box-shadow:var(--shadow-xs);">
            <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:12px; border-bottom:1px solid #f1f5f9; padding-bottom:10px;">
              <div>
                <strong style="font-size:15px; color:var(--primary-navy);">#${escapeHtml(order.id)}</strong>
                <span style="display:block; font-size:11.5px; color:var(--text-muted); margin-top:2px;">
                  Ngày đặt: ${new Date(order.createdAt).toLocaleDateString("vi-VN")} lúc ${new Date(order.createdAt).toLocaleTimeString("vi-VN", { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              <span class="badge-status ${statusClass}">${escapeHtml(STATUS_LABELS[order.status] || order.status)}</span>
            </div>

            <div style="margin-bottom:12px;">
              ${itemsList}
            </div>

            <div style="display:flex; justify-content:space-between; align-items:center; border-top:1px dashed var(--border-color); padding-top:10px;">
              <div>
                <span style="font-size:12px; color:var(--text-muted);">Tổng tiền:</span>
                <strong style="font-size:16px; color:var(--accent-orange); margin-left:6px;">${money(order.total)}</strong>
              </div>
              <div>
                ${canCancel ? `
                  <button class="button button-quiet btn-cancel-order" data-action="cancel-order" data-id="${escapeHtml(order.id)}" style="color:#dc2626; border:1.5px solid #fca5a5; background:#fef2f2; min-height:34px; padding:0 14px; font-size:12.5px; font-weight:700; border-radius:6px; cursor:pointer;" title="Hủy đơn hàng và hoàn lại số lượng sách vào kho">
                    ✕ Hủy đơn hàng
                  </button>
                ` : ""}
              </div>
            </div>
          </div>
        `;
      }).join("") : `
        <div class="empty-state">
          <span style="font-size:40px;">📦</span>
          <h3>Bạn chưa có đơn hàng nào</h3>
          <p>Hãy dạo quanh tủ sách và chọn những cuốn sách yêu thích nhé.</p>
        </div>
      `}
    </div>
  `;
  setModal(content);
}

async function cancelOrder(id) {
  if (!confirm(`Bạn có chắc chắn muốn hủy đơn hàng #${id} không? Các cuốn sách sẽ được hoàn lại kho tự động.`)) return;
  try {
    const res = await apiRequest(`/api/orders/${encodeURIComponent(id)}/cancel`, { method: "PATCH" });
    showToast(res.message || "Đã hủy đơn hàng thành công.");
    await refreshBootstrap();
    renderBooks();
    renderOrders();
  } catch (error) {
    showToast(error.message, true);
  }
}

async function renderCartPageCoupon() {
  const input = document.getElementById("coupon-code");
  const hint = document.getElementById("coupon-hint");
  if (!input || !hint) return;
  const code = input.value.trim().toUpperCase();
  if (!code) {
    state.coupon = "";
    state.couponDiscount = 0;
    hint.textContent = "Gợi ý: Dùng mã BOOKSTORE10 để giảm 10% hoặc FREESHIP.";
    renderCart();
    return;
  }
  try {
    const result = await apiRequest("/api/cart/coupon", { method: "POST", body: { code } });
    state.coupon = result.code;
    state.couponDiscount = Number(result.discount);
    hint.innerHTML = `Đã áp dụng mã <strong>${escapeHtml(result.code)}</strong> · Giảm ${money(result.discount)}.`;
    showToast("Mã giảm giá đã được áp dụng!");
    renderCart();
  } catch (error) {
    state.coupon = "";
    state.couponDiscount = 0;
    hint.textContent = error.message;
    showToast(error.message, true);
    renderCart();
  }
}

async function refreshCouponDiscount() {
  if (!state.coupon) return;
  try {
    const result = await apiRequest("/api/cart/coupon", { method: "POST", body: { code: state.coupon } });
    state.couponDiscount = Number(result.discount);
  } catch (error) {
    state.coupon = "";
    state.couponDiscount = 0;
  }
  renderCart();
}

async function initStore() {
  const search = document.getElementById("site-search");
  renderBooks();
  updateCartBadge();
  try {
    await refreshBootstrap();
    await loadCatalog();
    renderCart();
    ensureSocket();
  } catch (error) {
    showToast(`Lỗi nạp dữ liệu: ${error.message}`, true);
  }

  // Event delegations for books grid
  document.getElementById("book-grid")?.addEventListener("click", event => {
    const target = event.target.closest("[data-action]");
    if (target) {
      if (target.dataset.action === "add-cart") {
        event.stopPropagation();
        addToCart(target.dataset.id);
      }
      if (target.dataset.action === "favorite") {
        event.stopPropagation();
        toggleFavorite(target.dataset.id);
      }
      if (target.dataset.action === "book-detail") {
        renderProductDetail(target.dataset.id);
      }
      return;
    }
    const visual = event.target.closest(".book-visual");
    if (visual) renderProductDetail(visual.dataset.id);
  });

  // Search input
  search?.addEventListener("input", () => {
    searchTerm = search.value.trim();
    if (searchTerm) activeShelf = "all";
    window.clearTimeout(catalogTimer);
    catalogTimer = window.setTimeout(() => { void loadCatalog(); }, 250);
  });

  // Sort dropdown
  document.getElementById("sort-books")?.addEventListener("change", () => { void loadCatalog(); });

  // Clear filters
  document.getElementById("clear-filters")?.addEventListener("click", () => {
    setShelf("all", false);
    searchTerm = "";
    if (search) search.value = "";
    document.getElementById("sort-books").value = "featured";
    document.getElementById("filter-author").value = "";
    document.getElementById("filter-publisher").value = "";
    document.getElementById("filter-min-price").value = "";
    document.getElementById("filter-max-price").value = "";
    document.getElementById("filter-stock").value = "";
    void loadCatalog();
  });

  document.getElementById("reset-search")?.addEventListener("click", () => setShelf("all"));

  // Category filter pills
  document.getElementById("category-filters")?.addEventListener("click", event => {
    const filter = event.target.closest("[data-filter]");
    if (!filter) return;
    activeCategory = filter.dataset.filter;
    activeShelf = "all";
    void loadCatalog();
  });

  // Category Grid tiles
  document.getElementById("category-grid")?.addEventListener("click", event => {
    const tile = event.target.closest(".category-tile");
    if (!tile) return;
    activeCategory = tile.dataset.category;
    activeShelf = "all";
    void loadCatalog();
    document.getElementById("books").scrollIntoView({ behavior: "smooth" });
  });

  // Apply filters
  document.getElementById("apply-catalog-filters")?.addEventListener("click", () => {
    const min = document.getElementById("filter-min-price");
    const max = document.getElementById("filter-max-price");
    if ((min.value && Number(min.value) < 0) || (max.value && Number(max.value) < 0) ||
        (min.value && max.value && Number(min.value) > Number(max.value))) {
      showToast("Khoảng giá không hợp lệ. Giá từ phải nhỏ hơn giá đến.", true);
      return;
    }
    activeShelf = "all";
    void loadCatalog();
  });

  // Shelf tabs
  document.querySelectorAll("[data-shelf]").forEach(tab => {
    tab.addEventListener("click", () => setShelf(tab.dataset.shelf));
  });

  // Action buttons
  document.addEventListener("click", event => {
    const btn = event.target.closest("[data-action]");
    if (!btn) return;
    const action = btn.dataset.action;
    switch (action) {
      case "cart": window.location.href = "/cart"; break;
      case "close-cart": closeCart(); break;
      case "login": renderAuth("login"); break;
      case "register": renderAuth("register"); break;
      case "account": state.profile ? renderAccount() : renderAuth("login"); break;
      case "view-orders": renderOrders(); break;
      case "cancel-order": cancelOrder(btn.dataset.id); break;
      case "preview-book": openBookPreview(btn.dataset.id); break;
      case "copy-isbn": {
        const code = btn.dataset.code || "";
        if (navigator.clipboard?.writeText) {
          navigator.clipboard.writeText(code).then(() => showToast(`✓ Đã sao chép mã sách: ${code}`)).catch(() => showToast(`Mã sách: ${code}`));
        } else {
          showToast(`Mã sách: ${code}`);
        }
        break;
      }
      case "logout":
        apiRequest("/api/auth/logout", { method: "POST" }).then(async () => {
          state.profile = null;
          state.orders = [];
          state.favorites = [];
          csrfToken = "";
          await refreshBootstrap();
          closeModal();
          showToast("Bạn đã đăng xuất.");
        }).catch(err => showToast(err.message, true));
        break;
      case "detail-add-cart": {
        const qty = Number(document.getElementById("detail-qty")?.value || 1);
        closeModal();
        addToCart(btn.dataset.id, qty);
        break;
      }
      case "detail-buy-now": {
        const qty = Number(document.getElementById("detail-qty")?.value || 1);
        closeModal();
        addToCart(btn.dataset.id, qty).then(() => {
          window.location.href = "/cart";
        });
        break;
      }
    }
  });

  // Overlay
  document.getElementById("overlay")?.addEventListener("click", closeCart);

  // Cart drawer click actions
  document.getElementById("cart-drawer")?.addEventListener("click", event => {
    const target = event.target.closest("[data-action]");
    if (!target) return;
    if (target.dataset.action === "cart-quantity") updateQuantity(target.dataset.id, Number(target.dataset.delta));
    if (target.dataset.action === "remove-cart") updateQuantity(target.dataset.id, -999);
    if (target.dataset.action === "checkout") renderCheckout();
    if (target.dataset.action === "close-cart") closeCart();
  });

  // Coupon
  document.getElementById("apply-coupon")?.addEventListener("click", renderCartPageCoupon);

  // Modal events
  document.getElementById("modal-layer")?.addEventListener("click", event => {
    if (event.target.id === "modal-layer") closeModal();
  });
  document.getElementById("modal-card")?.addEventListener("click", event => {
    if (event.target.closest('[data-action="close-modal"]')) closeModal();
    if (event.target.closest('[data-action="auth-switch"]')) {
      const mode = event.target.closest('[data-action="auth-switch"]').dataset.mode;
      renderAuth(mode);
    }
  });

  // Form submits inside modal
  document.getElementById("modal-content")?.addEventListener("submit", async event => {
    event.preventDefault();
    const form = event.target;
    if (form.id === "auth-form") {
      const data = new FormData(form);
      const mode = form.dataset.mode;
      const endpoint = mode === "register" ? "/api/auth/register" : "/api/auth/login";
      const body = {
        email: String(data.get("email")).trim(),
        password: String(data.get("password")),
        ...(mode === "register" ? {
          name: String(data.get("name")).trim(),
          phone: String(data.get("phone") || "").trim()
        } : {})
      };
      const errorElement = document.getElementById("auth-error");
      const submitBtn = form.querySelector('button[type="submit"]');
      if (errorElement) {
        errorElement.textContent = "";
        errorElement.style.display = "none";
      }
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = `<span>Đang xử lý...</span>`;
      }
      try {
        const result = await apiRequest(endpoint, { method: "POST", body });
        csrfToken = result.csrfToken;
        state.profile = result.user;
        await refreshBootstrap();
        closeModal();
        renderBooks();
        renderCart();
        renderNavAuth();
        const roleLabel = state.profile.role === "admin" ? "Quản trị viên " : "";
        showToast(`Xin chào ${roleLabel}${state.profile.name}!`);
        if (state.profile.role === "admin" && window.location.pathname.startsWith("/admin")) {
          renderAdmin();
        }
      } catch (error) {
        if (errorElement) {
          errorElement.textContent = error.message;
          errorElement.style.display = "block";
        } else {
          showToast(error.message, true);
        }
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = `${mode === "register" ? "Tạo tài khoản ngay" : "Đăng nhập"} <span>→</span>`;
        }
      }
    }
    if (form.id === "checkout-form") {
      placeOrder(form);
    }
    if (form.id === "profile-form") {
      const data = new FormData(form);
      try {
        const body = {
          name: String(data.get("name")).trim(),
          phone: String(data.get("phone") || "").trim() || null
        };
        const result = await apiRequest("/api/profile", { method: "PATCH", body });
        state.profile = { ...state.profile, ...result.user };
        showToast("Đã cập nhật thông tin thành công!");
        closeModal();
        renderNavAuth();
      } catch (error) {
        const errorElement = document.getElementById("profile-error");
        if (errorElement) {
          errorElement.textContent = error.message;
          errorElement.style.display = "block";
        }
      }
    }
  });

  // Escape key
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") { closeModal(); closeCart(); }
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      search?.focus();
    }
  });
}

/* ============================================================
   ADMIN CONTROLLER LOGIC
   ============================================================ */

function adminHeading(title, description, action = "") {
  return `<div class="admin-heading" style="display:flex; justify-content:space-between; align-items:flex-end;">
    <div>
      <p class="eyebrow">BOOKSTORE / ${escapeHtml(title.toUpperCase())}</p>
      <h2>${escapeHtml(title)}</h2>
      <p>${escapeHtml(description)}</p>
    </div>
    ${action}
  </div>`;
}

function adminFilter(items, getText) {
  if (!adminSearchTerm) return items;
  const query = adminSearchTerm.toLocaleLowerCase("vi");
  return items.filter(item => getText(item).toLocaleLowerCase("vi").includes(query));
}

function adminBookRow(book) {
  const isOut = Number(book.stock) < 1;
  const statusLabel = isOut ? "Hết hàng" : book.active === false ? "Ngừng bán" : "Đang bán";
  const badgeClass = isOut ? "status-cancelled" : "status-delivered";
  const cover = book.coverImageUrl
    ? `<img src="${escapeHtml(book.coverImageUrl)}" alt="" style="width:40px; height:54px; border-radius:4px; object-fit:cover;">`
    : `<div style="width:40px; height:54px; border-radius:4px; background:#0f2e59; color:#fff; display:grid; place-items:center; font-size:9px;">Sách</div>`;

  return `
    <tr>
      <td>
        <div style="display:flex; align-items:center; gap:10px;">
          ${cover}
          <div>
            <strong>${escapeHtml(book.title)}</strong><br>
            <small style="color:var(--text-muted);">${escapeHtml(book.author)} · ${escapeHtml(book.category)}</small><br>
            <small style="color:#475569;">Mã sách: <code>${escapeHtml(getBookCode(book))}</code></small>
          </div>
        </div>
      </td>
      <td><strong>${money(book.price)}</strong></td>
      <td>${Number(book.stock)} cuốn</td>
      <td><span class="badge-status ${badgeClass}">${statusLabel}</span></td>
      <td>
        <div style="display:flex; gap:6px;">
          <button class="btn-action-edit" data-action="edit-book" data-id="${escapeHtml(book.id)}">Sửa</button>
          <button class="btn-action-delete" data-action="delete-book" data-id="${escapeHtml(book.id)}">Xóa</button>
        </div>
      </td>
    </tr>
  `;
}

function adminOrderRow(order) {
  const buyer = escapeHtml(order.name || order.customer_name || "Khách hàng");
  const itemsCount = (order.items || []).reduce((sum, item) => sum + Number(item.quantity || 0), 0);
  const statusClass = `status-${order.status}`;

  return `
    <tr>
      <td><strong>#${escapeHtml(order.id)}</strong></td>
      <td>
        <strong>${buyer}</strong><br>
        <small style="color:var(--text-muted);">${escapeHtml(order.phone || order.customer_phone || "")}</small>
      </td>
      <td>${itemsCount} cuốn</td>
      <td><strong style="color:var(--accent-orange);">${money(order.total)}</strong></td>
      <td><span class="badge-status ${statusClass}">${escapeHtml(STATUS_LABELS[order.status] || order.status)}</span></td>
      <td>${new Date(order.createdAt).toLocaleDateString("vi-VN")}</td>
      <td>
        <div style="display:flex; gap:6px;">
          <select data-action="change-order-status" data-id="${escapeHtml(order.id)}" style="padding:4px 8px; border-radius:4px; font-size:12px; border:1px solid var(--border-color);">
            <option value="">Cập nhật trạng thái...</option>
            ${order.status === "pending" ? `<option value="confirmed">Xác nhận đơn</option><option value="cancelled">Hủy đơn</option>` : ""}
            ${order.status === "confirmed" ? `<option value="shipping">Bắt đầu giao</option><option value="cancelled">Hủy đơn</option>` : ""}
            ${order.status === "shipping" ? `<option value="delivered">Đã giao thành công</option><option value="cancelled">Hủy đơn</option>` : ""}
          </select>
        </div>
      </td>
    </tr>
  `;
}

function renderOverview() {
  const summary = state.summary || {};
  const totalBooks = Number(summary.books || state.books.length);
  const totalOrders = Number(summary.orders || state.orders.length);
  const revenue = Number(summary.revenue || 0);
  const lowStock = Number(summary.lowStock || 0);
  const recentOrders = state.orders.slice(0, 6);

  return `
    ${adminHeading("Tổng quan hệ thống", "Số liệu thống kê thời gian thực từ cơ sở dữ liệu.")}

    <!-- 4 Metric Cards -->
    <div class="admin-metrics">
      <div class="metric-card">
        <div class="metric-icon metric-icon-blue">📚</div>
        <div class="metric-data">
          <strong>${totalBooks}</strong>
          <small>Tổng số sách</small>
        </div>
      </div>
      <div class="metric-card">
        <div class="metric-icon metric-icon-orange">📦</div>
        <div class="metric-data">
          <strong>${totalOrders}</strong>
          <small>Tổng đơn hàng</small>
        </div>
      </div>
      <div class="metric-card">
        <div class="metric-icon metric-icon-green">💰</div>
        <div class="metric-data">
          <strong>${money(revenue)}</strong>
          <small>Doanh thu đơn đã giao</small>
        </div>
      </div>
      <div class="metric-card">
        <div class="metric-icon metric-icon-red">⚠️</div>
        <div class="metric-data">
          <strong>${lowStock}</strong>
          <small>Sách hết / sắp hết hàng</small>
        </div>
      </div>
    </div>

    <!-- Recent Orders Table -->
    <div class="admin-table-card">
      <div class="admin-table-header">
        <h3>Đơn hàng mới nhất</h3>
        <button class="text-link" data-admin-tab="orders">Xem tất cả đơn hàng →</button>
      </div>
      ${recentOrders.length ? `
        <table class="admin-table">
          <thead>
            <tr>
              <th>Mã đơn</th>
              <th>Khách hàng</th>
              <th>Số lượng</th>
              <th>Tổng tiền</th>
              <th>Trạng thái</th>
              <th>Ngày đặt</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            ${recentOrders.map(adminOrderRow).join("")}
          </tbody>
        </table>
      ` : `
        <div style="padding:40px; text-align:center; color:var(--text-muted);">Chưa có đơn hàng nào. Hãy ghé website thử đặt sách nhé.</div>
      `}
    </div>
  `;
}

function renderBooksAdmin() {
  const books = adminFilter(state.books, book => [book.title, book.author, book.isbn, book.category].join(" "));
  return `
    ${adminHeading("Quản lý kho sách", `Tổng cộng ${state.books.length} đầu sách đang có trong hệ thống.`, `
      <button class="button button-orange" data-action="admin-add-book">＋ Thêm sách mới</button>
    `)}

    <div style="margin-bottom:16px;">
      <input type="search" class="admin-view-search" placeholder="⌕  Tìm kiếm theo tên sách, tác giả, ISBN..." value="${escapeHtml(adminSearchTerm)}" style="width:100%; max-width:400px; padding:9px 14px; border:1px solid var(--border-color); border-radius:8px; font-size:13px;">
    </div>

    <div class="admin-table-card">
      ${books.length ? `
        <table class="admin-table">
          <thead>
            <tr>
              <th>Thông tin sách</th>
              <th>Giá bán</th>
              <th>Tồn kho</th>
              <th>Trạng thái</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            ${books.map(adminBookRow).join("")}
          </tbody>
        </table>
      ` : `
        <div style="padding:40px; text-align:center; color:var(--text-muted);">Không tìm thấy cuốn sách nào khớp với từ khóa tìm kiếm.</div>
      `}
    </div>
  `;
}

function renderOrdersAdmin() {
  const orders = adminFilter(state.orders, order => [order.id, order.name, order.phone, STATUS_LABELS[order.status]].join(" "));
  return `
    ${adminHeading("Quản lý đơn hàng", "Theo dõi và cập nhật trạng thái đơn hàng của khách.")}

    <div style="margin-bottom:16px;">
      <input type="search" class="admin-view-search" placeholder="⌕  Tìm kiếm theo mã đơn, tên khách, SĐT..." value="${escapeHtml(adminSearchTerm)}" style="width:100%; max-width:400px; padding:9px 14px; border:1px solid var(--border-color); border-radius:8px; font-size:13px;">
    </div>

    <div class="admin-table-card">
      ${orders.length ? `
        <table class="admin-table">
          <thead>
            <tr>
              <th>Mã đơn</th>
              <th>Khách hàng</th>
              <th>Số lượng</th>
              <th>Tổng tiền</th>
              <th>Trạng thái</th>
              <th>Ngày đặt</th>
              <th>Cập nhật trạng thái</th>
            </tr>
          </thead>
          <tbody>
            ${orders.map(adminOrderRow).join("")}
          </tbody>
        </table>
      ` : `
        <div style="padding:40px; text-align:center; color:var(--text-muted);">Chưa có đơn hàng nào trong hệ thống.</div>
      `}
    </div>
  `;
}

function renderCustomersAdmin() {
  const rows = adminFilter(state.customers || [], c => [c.name, c.email, c.phone].join(" "));
  return `
    ${adminHeading("Quản lý khách hàng", "Danh sách người dùng đã đăng ký tài khoản.")}

    <div class="admin-table-card">
      ${rows.length ? `
        <table class="admin-table">
          <thead>
            <tr>
              <th>Khách hàng</th>
              <th>Email</th>
              <th>Số điện thoại</th>
              <th>Số đơn hàng</th>
              <th>Tổng chi tiêu</th>
            </tr>
          </thead>
          <tbody>
            ${rows.map(c => `
              <tr>
                <td><strong>${escapeHtml(c.name)}</strong></td>
                <td>${escapeHtml(c.email)}</td>
                <td>${escapeHtml(c.phone || "—")}</td>
                <td>${c.orders || 0}</td>
                <td><strong style="color:var(--accent-orange);">${money(c.total || 0)}</strong></td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      ` : `
        <div style="padding:40px; text-align:center; color:var(--text-muted);">Chưa có tài khoản khách hàng nào.</div>
      `}
    </div>
  `;
}

function renderCategoriesAdmin() {
  const rows = adminFilter(state.categories || [], c => c.name);
  return `
    ${adminHeading("Quản lý danh mục sách", "Thêm, chỉnh sửa hoặc bật/tắt danh mục thể loại sách.", `
      <button class="button button-orange" data-action="admin-add-category">＋ Thêm danh mục</button>
    `)}

    <div class="admin-table-card">
      ${rows.length ? `
        <table class="admin-table">
          <thead>
            <tr>
              <th>Tên danh mục</th>
              <th>Slug</th>
              <th>Số đầu sách</th>
              <th>Trạng thái</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            ${rows.map(c => `
              <tr>
                <td><strong>${escapeHtml(c.name)}</strong></td>
                <td><code>${escapeHtml(c.slug)}</code></td>
                <td>${c.books || 0} cuốn</td>
                <td><span class="badge-status ${c.active ? "status-delivered" : "status-cancelled"}">${c.active ? "Đang hiển thị" : "Đang ẩn"}</span></td>
                <td>
                  <button class="btn-action-edit" data-action="edit-category" data-id="${c.id}">Sửa</button>
                </td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      ` : `
        <div style="padding:40px; text-align:center; color:var(--text-muted);">Chưa có danh mục sách nào.</div>
      `}
    </div>
  `;
}

function renderAuthorsAdmin() {
  const rows = adminFilter(state.authors || [], a => a.author || "");
  return `
    ${adminHeading("Tác giả & Nhà xuất bản", "Danh sách tác giả và đối tác NXB.")}

    <div class="admin-table-card">
      ${rows.length ? `
        <table class="admin-table">
          <thead>
            <tr>
              <th>Tác giả</th>
              <th>Nhà xuất bản</th>
              <th>Số đầu sách</th>
            </tr>
          </thead>
          <tbody>
            ${rows.map(a => `
              <tr>
                <td><strong>${escapeHtml(a.author)}</strong></td>
                <td>${escapeHtml(a.publisher || "—")}</td>
                <td>${a.books || 0} cuốn</td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      ` : `
        <div style="padding:40px; text-align:center; color:var(--text-muted);">Chưa có dữ liệu tác giả.</div>
      `}
    </div>
  `;
}

function renderVouchersAdmin() {
  const rows = state.vouchers || [];
  return `
    ${adminHeading("Mã giảm giá (Voucher)", "Tạo và quản lý các chương trình ưu đãi khuyến mãi.", `
      <button class="button button-orange" data-action="admin-add-voucher">＋ Tạo voucher mới</button>
    `)}

    <div class="admin-table-card">
      ${rows.length ? `
        <table class="admin-table">
          <thead>
            <tr>
              <th>Mã voucher</th>
              <th>Mức giảm</th>
              <th>Đơn tối thiểu</th>
              <th>Đã dùng</th>
              <th>Trạng thái</th>
            </tr>
          </thead>
          <tbody>
            ${rows.map(v => `
              <tr>
                <td><strong><code>${escapeHtml(v.code)}</code></strong></td>
                <td>${v.type === "fixed" ? money(v.value) : `${v.value}%`}</td>
                <td>${money(v.minimum)}</td>
                <td>${v.used || 0} lượt</td>
                <td><span class="badge-status ${v.active ? "status-delivered" : "status-cancelled"}">${v.active ? "Đang bật" : "Đã tắt"}</span></td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      ` : `
        <div style="padding:40px; text-align:center; color:var(--text-muted);">Chưa có mã giảm giá nào.</div>
      `}
    </div>
  `;
}

function renderRevenueAdmin() {
  const analytics = state.analytics || {};
  const rows = analytics.bestsellers || [];
  return `
    ${adminHeading("Báo cáo doanh thu", "Thống kê tình hình kinh doanh tổng thể.")}

    <div class="admin-metrics" style="grid-template-columns: repeat(2, 1fr);">
      <div class="metric-card">
        <div class="metric-icon metric-icon-green">💵</div>
        <div class="metric-data">
          <strong>${money(analytics.totalRevenue || state.summary?.revenue || 0)}</strong>
          <small>Tổng doanh thu đơn hoàn thành</small>
        </div>
      </div>
      <div class="metric-card">
        <div class="metric-icon metric-icon-blue">📈</div>
        <div class="metric-data">
          <strong>${analytics.soldBooks || state.summary?.soldBooks || 0} cuốn</strong>
          <small>Tổng số lượng sách đã bán</small>
        </div>
      </div>
    </div>

    <div class="admin-table-card">
      <div class="admin-table-header">
        <h3>Top sách bán chạy nhất</h3>
      </div>
      ${rows.length ? `
        <table class="admin-table">
          <thead>
            <tr>
              <th>Tên sách</th>
              <th>Số lượng đã bán</th>
            </tr>
          </thead>
          <tbody>
            ${rows.map(item => `
              <tr>
                <td><strong>${escapeHtml(item.title)}</strong></td>
                <td>${item.quantity} cuốn</td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      ` : `
        <div style="padding:40px; text-align:center; color:var(--text-muted);">Chưa có đơn hàng nào hoàn tất để thống kê.</div>
      `}
    </div>
  `;
}

const ADMIN_RENDERERS = {
  overview: renderOverview,
  books: renderBooksAdmin,
  orders: renderOrdersAdmin,
  customers: renderCustomersAdmin,
  categories: renderCategoriesAdmin,
  authors: renderAuthorsAdmin,
  vouchers: renderVouchersAdmin,
  revenue: renderRevenueAdmin
};

async function loadAdminData() {
  const endpoints = {
    overview: "/api/admin/summary",
    books: "/api/admin/books",
    orders: "/api/admin/orders",
    customers: "/api/admin/customers",
    categories: "/api/admin/categories",
    authors: "/api/admin/authors",
    vouchers: "/api/admin/vouchers",
    revenue: "/api/admin/analytics"
  };
  const url = endpoints[currentAdminTab] || "/api/admin/summary";
  const data = await apiRequest(url);
  if (currentAdminTab === "overview") state.summary = data;
  if (currentAdminTab === "books") state.books = data.books || [];
  if (currentAdminTab === "orders") state.orders = data.orders || [];
  if (currentAdminTab === "customers") state.customers = data.customers || [];
  if (currentAdminTab === "categories") state.categories = data.categories || [];
  if (currentAdminTab === "authors") state.authors = data.authors || [];
  if (currentAdminTab === "vouchers") state.vouchers = data.vouchers || [];
  if (currentAdminTab === "revenue") state.analytics = data;
}

async function renderAdmin() {
  const container = document.getElementById("admin-content");
  if (!container) return;
  if (state.profile?.role !== "admin") {
    renderAdminLogin();
    return;
  }
  container.innerHTML = `<div style="padding:40px; text-align:center;">Đang tải dữ liệu quản trị...</div>`;
  try {
    await loadAdminData();
  } catch (error) {
    if (error.status === 401 || error.status === 403) return;
    container.innerHTML = `<div style="padding:40px; color:#dc2626;">Lỗi tải dữ liệu: ${error.message}</div>`;
    return;
  }
  container.innerHTML = (ADMIN_RENDERERS[currentAdminTab] || renderOverview)();

  document.querySelectorAll("[data-admin-tab]").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.adminTab === currentAdminTab);
  });
  updateCartBadge();
}

function renderBookForm(book = null) {
  const edit = Boolean(book);
  const categories = [...new Set([
    ...(state.categories || []).filter(c => c.active !== false).map(c => c.name),
    ...state.books.map(b => b.category),
    "Văn học", "Kinh tế", "Kỹ năng sống", "Tâm lý học", "Công nghệ thông tin", "Thiếu nhi", "Ngoại ngữ"
  ])];

  const content = `
    <p class="eyebrow">BOOKSTORE · QUẢN LÝ SÁCH</p>
    <h2 id="modal-title">${edit ? "Chỉnh sửa thông tin sách" : "Thêm sách mới vào kho"}</h2>

    <form id="admin-book-form" data-id="${escapeHtml(book?.id || "")}">
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px; margin-bottom:12px;">
        <div class="form-group" style="grid-column: 1 / -1;">
          <label for="book-title">Tên sách (*)</label>
          <input id="book-title" name="title" required value="${escapeHtml(book?.title || "")}">
        </div>
        <div class="form-group">
          <label for="book-author">Tác giả (*)</label>
          <input id="book-author" name="author" required value="${escapeHtml(book?.author || "")}">
        </div>
        <div class="form-group">
          <label for="book-category">Danh mục thể loại (*)</label>
          <select id="book-category" name="category" required>
            ${categories.map(c => `<option value="${escapeHtml(c)}" ${book?.category === c ? "selected" : ""}>${escapeHtml(c)}</option>`).join("")}
          </select>
        </div>
        <div class="form-group">
          <label for="book-price">Giá bán (₫) (*)</label>
          <input id="book-price" name="price" type="number" min="0" required value="${book?.price ?? ""}">
        </div>
        <div class="form-group">
          <label for="book-oldPrice">Giá niêm yết cũ (₫)</label>
          <input id="book-oldPrice" name="oldPrice" type="number" min="0" value="${book?.oldPrice ?? ""}">
        </div>
        <div class="form-group">
          <label for="book-stock">Số lượng tồn kho (*)</label>
          <input id="book-stock" name="stock" type="number" min="0" required value="${book?.stock ?? 10}">
        </div>
        <div class="form-group">
          <label for="book-publisher">Nhà xuất bản</label>
          <input id="book-publisher" name="publisher" value="${escapeHtml(book?.publisher || "NXB BOOKSTORE")}">
        </div>
        <div class="form-group" style="grid-column: 1 / -1;">
          <label for="book-isbn">Mã sách (ISBN-13)</label>
          <div style="display:flex; gap:8px;">
            <input id="book-isbn" name="isbn" value="${escapeHtml(book?.isbn || "")}" placeholder="Ví dụ: 978-632-07-1839-9" style="flex:1; font-family:monospace;">
            <button type="button" class="button button-quiet" onclick="document.getElementById('book-isbn').value = generateValidIsbn13();" style="min-height:38px; padding:0 14px; font-size:12.5px; white-space:nowrap;">
              🎲 Tạo mã ISBN
            </button>
          </div>
        </div>
        <div class="form-group" style="grid-column: 1 / -1;">
          <label for="book-coverImageUrl">URL ảnh bìa sách (HTTPS)</label>
          <input id="book-coverImageUrl" name="coverImageUrl" value="${escapeHtml(book?.coverImageUrl || "")}" placeholder="https://...">
        </div>
        <div class="form-group" style="grid-column: 1 / -1;">
          <label for="book-description">Mô tả tóm tắt sách</label>
          <textarea id="book-description" name="description" rows="3">${escapeHtml(book?.description || "")}</textarea>
        </div>
      </div>

      <p id="book-form-error" style="color:#dc2626; font-size:13px; font-weight:600; display:none; margin-bottom:12px;"></p>
      <button class="button button-orange" style="width:100%; min-height:44px;" type="submit">
        ${edit ? "Lưu thay đổi" : "Thêm sách vào kho"} <span>→</span>
      </button>
    </form>
  `;
  setModal(content, "#book-title");
}

async function saveAdminBook(form) {
  const data = new FormData(form);
  const title = String(data.get("title")).trim();
  const author = String(data.get("author")).trim();
  const price = Number(data.get("price"));
  const stock = Number(data.get("stock"));
  const oldPrice = Number(data.get("oldPrice")) || null;
  const editId = form.dataset.id;

  if (!title || !author || !Number.isFinite(price) || price < 0 || !Number.isInteger(stock) || stock < 0) {
    const err = document.getElementById("book-form-error");
    err.textContent = "Vui lòng nhập đầy đủ tên sách, giá bán và số lượng tồn kho hợp lệ.";
    err.style.display = "block";
    return;
  }

  const payload = {
    title,
    author,
    price,
    oldPrice,
    stock,
    isbn: String(data.get("isbn") || "").trim(),
    publisher: String(data.get("publisher") || "NXB BOOKSTORE").trim(),
    category: String(data.get("category")),
    description: String(data.get("description") || "").trim(),
    coverImageUrl: String(data.get("coverImageUrl") || "").trim()
  };

  try {
    const url = editId ? `/api/admin/books/${encodeURIComponent(editId)}` : "/api/admin/books";
    await apiRequest(url, { method: editId ? "PATCH" : "POST", body: payload });
    closeModal();
    await renderAdmin();
    showToast(editId ? "Đã cập nhật sách thành công!" : "Đã thêm sách mới vào kho!");
  } catch (error) {
    const err = document.getElementById("book-form-error");
    err.textContent = error.message;
    err.style.display = "block";
  }
}

async function initAdmin() {
  adminContext = true;

  // Modal backdrop click
  document.getElementById("modal-layer")?.addEventListener("click", event => {
    if (event.target.id === "modal-layer") closeModal();
  });

  // Modal buttons (close button & auth switcher)
  document.getElementById("modal-card")?.addEventListener("click", event => {
    if (event.target.closest('[data-action="close-modal"]')) closeModal();
    if (event.target.closest('[data-action="auth-switch"]')) {
      const mode = event.target.closest('[data-action="auth-switch"]').dataset.mode;
      renderAuth(mode);
    }
  });

  // Re-open admin login if closed
  document.addEventListener("click", event => {
    if (event.target.closest('[data-action="open-admin-login"]')) {
      renderAdminLogin();
    }
  });

  try {
    await refreshBootstrap();
    if (state.profile?.role !== "admin") {
      const adminContent = document.getElementById("admin-content");
      if (adminContent) {
        adminContent.innerHTML = `
          <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; padding:60px 20px; text-align:center;">
            <div style="font-size:48px; margin-bottom:16px;">🔐</div>
            <h2 style="font-size:22px; color:var(--primary-navy); margin-bottom:8px;">Khu vực Quản trị hệ thống</h2>
            <p style="color:var(--text-muted); font-size:14px; max-width:420px; margin-bottom:24px;">
              Vui lòng đăng nhập với tài khoản Quản trị viên (Admin) để quản lý sách, đơn hàng và xem thống kê doanh thu.
            </p>
            <button class="button button-orange" data-action="open-admin-login" style="padding:10px 24px; font-size:14px;">
              Đăng nhập Quản trị viên →
            </button>
            <div style="margin-top:24px; padding:12px 18px; background:#f8fafc; border-radius:8px; border:1px solid #e2e8f0; font-size:12px; color:#64748b; text-align:left;">
              <strong>Tài khoản Demo Admin:</strong><br>
              Email: <code>admin@bookstore.vn</code><br>
              Mật khẩu: <code>Admin@123456</code>
            </div>
          </div>
        `;
      }
      renderAdminLogin();
    } else {
      ensureSocket();
      await renderAdmin();
    }
  } catch (error) {
    document.getElementById("admin-content").innerHTML = `<div style="padding:40px; color:#dc2626;">Lỗi kết nối: ${error.message}</div>`;
  }

  document.querySelector(".admin-nav")?.addEventListener("click", event => {
    const btn = event.target.closest("[data-admin-tab]");
    if (!btn) return;
    currentAdminTab = btn.dataset.adminTab;
    adminSearchTerm = "";
    renderAdmin();
  });

  document.getElementById("admin-search")?.addEventListener("input", event => {
    adminSearchTerm = event.target.value.trim();
    if (currentAdminTab === "overview" && adminSearchTerm) currentAdminTab = "books";
    renderAdmin();
  });

  document.getElementById("admin-content")?.addEventListener("input", event => {
    if (event.target.classList.contains("admin-view-search")) {
      adminSearchTerm = event.target.value.trim();
      renderAdmin();
      const input = document.querySelector(".admin-view-search");
      input?.focus();
    }
  });

  document.getElementById("admin-content")?.addEventListener("click", async event => {
    const target = event.target.closest("[data-action]");
    if (!target) return;
    const action = target.dataset.action;

    if (action === "admin-add-book") renderBookForm();
    if (action === "edit-book") {
      const book = getBook(target.dataset.id);
      if (book) renderBookForm(book);
    }
    if (action === "delete-book") {
      if (!confirm(`Bạn có chắc chắn muốn xóa cuốn sách này?`)) return;
      try {
        await apiRequest(`/api/admin/books/${encodeURIComponent(target.dataset.id)}`, { method: "DELETE" });
        showToast("Đã xóa sách khỏi kho.");
        await renderAdmin();
      } catch (error) {
        showToast(error.message, true);
      }
    }
    if (action === "admin-add-category") {
      setModal(`
        <p class="eyebrow">DANH MỤC SÁCH</p>
        <h2 id="modal-title">Thêm danh mục mới</h2>
        <form id="category-form">
          <div class="form-group" style="margin-bottom:12px;">
            <label for="cat-name">Tên danh mục (*)</label>
            <input id="cat-name" name="name" required placeholder="Ví dụ: Lịch sử, Khoa học...">
          </div>
          <div class="form-group" style="margin-bottom:16px;">
            <label for="cat-desc">Mô tả danh mục</label>
            <textarea id="cat-desc" name="description" rows="2" placeholder="Giới thiệu về thể loại sách..."></textarea>
          </div>
          <p id="category-error" style="color:#dc2626; font-size:13px; font-weight:600; display:none; margin-bottom:12px;"></p>
          <button class="button button-orange" style="width:100%; min-height:42px;" type="submit">Lưu danh mục</button>
        </form>
      `);
    }
  });

  document.getElementById("admin-content")?.addEventListener("change", async event => {
    if (event.target.dataset.action === "change-order-status") {
      const orderId = event.target.dataset.id;
      const nextStatus = event.target.value;
      if (!nextStatus) return;
      if (!confirm(`Cập nhật trạng thái đơn #${orderId} sang "${STATUS_LABELS[nextStatus] || nextStatus}"?`)) {
        event.target.value = "";
        return;
      }
      try {
        await apiRequest(`/api/admin/orders/${encodeURIComponent(orderId)}/status`, {
          method: "PATCH",
          body: { status: nextStatus }
        });
        showToast(`Đơn hàng #${orderId} đã được cập nhật thành công.`);
        await renderAdmin();
      } catch (error) {
        showToast(error.message, true);
        event.target.value = "";
      }
    }
  });

  document.addEventListener("click", event => {
    if (event.target.closest('[data-action="admin-logout"]')) {
      apiRequest("/api/auth/logout", { method: "POST" }).then(() => {
        state.profile = null;
        window.location.href = "/";
      }).catch(err => showToast(err.message, true));
    }
  });

  document.getElementById("modal-content")?.addEventListener("submit", async event => {
    event.preventDefault();

    if (event.target.id === "auth-form") {
      const form = event.target;
      const data = new FormData(form);
      const mode = form.dataset.mode;
      const endpoint = mode === "register" ? "/api/auth/register" : "/api/auth/login";
      const body = {
        email: String(data.get("email")).trim(),
        password: String(data.get("password")),
        ...(mode === "register" ? {
          name: String(data.get("name")).trim(),
          phone: String(data.get("phone") || "").trim()
        } : {})
      };
      const errorElement = document.getElementById("auth-error");
      const submitBtn = form.querySelector('button[type="submit"]');
      if (errorElement) {
        errorElement.textContent = "";
        errorElement.style.display = "none";
      }
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = `<span>Đang xác thực...</span>`;
      }
      try {
        const result = await apiRequest(endpoint, { method: "POST", body });
        if (result.user.role !== "admin") {
          throw new Error("Tài khoản của bạn không có quyền Quản trị viên (Admin).");
        }
        csrfToken = result.csrfToken;
        state.profile = result.user;
        await refreshBootstrap();
        closeModal();
        ensureSocket();
        await renderAdmin();
        const adminName = document.querySelector(".admin-user strong");
        if (adminName) adminName.textContent = state.profile.name;
        showToast(`Xin chào Quản trị viên ${state.profile.name}!`);
      } catch (error) {
        if (errorElement) {
          errorElement.textContent = error.message;
          errorElement.style.display = "block";
        } else {
          showToast(error.message, true);
        }
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = `Đăng nhập <span>→</span>`;
        }
      }
    }

    if (event.target.id === "admin-book-form") {
      await saveAdminBook(event.target);
    }
    if (event.target.id === "category-form") {
      const data = new FormData(event.target);
      try {
        await apiRequest("/api/admin/categories", {
          method: "POST",
          body: {
            name: String(data.get("name")).trim(),
            description: String(data.get("description") || "").trim()
          }
        });
        closeModal();
        await renderAdmin();
        showToast("Đã thêm danh mục mới thành công!");
      } catch (error) {
        const err = document.getElementById("category-error");
        if (err) {
          err.textContent = error.message;
          err.style.display = "block";
        }
      }
    }
  });
}

// ====================================================
// TRANG GIỎ HÀNG RIÊNG BIỆT (DEDICATED CART PAGE)
// ====================================================
function renderDedicatedCartPage() {
  const container = document.getElementById("cart-page-container");
  if (!container) return;

  state.cart = state.cart.filter(item => getBook(item.id));
  const count = state.cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartBadge = document.getElementById("cart-count");
  if (cartBadge) cartBadge.textContent = String(count);

  if (state.cart.length === 0) {
    container.innerHTML = `
      <div style="background:#fff; border:1px solid var(--border-color); border-radius:12px; padding:60px 24px; text-align:center; box-shadow:var(--shadow-xs);">
        <div style="font-size:64px; margin-bottom:16px;">🛍️</div>
        <h2 style="font-size:22px; color:var(--primary-navy); margin:0 0 8px 0; font-weight:800;">Giỏ hàng của bạn đang trống</h2>
        <p style="color:var(--text-muted); font-size:14px; max-width:440px; margin:0 auto 24px auto;">
          Bạn chưa chọn cuốn sách nào vào giỏ hàng. Hãy dạo quanh tủ sách và chọn những tựa sách yêu thích nhé!
        </p>
        <a href="/" class="button button-orange" style="padding:12px 28px; font-size:14px; font-weight:700; text-decoration:none; display:inline-flex; align-items:center; gap:8px;">
          Khám phá tủ sách ngay →
        </a>
      </div>
    `;
    return;
  }

  const totals = cartTotals();

  const itemsHtml = state.cart.map(item => {
    const book = getBook(item.id);
    const itemTotal = Number(book.price) * item.quantity;
    const cover = book.coverImageUrl
      ? `<img src="${escapeHtml(book.coverImageUrl)}" alt="${escapeHtml(book.title)}" style="width:72px; height:98px; object-fit:cover; border-radius:6px; border:1px solid #e2e8f0; flex-shrink:0;">`
      : `<div style="width:72px; height:98px; background:#0f2e59; color:#fff; border-radius:6px; display:grid; place-items:center; font-size:11px; text-align:center; padding:4px; flex-shrink:0;">${escapeHtml(book.title.slice(0, 10))}</div>`;

    return `
      <div class="cart-page-item" style="display:flex; gap:16px; align-items:center; padding:18px; border-bottom:1px solid #f1f5f9; background:#fff;">
        ${cover}
        <div style="flex:1; min-width:0;">
          <a href="/?search=${encodeURIComponent(book.title)}" style="text-decoration:none; color:inherit;">
            <h3 style="font-size:15px; font-weight:700; color:var(--primary-navy); margin:0 0 4px 0; line-height:1.4;">${escapeHtml(book.title)}</h3>
          </a>
          <div style="font-size:12.5px; color:var(--text-muted); margin-bottom:8px;">
            Tác giả: <strong>${escapeHtml(book.author)}</strong> | Thể loại: <span>${escapeHtml(book.category)}</span><br>
            <span>Mã sách (ISBN): <code class="isbn-inline-code">${escapeHtml(getBookCode(book))}</code></span>
          </div>
          <div style="display:flex; align-items:center; gap:12px; flex-wrap:wrap;">
            <span style="font-size:15px; font-weight:700; color:var(--accent-orange);">${money(book.price)}</span>
            ${Number(book.oldPrice) > book.price ? `<span style="font-size:12px; text-decoration:line-through; color:var(--text-muted);">${money(book.oldPrice)}</span>` : ""}
            <span style="font-size:11px; color:#16a34a; background:#dcfce7; padding:2px 8px; border-radius:4px; font-weight:600;">Còn ${book.stock} cuốn</span>
          </div>
        </div>

        <div style="display:flex; flex-direction:column; align-items:center; gap:6px;">
          <div class="cart-qty-ctrl" style="display:inline-flex; align-items:center; border:1px solid #cbd5e1; border-radius:6px; overflow:hidden;">
            <button data-action="cart-quantity" data-id="${escapeHtml(book.id)}" data-delta="-1" style="width:32px; height:32px; border:0; background:#f8fafc; cursor:pointer; font-size:16px; font-weight:700;">−</button>
            <span style="width:36px; text-align:center; font-weight:700; font-size:13px;">${item.quantity}</span>
            <button data-action="cart-quantity" data-id="${escapeHtml(book.id)}" data-delta="1" style="width:32px; height:32px; border:0; background:#f8fafc; cursor:pointer; font-size:16px; font-weight:700;" ${item.quantity >= book.stock ? "disabled" : ""}>+</button>
          </div>
          <button data-action="remove-cart" data-id="${escapeHtml(book.id)}" style="background:none; border:0; color:#dc2626; font-size:12px; cursor:pointer; display:inline-flex; align-items:center; gap:4px; padding:2px 6px;">
            🗑️ Xóa
          </button>
        </div>

        <div style="width:110px; text-align:right;">
          <strong style="font-size:16px; color:var(--primary-navy);">${money(itemTotal)}</strong>
        </div>
      </div>
    `;
  }).join("");

  container.innerHTML = `
    <div class="cart-page-layout">
      <!-- Cột Trái: Danh sách sản phẩm & Voucher -->
      <div>
        <div style="background:#fff; border:1px solid var(--border-color); border-radius:10px; overflow:hidden; box-shadow:var(--shadow-xs); margin-bottom:20px;">
          <div style="padding:14px 18px; background:#f8fafc; border-bottom:1px solid var(--border-color); display:flex; justify-content:space-between; align-items:center;">
            <strong style="font-size:14px; color:var(--primary-navy);">Sản phẩm trong giỏ (${count} cuốn)</strong>
            <span style="font-size:12.5px; color:var(--text-muted);">Đơn hàng được bảo hiểm vận chuyển</span>
          </div>
          <div id="cart-page-items-list">
            ${itemsHtml}
          </div>
        </div>

        <!-- Khung áp dụng Coupon / Voucher -->
        <div style="background:#fff; border:1px solid var(--border-color); border-radius:10px; padding:18px; box-shadow:var(--shadow-xs);">
          <div style="display:flex; align-items:center; gap:8px; margin-bottom:10px;">
            <span style="font-size:18px;">🎟️</span>
            <strong style="font-size:14px; color:var(--primary-navy);">Mã ưu đãi / Voucher giảm giá</strong>
          </div>
          <div style="display:flex; gap:10px;">
            <input id="dedicated-coupon-input" value="${escapeHtml(state.coupon || '')}" placeholder="Nhập mã BOOKSTORE10 hoặc FREESHIP" style="flex:1; padding:10px 14px; border:1px solid #cbd5e1; border-radius:6px; font-size:13.5px; text-transform:uppercase; font-weight:600;">
            <button data-action="apply-cart-coupon" class="button button-navy" style="min-height:42px; padding:0 20px; font-size:13.5px; font-weight:700;">
              Áp dụng
            </button>
          </div>
          <div id="dedicated-coupon-hint" style="margin-top:8px; font-size:12px; color:var(--text-muted);">
            ${state.coupon ? `<span style="color:#16a34a; font-weight:600;">✓ Đã áp dụng mã <strong>${escapeHtml(state.coupon)}</strong> · Giảm ${money(totals.discount)}</span>` : `Gợi ý: Dùng mã <button data-action="quick-coupon" data-code="BOOKSTORE10" style="background:none; border:none; color:var(--accent-orange); font-weight:700; cursor:pointer; text-decoration:underline;">BOOKSTORE10</button> (Giảm 10%) hoặc <button data-action="quick-coupon" data-code="FREESHIP" style="background:none; border:none; color:var(--accent-orange); font-weight:700; cursor:pointer; text-decoration:underline;">FREESHIP</button>`}
          </div>
        </div>
      </div>

      <!-- Cột Phải: Tóm tắt đơn hàng & Thông tin thanh toán -->
      <div>
        <div style="background:#fff; border:1px solid var(--border-color); border-radius:10px; padding:20px; box-shadow:var(--shadow-xs); margin-bottom:20px;">
          <h3 style="font-size:16px; font-weight:800; color:var(--primary-navy); margin:0 0 16px 0; border-bottom:1px solid #f1f5f9; padding-bottom:10px;">
            📋 Tóm tắt đơn hàng
          </h3>

          <div style="display:flex; justify-content:space-between; margin-bottom:10px; font-size:13.5px; color:var(--text-muted);">
            <span>Tạm tính tiền sách:</span>
            <strong style="color:var(--text-main);">${money(totals.subtotal)}</strong>
          </div>

          ${totals.discount > 0 ? `
            <div style="display:flex; justify-content:space-between; margin-bottom:10px; font-size:13.5px; color:#16a34a;">
              <span>Giảm giá voucher (${escapeHtml(state.coupon)}):</span>
              <strong>−${money(totals.discount)}</strong>
            </div>
          ` : ""}

          <div style="display:flex; justify-content:space-between; margin-bottom:14px; font-size:13.5px; color:var(--text-muted);">
            <span>Phí vận chuyển:</span>
            <strong style="color:${totals.shipping === 0 ? "#16a34a" : "var(--text-main)"};">
              ${totals.shipping === 0 ? "Miễn phí (Freeship)" : money(totals.shipping)}
            </strong>
          </div>

          <div style="display:flex; justify-content:space-between; align-items:baseline; border-top:2px solid #f1f5f9; padding-top:14px; margin-bottom:18px;">
            <div>
              <span style="font-size:15px; font-weight:800; color:var(--primary-navy); display:block;">Tổng thanh toán:</span>
              <small style="color:var(--text-muted); font-size:11.5px;">(Đã bao gồm VAT nếu có)</small>
            </div>
            <strong style="font-size:22px; color:var(--accent-orange); font-weight:900;">${money(totals.total)}</strong>
          </div>

          <!-- Form đặt hàng trực tiếp -->
          <form id="dedicated-cart-checkout-form" onsubmit="handleCartCheckoutSubmit(event)">
            <h4 style="font-size:14px; font-weight:700; color:var(--primary-navy); margin:0 0 12px 0;">
              📍 Thông tin giao hàng
            </h4>

            <div class="form-group" style="margin-bottom:10px;">
              <label for="cart-chk-name" style="font-size:12px; font-weight:600; display:block; margin-bottom:4px;">Họ tên người nhận (*)</label>
              <input id="cart-chk-name" name="name" required placeholder="Nguyễn Văn A" value="${escapeHtml(state.profile?.name || '')}" style="width:100%; padding:9px 12px; border:1px solid #cbd5e1; border-radius:6px; font-size:13px;">
            </div>

            <div class="form-group" style="margin-bottom:10px;">
              <label for="cart-chk-phone" style="font-size:12px; font-weight:600; display:block; margin-bottom:4px;">Số điện thoại (*)</label>
              <input id="cart-chk-phone" name="phone" type="tel" required placeholder="09xx xxx xxx" value="${escapeHtml(state.profile?.phone || '')}" style="width:100%; padding:9px 12px; border:1px solid #cbd5e1; border-radius:6px; font-size:13px;">
            </div>

            <div class="form-group" style="margin-bottom:10px;">
              <label for="cart-chk-address" style="font-size:12px; font-weight:600; display:block; margin-bottom:4px;">Địa chỉ giao sách (*)</label>
              <textarea id="cart-chk-address" name="address" required rows="2" placeholder="Số nhà, tên đường, phường/xã, quận/huyện, tỉnh/thành" style="width:100%; padding:9px 12px; border:1px solid #cbd5e1; border-radius:6px; font-size:13px;">${escapeHtml(state.profile?.address || '')}</textarea>
            </div>

            <div class="form-group" style="margin-bottom:14px;">
              <label for="cart-chk-note" style="font-size:12px; font-weight:600; display:block; margin-bottom:4px;">Ghi chú đơn hàng (tùy chọn)</label>
              <input id="cart-chk-note" name="note" placeholder="Ví dụ: Giao giờ hành chính, bọc bìa cẩn thận..." style="width:100%; padding:9px 12px; border:1px solid #cbd5e1; border-radius:6px; font-size:13px;">
            </div>

            <label style="font-size:12px; font-weight:700; color:var(--primary-navy); display:block; margin-bottom:8px;">Phương thức thanh toán:</label>
            <div style="display:flex; flex-direction:column; gap:8px; margin-bottom:14px;">
              <label style="display:flex; align-items:center; gap:8px; padding:10px; border:1px solid var(--border-color); border-radius:6px; cursor:pointer; font-size:12.5px;">
                <input type="radio" name="payment" value="cod" checked onchange="document.getElementById('cart-qr-preview').style.display='none';">
                <span><strong>Thanh toán tiền mặt khi nhận hàng (COD)</strong></span>
              </label>
              <label style="display:flex; align-items:center; gap:8px; padding:10px; border:1px solid var(--border-color); border-radius:6px; cursor:pointer; font-size:12.5px;">
                <input type="radio" name="payment" value="bank_transfer" onchange="document.getElementById('cart-qr-preview').style.display='block';">
                <span><strong>Chuyển khoản QR ngân hàng (Mô phỏng VietQR)</strong></span>
              </label>
              <label style="display:flex; align-items:center; gap:8px; padding:10px; border:1px solid var(--border-color); border-radius:6px; cursor:pointer; font-size:12.5px;">
                <input type="radio" name="payment" value="momo" onchange="document.getElementById('cart-qr-preview').style.display='block';">
                <span><strong>Ví MoMo (Mô phỏng)</strong></span>
              </label>
            </div>

            <div id="cart-qr-preview" style="display:none; margin-bottom:14px; padding:12px; background:#eff6ff; border:1px solid #bfdbfe; border-radius:6px; text-align:center;">
              <span style="font-size:11.5px; font-weight:700; color:#1e40af; display:block; margin-bottom:6px;">📱 MÃ QR THANH TOÁN TỰ ĐỘNG</span>
              <div style="width:110px; height:110px; margin:auto; background:#fff; border:2px solid #3b82f6; border-radius:6px; display:grid; place-items:center; font-size:32px;">
                🏁
              </div>
              <small style="font-size:11px; color:#1e40af; display:block; margin-top:6px;">Hệ thống mô phỏng: Đơn hàng sẽ tự động xác nhận sau khi bấm Đặt Hàng.</small>
            </div>

            <p id="cart-checkout-error" style="color:#dc2626; font-size:13px; font-weight:600; display:none; margin-bottom:12px;"></p>

            <button type="submit" id="btn-submit-cart-order" class="button button-orange" style="width:100%; min-height:48px; font-size:15px; font-weight:800; display:flex; justify-content:center; align-items:center; gap:8px;">
              <span>Xác nhận đặt hàng · ${money(totals.total)}</span> <span>→</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  `;
}

async function applyDedicatedCartCoupon() {
  const input = document.getElementById("dedicated-coupon-input");
  const hint = document.getElementById("dedicated-coupon-hint");
  if (!input) return;
  const code = input.value.trim().toUpperCase();
  if (!code) {
    state.coupon = "";
    state.couponDiscount = 0;
    renderDedicatedCartPage();
    return;
  }
  try {
    const result = await apiRequest("/api/cart/coupon", { method: "POST", body: { code } });
    state.coupon = result.code;
    state.couponDiscount = Number(result.discount);
    showToast(`✓ Đã áp dụng mã ${result.code}!`);
    renderDedicatedCartPage();
  } catch (error) {
    state.coupon = "";
    state.couponDiscount = 0;
    if (hint) {
      hint.innerHTML = `<span style="color:#dc2626; font-weight:600;">✕ ${escapeHtml(error.message)}</span>`;
    }
    showToast(error.message, true);
  }
}

async function handleCartCheckoutSubmit(event) {
  event.preventDefault();
  const form = event.target;
  const data = new FormData(form);
  const name = String(data.get("name") || "").trim();
  const phone = String(data.get("phone") || "").trim();
  const address = String(data.get("address") || "").trim();
  const note = String(data.get("note") || "").trim();
  const payment = String(data.get("payment") || "cod");
  const errElem = document.getElementById("cart-checkout-error");
  const btn = document.getElementById("btn-submit-cart-order");

  if (!name || !phone || !address) {
    if (errElem) {
      errElem.textContent = "Vui lòng nhập đầy đủ họ tên, số điện thoại và địa chỉ giao sách.";
      errElem.style.display = "block";
    }
    return;
  }

  if (errElem) errElem.style.display = "none";
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = `<span>Đang xử lý đơn hàng...</span>`;
  }

  try {
    const result = await apiRequest("/api/orders", {
      method: "POST",
      body: {
        name,
        phone,
        address,
        note,
        payment,
        coupon: state.coupon
      }
    });

    state.coupon = "";
    state.couponDiscount = 0;
    await refreshBootstrap();

    const order = result.order;
    const container = document.getElementById("cart-page-container");
    if (container) {
      container.innerHTML = `
        <div style="background:#fff; border:1px solid var(--border-color); border-radius:12px; padding:50px 24px; text-align:center; max-width:640px; margin:0 auto; box-shadow:var(--shadow-sm);">
          <div style="width:72px; height:72px; border-radius:50%; background:#dcfce7; color:#15803d; font-size:36px; display:grid; place-items:center; margin:0 auto 20px;">
            ✓
          </div>
          <p class="eyebrow" style="color:#16a34a; font-weight:700;">ĐẶT HÀNG THÀNH CÔNG</p>
          <h2 style="font-size:24px; color:var(--primary-navy); margin:0 0 10px 0; font-weight:800;">Cảm ơn bạn đã mua sách tại BOOKSTORE!</h2>
          <p style="color:var(--text-muted); font-size:14px; margin:0 0 20px 0; line-height:1.5;">
            Đơn hàng của bạn đã được ghi nhận vào hệ thống. Nhà sách sẽ liên hệ và bàn giao đơn vị vận chuyển sớm nhất.
          </p>
          <div style="background:#f8fafc; border:1px solid var(--border-color); border-radius:8px; padding:14px 20px; display:inline-block; margin-bottom:24px;">
            <span style="font-size:13px; color:var(--text-muted);">Mã đơn hàng:</span>
            <strong style="font-size:20px; color:var(--primary-navy); margin-left:8px;">#${escapeHtml(order.id)}</strong>
          </div>
          <div style="display:flex; justify-content:center; gap:12px; flex-wrap:wrap;">
            <button class="button button-orange" data-action="view-orders" style="padding:10px 22px; font-size:14px;">
              Xem lịch sử đơn hàng <span>→</span>
            </button>
            <a href="/" class="button button-quiet" style="padding:10px 22px; font-size:14px; text-decoration:none;">
              Tiếp tục mua sắm
            </a>
          </div>
        </div>
      `;
    }
    showToast(`✓ Đặt hàng #${order.id} thành công!`);
  } catch (error) {
    if (errElem) {
      errElem.textContent = error.message;
      errElem.style.display = "block";
    } else {
      showToast(error.message, true);
    }
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = `<span>Xác nhận đặt hàng</span> <span>→</span>`;
    }
  }
}

async function initCartPage() {
  // Modal backdrop click
  document.getElementById("modal-layer")?.addEventListener("click", event => {
    if (event.target.id === "modal-layer") closeModal();
  });

  // Modal card close & auth switch
  document.getElementById("modal-card")?.addEventListener("click", event => {
    if (event.target.closest('[data-action="close-modal"]')) closeModal();
    if (event.target.closest('[data-action="auth-switch"]')) {
      const mode = event.target.closest('[data-action="auth-switch"]').dataset.mode;
      renderAuth(mode);
    }
  });

  // Action clicks across the cart page
  document.addEventListener("click", async event => {
    const btn = event.target.closest("[data-action]");
    if (!btn) return;
    const action = btn.dataset.action;

    switch (action) {
      case "login": renderAuth("login"); break;
      case "register": renderAuth("register"); break;
      case "account": state.profile ? renderAccount() : renderAuth("login"); break;
      case "view-orders": renderOrders(); break;
      case "cancel-order": cancelOrder(btn.dataset.id); break;
      case "preview-book": openBookPreview(btn.dataset.id); break;
      case "copy-isbn": {
        const code = btn.dataset.code || "";
        if (navigator.clipboard?.writeText) {
          navigator.clipboard.writeText(code).then(() => showToast(`✓ Đã sao chép mã sách: ${code}`)).catch(() => showToast(`Mã sách: ${code}`));
        } else {
          showToast(`Mã sách: ${code}`);
        }
        break;
      }
      case "cart-quantity":
        await updateQuantity(btn.dataset.id, Number(btn.dataset.delta));
        renderDedicatedCartPage();
        break;
      case "remove-cart":
        await updateQuantity(btn.dataset.id, -999);
        renderDedicatedCartPage();
        break;
      case "apply-cart-coupon":
        await applyDedicatedCartCoupon();
        break;
      case "quick-coupon": {
        const inp = document.getElementById("dedicated-coupon-input");
        if (inp) {
          inp.value = btn.dataset.code;
          await applyDedicatedCartCoupon();
        }
        break;
      }
      case "logout":
        apiRequest("/api/auth/logout", { method: "POST" }).then(async () => {
          state.profile = null;
          state.orders = [];
          state.favorites = [];
          csrfToken = "";
          await refreshBootstrap();
          closeModal();
          showToast("Bạn đã đăng xuất.");
          renderDedicatedCartPage();
        }).catch(err => showToast(err.message, true));
        break;
    }
  });

  // Form submits inside modal (auth form, etc.)
  document.getElementById("modal-content")?.addEventListener("submit", async event => {
    event.preventDefault();
    const form = event.target;
    if (form.id === "auth-form") {
      const data = new FormData(form);
      const mode = form.dataset.mode;
      const endpoint = mode === "register" ? "/api/auth/register" : "/api/auth/login";
      const body = {
        email: String(data.get("email")).trim(),
        password: String(data.get("password")),
        ...(mode === "register" ? {
          name: String(data.get("name")).trim(),
          phone: String(data.get("phone") || "").trim()
        } : {})
      };
      const errorElement = document.getElementById("auth-error");
      const submitBtn = form.querySelector('button[type="submit"]');
      if (errorElement) {
        errorElement.textContent = "";
        errorElement.style.display = "none";
      }
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = `<span>Đang xử lý...</span>`;
      }
      try {
        const result = await apiRequest(endpoint, { method: "POST", body });
        csrfToken = result.csrfToken;
        state.profile = result.user;
        await refreshBootstrap();
        closeModal();
        showToast(mode === "register" ? "Đăng ký tài khoản thành công!" : `Chào mừng trở lại, ${result.user.name}!`);
        renderDedicatedCartPage();
      } catch (error) {
        if (errorElement) {
          errorElement.textContent = error.message;
          errorElement.style.display = "block";
        } else {
          showToast(error.message, true);
        }
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = `${mode === "register" ? "Tạo tài khoản ngay" : "Đăng nhập"} <span>→</span>`;
        }
      }
    }
  });

  try {
    await refreshBootstrap();
    if (state.books.length === 0) {
      await loadCatalog();
    }
    ensureSocket();
    renderDedicatedCartPage();
  } catch (err) {
    console.error("Cart init error:", err);
    const container = document.getElementById("cart-page-container");
    if (container) {
      container.innerHTML = `<div style="padding:40px; text-align:center; color:#dc2626;">Lỗi tải dữ liệu giỏ hàng: ${escapeHtml(err.message)}</div>`;
    }
  }
}

if (document.body.dataset.page === "admin") initAdmin();
else if (document.body.dataset.page === "cart") initCartPage();
else initStore();
