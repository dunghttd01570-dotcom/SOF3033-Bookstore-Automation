"use strict";

require("dotenv").config();

const fs = require("node:fs");
const path = require("node:path");
const knexFactory = require("knex");

const client = (process.env.DB_CLIENT || "better-sqlite3").toLowerCase();
const databaseFile = path.resolve(process.env.DB_FILE || path.join(__dirname, "data", "bookstore.sqlite3"));

if (client === "better-sqlite3") {
  fs.mkdirSync(path.dirname(databaseFile), { recursive: true });
}

if (!["better-sqlite3", "mysql2"].includes(client)) {
  throw new Error("DB_CLIENT must be either better-sqlite3 or mysql2.");
}

if (client === "mysql2" && !process.env.DB_NAME) {
  throw new Error("DB_NAME is required when DB_CLIENT=mysql2.");
}

const db = knexFactory({
  client,
  connection: client === "better-sqlite3"
    ? { filename: databaseFile, timeout: 5000 }
    : {
        host: process.env.DB_HOST || "127.0.0.1",
        port: Number(process.env.DB_PORT) || 3306,
        user: process.env.DB_USER || "bookstore",
        password: process.env.DB_PASSWORD || "",
        database: process.env.DB_NAME,
        charset: "utf8mb4",
        timezone: "Z",
        decimalNumbers: true
      },
  useNullAsDefault: client === "better-sqlite3",
  pool: client === "better-sqlite3"
    ? {
        min: 1,
        max: 1,
        afterCreate(connection, done) {
          connection.pragma("foreign_keys = ON");
          connection.pragma("busy_timeout = 5000");
          done(null, connection);
        }
      }
    : { min: 0, max: 10 }
});

const seedBooks = [
  {
    id: "cay-cam-ngot",
    title: "Cây Cam Ngọt Của Tôi",
    author: "José Mauro de Vasconcelos",
    category: "Văn học",
    price: 86000,
    oldPrice: 108000,
    rating: 4.9,
    reviewCount: 312,
    stock: 25,
    isbn: "978-604-1-22589-7",
    publisher: "Nhã Nam",
    year: 2024,
    color: "orange",
    badge: "BÁN CHẠY",
    bestseller: true,
    isNew: false,
    coverImageUrl: "https://covers.openlibrary.org/b/id/10413035-L.jpg",
    description: "Câu chuyện đầy xúc động về cậu bé Zezé nghịch ngợm, thông minh và giàu trí tưởng tượng. Một tác phẩm kinh điển về tuổi thơ, tình yêu thương và những mất mát đầu đời làm lay động hàng triệu trái tim độc giả trên khắp thế giới."
  },
  {
    id: "nha-gia-kim",
    title: "Nhà Giả Kim",
    author: "Paulo Coelho",
    category: "Tiểu thuyết",
    price: 71000,
    oldPrice: 89000,
    rating: 4.8,
    reviewCount: 285,
    stock: 35,
    isbn: "978-604-1-20487-8",
    publisher: "Nhã Nam",
    year: 2023,
    color: "gold",
    badge: "−20%",
    bestseller: true,
    isNew: false,
    coverImageUrl: "https://covers.openlibrary.org/b/id/7414780-L.jpg",
    description: "Hành trình của chàng chăn cừu Santiago đi tìm kho báu ở Kim Tự Tháp Ai Cập và khám phá ra rằng: Khi bạn thực sự khao khát một điều gì, cả vũ trụ sẽ hợp lực giúp bạn đạt được điều đó."
  },
  {
    id: "dac-nhan-tam",
    title: "Đắc Nhân Tâm",
    author: "Dale Carnegie",
    category: "Kỹ năng sống",
    price: 76000,
    oldPrice: 95000,
    rating: 4.9,
    reviewCount: 420,
    stock: 50,
    isbn: "978-604-58-7123-2",
    publisher: "First News",
    year: 2024,
    color: "blue",
    badge: "BÁN CHẠY",
    bestseller: true,
    isNew: false,
    coverImageUrl: "https://covers.openlibrary.org/b/id/13314878-L.jpg",
    description: "Cuốn sách nghệ thuật thu phục lòng người bán chạy nhất mọi thời đại. Đắc Nhân Tâm đưa ra những chỉ dẫn thực tế và sâu sắc về cách ứng xử, giao tiếp và xây dựng mối quan hệ chân thành, bền vững."
  },
  {
    id: "atomic-habits",
    title: "Atomic Habits - Thay Đổi Tí Hon Hiệu Quả Bất Ngờ",
    author: "James Clear",
    category: "Kỹ năng sống",
    price: 139000,
    oldPrice: 189000,
    rating: 4.9,
    reviewCount: 198,
    stock: 40,
    isbn: "978-604-1-18239-8",
    publisher: "NXB Thế Giới",
    year: 2024,
    color: "ochre",
    badge: "−26%",
    bestseller: true,
    isNew: true,
    coverImageUrl: "https://covers.openlibrary.org/b/id/12539702-L.jpg",
    description: "Một hệ thống đã được chứng minh giúp bạn cải thiện bản thân mỗi ngày 1%. Bằng cách tập trung vào thói quen nguyên tử nhỏ bé, bạn sẽ đạt được kết quả phi thường trong công việc và cuộc sống."
  },
  {
    id: "rung-na-uy",
    title: "Rừng Na Uy",
    author: "Haruki Murakami",
    category: "Văn học",
    price: 118000,
    oldPrice: 140000,
    rating: 4.8,
    reviewCount: 195,
    stock: 20,
    isbn: "978-604-1-19384-4",
    publisher: "Nhã Nam",
    year: 2023,
    color: "green",
    badge: "MỚI",
    bestseller: true,
    isNew: true,
    coverImageUrl: "https://covers.openlibrary.org/b/id/2237620-L.jpg",
    description: "Một khúc ca dịu buồn về tuổi trẻ, tình yêu và ký ức, qua ngòi bút hoài niệm và sâu lắng của Haruki Murakami. Tác phẩm đã trở thành biểu tượng văn học của giới trẻ nhiều thế hệ."
  },
  {
    id: "tu-duy-nhanh-va-cham",
    title: "Tư Duy Nhanh Và Chậm",
    author: "Daniel Kahneman",
    category: "Tâm lý học",
    price: 168000,
    oldPrice: 210000,
    rating: 4.8,
    reviewCount: 167,
    stock: 18,
    isbn: "978-604-1-15502-2",
    publisher: "NXB Thế Giới",
    year: 2023,
    color: "stone",
    badge: "−20%",
    bestseller: false,
    isNew: false,
    coverImageUrl: "https://covers.openlibrary.org/b/id/13290711-L.jpg",
    description: "Tác phẩm kinh điển của nhà kinh tế học đoạt giải Nobel Daniel Kahneman, giải mã hai hệ thống định hình cách ta suy nghĩ: Hệ thống 1 nhanh chóng, trực giác và Hệ thống 2 chậm rãi, logic."
  },
  {
    id: "khoi-nghiep-tinh-gon",
    title: "Khởi Nghiệp Tinh Gọn (The Lean Startup)",
    author: "Eric Ries",
    category: "Kinh tế",
    price: 125000,
    oldPrice: 160000,
    rating: 4.7,
    reviewCount: 142,
    stock: 22,
    isbn: "978-604-1-12901-4",
    publisher: "NXB Trẻ",
    year: 2024,
    color: "blue",
    badge: "−22%",
    bestseller: false,
    isNew: true,
    coverImageUrl: "https://covers.openlibrary.org/b/id/7104760-L.jpg",
    description: "Mô hình khởi nghiệp hiện đại giúp các doanh nghiệp và nhà sáng lập kiểm tra ý tưởng nhanh chóng, giảm thiểu lãng phí và thích ứng linh hoạt với thị trường."
  },
  {
    id: "tam-ly-hoc-ve-tien",
    title: "Tâm Lý Học Về Tiền",
    author: "Morgan Housel",
    category: "Kinh tế",
    price: 115000,
    oldPrice: 145000,
    rating: 4.9,
    reviewCount: 230,
    stock: 30,
    isbn: "978-604-1-19821-4",
    publisher: "NXB Trẻ",
    year: 2024,
    color: "teal",
    badge: "BÁN CHẠY",
    bestseller: true,
    isNew: true,
    coverImageUrl: "https://covers.openlibrary.org/b/id/10389354-L.jpg",
    description: "Tiền bạc không chỉ là toán học mà là hành vi tâm lý. Cuốn sách chia sẻ 19 câu chuyện ngắn khám phá cách con người suy nghĩ về tiền và cách ra quyết định tài chính khôn ngoan hơn."
  },
  {
    id: "clean-code",
    title: "Clean Code - Mã Sạch",
    author: "Robert C. Martin",
    category: "Công nghệ thông tin",
    price: 245000,
    oldPrice: 290000,
    rating: 4.9,
    reviewCount: 180,
    stock: 0,
    isbn: "978-0-13-235088-4",
    publisher: "NXB Khoa Học Kỹ Thuật",
    year: 2023,
    color: "burgundy",
    badge: "HẾT HÀNG",
    bestseller: false,
    isNew: false,
    coverImageUrl: "https://covers.openlibrary.org/b/id/8065615-L.jpg",
    description: "Cuốn cẩm nang kinh điển của mọi lập trình viên chuyên nghiệp. Hướng dẫn chi tiết cách viết code rõ ràng, dễ đọc, dễ bảo trì và tránh những sai lầm thiết kế phổ biến."
  },
  {
    id: "lap-trinh-web-hien-dai",
    title: "Lập Trình Web Hiện Đại Với JavaScript & Node.js",
    author: "John Duckett",
    category: "Công nghệ thông tin",
    price: 198000,
    oldPrice: 240000,
    rating: 4.8,
    reviewCount: 115,
    stock: 15,
    isbn: "978-604-58-8821-6",
    publisher: "NXB Thông Tin & Truyền Thông",
    year: 2024,
    color: "blue",
    badge: "MỚI",
    bestseller: false,
    isNew: true,
    coverImageUrl: "https://covers.openlibrary.org/b/id/7419725-L.jpg",
    description: "Tài liệu học lập trình Web toàn diện từ căn bản đến nâng cao: HTML5, CSS3, JavaScript ES6+, RESTful API, Express và cách kết nối cơ sở dữ liệu."
  },
  {
    id: "totto-chan",
    title: "Totto-chan Bên Cửa Sổ",
    author: "Kuroyanagi Tetsuko",
    category: "Thiếu nhi",
    price: 78000,
    oldPrice: 98000,
    rating: 4.9,
    reviewCount: 310,
    stock: 45,
    isbn: "978-604-1-10890-0",
    publisher: "Nhã Nam",
    year: 2023,
    color: "rose",
    badge: "YÊU THÍCH",
    bestseller: true,
    isNew: false,
    coverImageUrl: "https://covers.openlibrary.org/b/id/8021693-L.jpg",
    description: "Tuổi thơ hồn nhiên của cô bé Totto-chan tại ngôi trường Tomoe với những toa tàu điện làm lớp học. Tác phẩm nhắc nhở người lớn rằng mỗi đứa trẻ đều là một tài năng cần được tôn trọng."
  },
  {
    id: "hoang-tu-be",
    title: "Hoàng Tử Bé",
    author: "Antoine de Saint-Exupéry",
    category: "Thiếu nhi",
    price: 59000,
    oldPrice: 75000,
    rating: 4.9,
    reviewCount: 260,
    stock: 38,
    isbn: "978-604-1-11234-9",
    publisher: "NXB Kim Đồng",
    year: 2023,
    color: "gold",
    badge: "−21%",
    bestseller: true,
    isNew: false,
    coverImageUrl: "https://covers.openlibrary.org/b/id/10708272-L.jpg",
    description: "Một kiệt tác văn học thế giới dành cho thiếu nhi và cả những người lớn từng là trẻ con. Câu chuyện về hoàng tử bé rời tiểu hành tinh B612 để đi tìm ý nghĩa của tình bạn và tình yêu."
  },
  {
    id: "di-tim-le-song",
    title: "Đi Tìm Lẽ Sống (Man's Search for Meaning)",
    author: "Viktor E. Frankl",
    category: "Tâm lý học",
    price: 88000,
    oldPrice: 110000,
    rating: 4.9,
    reviewCount: 175,
    stock: 28,
    isbn: "978-604-1-09528-0",
    publisher: "Nhã Nam",
    year: 2022,
    color: "stone",
    badge: "−20%",
    bestseller: false,
    isNew: false,
    coverImageUrl: "https://covers.openlibrary.org/b/id/8516506-L.jpg",
    description: "Từ trải nghiệm phi thường trong trại tập trung Auschwitz, bác sĩ tâm thần Viktor Frankl viết về ý nghĩa cuộc sống và sức mạnh bất khuất của ý chí con người khi đối diện với đau thương."
  },
  {
    id: "mat-biec",
    title: "Mắt Biếc",
    author: "Nguyễn Nhật Ánh",
    category: "Văn học",
    price: 82000,
    oldPrice: 105000,
    rating: 4.9,
    reviewCount: 340,
    stock: 42,
    isbn: "978-604-1-14321-8",
    publisher: "NXB Trẻ",
    year: 2023,
    color: "teal",
    badge: "BÁN CHẠY",
    bestseller: true,
    isNew: false,
    coverImageUrl: "https://covers.openlibrary.org/b/id/13258074-L.jpg",
    description: "Mối tình đơn phương da diết của chàng trai Ngạn dành cho cô bạn Hà Lan có đôi mắt biếc. Một tác phẩm lãng mạn gắn liền với tuổi học trò xứ Đo Đo bình dị và nên thơ."
  },
  {
    id: "buoc-cham-lai",
    title: "Bước Chậm Lại Giữa Thế Gian Vội Vã",
    author: "Hae Min",
    category: "Kỹ năng sống",
    price: 92000,
    oldPrice: 115000,
    rating: 4.7,
    reviewCount: 155,
    stock: 33,
    isbn: "978-604-1-13357-8",
    publisher: "Nhã Nam",
    year: 2024,
    color: "sage",
    badge: "MỚI",
    bestseller: false,
    isNew: true,
    coverImageUrl: "https://covers.openlibrary.org/b/id/12217703-L.jpg",
    description: "Những lời nhắn nhủ dịu dàng về cách tĩnh tâm, học cách nghỉ ngơi, yêu thương bản thân và nhìn thế giới bằng con mắt bao dung giữa guồng quay vội vã của cuộc sống hiện đại."
  },
  {
    id: "tuoi-tre-dang-gia-bao-nhieu",
    title: "Tuổi Trẻ Đáng Giá Bao Nhiêu?",
    author: "Rosie Nguyễn",
    category: "Kỹ năng sống",
    price: 79000,
    oldPrice: 99000,
    rating: 4.8,
    reviewCount: 220,
    stock: 40,
    isbn: "978-604-1-16789-7",
    publisher: "Nhã Nam",
    year: 2023,
    color: "orange",
    badge: "−20%",
    bestseller: true,
    isNew: false,
    coverImageUrl: "https://covers.openlibrary.org/b/id/12132013-L.jpg",
    description: "Cuốn sách thức tỉnh người trẻ sống hết mình: Học để khai phóng, Đọc để mở rộng tầm nhìn, Đi để trải nghiệm và Làm việc để tìm ra đam mê đích thực của cuộc đời."
  },
  {
    id: "english-grammar-in-use",
    title: "English Grammar In Use",
    author: "Raymond Murphy",
    category: "Ngoại ngữ",
    price: 185000,
    oldPrice: 230000,
    rating: 4.9,
    reviewCount: 188,
    stock: 19,
    isbn: "978-1-10-845765-1",
    publisher: "Cambridge University Press",
    year: 2024,
    color: "blue",
    badge: "ĐỀ CỬ",
    bestseller: false,
    isNew: true,
    coverImageUrl: "https://covers.openlibrary.org/b/id/8454904-L.jpg",
    description: "Bộ giáo trình ngữ pháp tiếng Anh trung cấp số 1 thế giới của Cambridge. Trình bày khoa học với 1 trang lý thuyết dễ hiểu và 1 trang bài tập ứng dụng thực tế."
  },
  {
    id: "day-con-lam-giau-tap-1",
    title: "Dạy Con Làm Giàu (Tập 1) - Để Không Có Tiền Vẫn Tạo Ra Tiền",
    author: "Robert T. Kiyosaki",
    category: "Kinh tế",
    price: 85000,
    oldPrice: 110000,
    rating: 4.8,
    reviewCount: 275,
    stock: 36,
    isbn: "978-604-1-14456-7",
    publisher: "NXB Trẻ",
    year: 2023,
    color: "gold",
    badge: "−23%",
    bestseller: true,
    isNew: false,
    coverImageUrl: "https://covers.openlibrary.org/b/id/8315603-L.jpg",
    description: "Cuốn sách mở ra tư duy tài chính khác biệt giữa Người cha giàu và Người cha nghèo. Hiểu rõ tài sản và tiêu sản, làm cho đồng tiền phải làm việc chăm chỉ vì bạn."
  }
];

async function createTables() {
  if (!(await db.schema.hasTable("users"))) {
    await db.schema.createTable("users", table => {
      table.increments("id").primary();
      table.string("name", 100).notNullable();
      table.string("email", 190).notNullable().unique();
      table.string("password_hash", 255).notNullable();
      table.string("phone", 25).nullable();
      table.string("role", 20).notNullable().defaultTo("customer");
      table.timestamp("created_at").notNullable().defaultTo(db.fn.now());
      table.timestamp("updated_at").notNullable().defaultTo(db.fn.now());
    });
  }
  if (!(await db.schema.hasTable("categories"))) {
    await db.schema.createTable("categories", table => {
      table.increments("id").primary();
      table.string("name", 100).notNullable();
      table.string("slug", 120).notNullable().unique();
      table.text("description").nullable();
      table.boolean("is_active").notNullable().defaultTo(true);
    });
  }
  if (!(await db.schema.hasTable("authors"))) {
    await db.schema.createTable("authors", table => {
      table.increments("id").primary();
      table.string("name", 150).notNullable().unique();
      table.text("biography").nullable();
    });
  }
  if (!(await db.schema.hasTable("publishers"))) {
    await db.schema.createTable("publishers", table => {
      table.increments("id").primary();
      table.string("name", 150).notNullable().unique();
      table.text("address").nullable();
      table.string("website", 255).nullable();
    });
  }
  if (!(await db.schema.hasTable("books"))) {
    await db.schema.createTable("books", table => {
      table.string("id", 100).primary();
      table.integer("category_id").unsigned().nullable().references("id").inTable("categories").onDelete("SET NULL");
      table.integer("author_id").unsigned().nullable().references("id").inTable("authors").onDelete("SET NULL");
      table.integer("publisher_id").unsigned().nullable().references("id").inTable("publishers").onDelete("SET NULL");
      table.string("title", 255).notNullable();
      table.string("isbn", 30).nullable().unique();
      table.text("description").nullable();
      table.decimal("price", 10, 2).notNullable();
      table.decimal("old_price", 10, 2).nullable();
      table.integer("stock_quantity").unsigned().notNullable().defaultTo(0);
      table.string("status", 20).notNullable().defaultTo("active");
      table.string("cover_color", 30).notNullable().defaultTo("blue");
      table.string("cover_image_url", 2048).nullable();
      table.string("badge", 40).nullable();
      table.boolean("bestseller").notNullable().defaultTo(false);
      table.boolean("is_new").notNullable().defaultTo(false);
      table.decimal("rating", 2, 1).notNullable().defaultTo(5.0);
      table.integer("review_count").unsigned().notNullable().defaultTo(0);
      table.integer("published_year").unsigned().nullable();
      table.timestamp("created_at").notNullable().defaultTo(db.fn.now());
      table.timestamp("updated_at").notNullable().defaultTo(db.fn.now());
      table.index(["category_id", "status"]);
      table.index("title");
    });
  }
  if (!(await db.schema.hasColumn("books", "cover_image_url"))) {
    await db.schema.alterTable("books", table => table.string("cover_image_url", 2048).nullable());
  }
  if (!(await db.schema.hasTable("vouchers"))) {
    await db.schema.createTable("vouchers", table => {
      table.string("code", 50).primary();
      table.string("discount_type", 20).notNullable();
      table.decimal("discount_value", 10, 2).notNullable();
      table.decimal("max_discount", 10, 2).nullable();
      table.decimal("min_order_value", 10, 2).notNullable().defaultTo(0);
      table.integer("usage_limit").unsigned().nullable();
      table.integer("used_count").unsigned().notNullable().defaultTo(0);
      table.timestamp("expires_at").nullable();
      table.boolean("is_active").notNullable().defaultTo(true);
    });
  }
  if (!(await db.schema.hasTable("orders"))) {
    await db.schema.createTable("orders", table => {
      table.string("id", 40).primary();
      table.integer("user_id").unsigned().nullable().references("id").inTable("users").onDelete("SET NULL");
      table.string("session_id", 255).nullable();
      table.string("voucher_code", 50).nullable().references("code").inTable("vouchers").onDelete("SET NULL");
      table.decimal("subtotal", 10, 2).notNullable();
      table.decimal("discount_amount", 10, 2).notNullable().defaultTo(0);
      table.decimal("shipping_amount", 10, 2).notNullable().defaultTo(0);
      table.decimal("total_amount", 10, 2).notNullable();
      table.string("status", 20).notNullable().defaultTo("pending");
      table.string("payment_method", 30).notNullable().defaultTo("cod");
      table.string("payment_status", 30).notNullable().defaultTo("unpaid");
      table.string("customer_name", 100).notNullable();
      table.string("customer_phone", 25).notNullable();
      table.text("shipping_address").notNullable();
      table.text("note").nullable();
      table.timestamp("created_at").notNullable().defaultTo(db.fn.now());
      table.timestamp("updated_at").notNullable().defaultTo(db.fn.now());
      table.index(["user_id", "created_at"]);
      table.index(["session_id", "created_at"]);
    });
  }
  if (!(await db.schema.hasTable("order_items"))) {
    await db.schema.createTable("order_items", table => {
      table.increments("id").primary();
      table.string("order_id", 40).notNullable().references("id").inTable("orders").onDelete("CASCADE");
      table.string("book_id", 100).notNullable().references("id").inTable("books");
      table.string("book_title", 255).notNullable();
      table.string("author_name", 150).notNullable();
      table.string("cover_color", 30).notNullable();
      table.integer("quantity").unsigned().notNullable();
      table.decimal("price", 10, 2).notNullable();
      table.index(["order_id", "book_id"]);
    });
  }
  if (!(await db.schema.hasTable("cart_items"))) {
    await db.schema.createTable("cart_items", table => {
      table.string("owner_key", 255).notNullable();
      table.string("book_id", 100).notNullable().references("id").inTable("books").onDelete("CASCADE");
      table.integer("quantity").unsigned().notNullable();
      table.primary(["owner_key", "book_id"]);
    });
  }
  if (!(await db.schema.hasTable("favorites"))) {
    await db.schema.createTable("favorites", table => {
      table.string("owner_key", 255).notNullable();
      table.string("book_id", 100).notNullable().references("id").inTable("books").onDelete("CASCADE");
      table.timestamp("created_at").notNullable().defaultTo(db.fn.now());
      table.primary(["owner_key", "book_id"]);
    });
  }
  if (!(await db.schema.hasTable("addresses"))) {
    await db.schema.createTable("addresses", table => {
      table.increments("id").primary();
      table.integer("user_id").unsigned().notNullable().references("id").inTable("users").onDelete("CASCADE");
      table.string("recipient_name", 100).notNullable();
      table.string("phone", 25).notNullable();
      table.text("address").notNullable();
      table.boolean("is_default").notNullable().defaultTo(false);
      table.timestamp("created_at").notNullable().defaultTo(db.fn.now());
    });
  }
  if (!(await db.schema.hasTable("reviews"))) {
    await db.schema.createTable("reviews", table => {
      table.increments("id").primary();
      table.integer("order_item_id").unsigned().notNullable().unique().references("id").inTable("order_items").onDelete("CASCADE");
      table.string("order_id", 40).notNullable().references("id").inTable("orders").onDelete("CASCADE");
      table.string("book_id", 100).notNullable().references("id").inTable("books");
      table.integer("user_id").unsigned().nullable().references("id").inTable("users").onDelete("SET NULL");
      table.string("session_id", 255).nullable();
      table.integer("rating").unsigned().notNullable();
      table.text("comment").notNullable();
      table.timestamp("created_at").notNullable().defaultTo(db.fn.now());
    });
  }
  if (!(await db.schema.hasTable("reports"))) {
    await db.schema.createTable("reports", table => {
      table.string("id", 40).primary();
      table.string("order_id", 40).notNullable().references("id").inTable("orders").onDelete("CASCADE");
      table.integer("user_id").unsigned().nullable().references("id").inTable("users").onDelete("SET NULL");
      table.string("session_id", 255).nullable();
      table.string("issue_type", 100).notNullable();
      table.text("description").notNullable();
      table.string("status", 20).notNullable().defaultTo("pending");
      table.timestamp("created_at").notNullable().defaultTo(db.fn.now());
      table.timestamp("updated_at").notNullable().defaultTo(db.fn.now());
    });
  }
  if (!(await db.schema.hasTable("order_status_histories"))) {
    await db.schema.createTable("order_status_histories", table => {
      table.increments("id").primary();
      table.string("order_id", 40).notNullable().references("id").inTable("orders").onDelete("CASCADE");
      table.integer("changed_by_user_id").unsigned().nullable().references("id").inTable("users").onDelete("SET NULL");
      table.string("previous_status", 20).nullable();
      table.string("new_status", 20).notNullable();
      table.string("note", 500).nullable();
      table.timestamp("created_at").notNullable().defaultTo(db.fn.now());
      table.index(["order_id", "created_at"]);
    });
  }
  if (!(await db.schema.hasTable("inventory_transactions"))) {
    await db.schema.createTable("inventory_transactions", table => {
      table.increments("id").primary();
      table.string("book_id", 100).notNullable().references("id").inTable("books").onDelete("RESTRICT");
      table.integer("changed_by_user_id").unsigned().nullable().references("id").inTable("users").onDelete("SET NULL");
      table.string("order_id", 40).nullable().references("id").inTable("orders").onDelete("SET NULL");
      table.integer("quantity_before").unsigned().notNullable();
      table.integer("quantity_after").unsigned().notNullable();
      table.integer("quantity_change").notNullable();
      table.string("reason", 100).notNullable();
      table.timestamp("created_at").notNullable().defaultTo(db.fn.now());
      table.index(["book_id", "created_at"]);
    });
  }
}

function slugify(value) {
  return String(value)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

async function seedData() {
  const categories = [...new Set(seedBooks.map(book => book.category))];
  for (const name of categories) {
    await db("categories").insert({ name, slug: slugify(name), is_active: true }).onConflict("slug").ignore();
  }
  for (const name of new Set(seedBooks.map(book => book.author))) {
    await db("authors").insert({ name }).onConflict("name").ignore();
  }
  for (const name of new Set(seedBooks.map(book => book.publisher))) {
    await db("publishers").insert({ name }).onConflict("name").ignore();
  }
  for (const book of seedBooks) {
    const category = await db("categories").where({ slug: slugify(book.category) }).first("id");
    const author = await db("authors").where({ name: book.author }).first("id");
    const publisher = await db("publishers").where({ name: book.publisher }).first("id");
    await db("books").insert({
      id: book.id,
      category_id: category ? category.id : null,
      author_id: author ? author.id : null,
      publisher_id: publisher ? publisher.id : null,
      title: book.title,
      isbn: book.isbn,
      description: book.description,
      cover_image_url: book.coverImageUrl || null,
      price: book.price,
      old_price: book.oldPrice,
      stock_quantity: book.stock,
      status: "active",
      cover_color: book.color,
      badge: book.badge || null,
      bestseller: book.bestseller,
      is_new: book.isNew,
      rating: book.rating,
      review_count: book.reviewCount,
      published_year: book.year
    }).onConflict("id").merge();
  }
  await db("vouchers").insert({
    code: "BOOKSTORE10",
    discount_type: "percentage",
    discount_value: 10,
    max_discount: 50000,
    min_order_value: 100000,
    usage_limit: null,
    is_active: true
  }).onConflict("code").ignore();

  await db("vouchers").insert({
    code: "FREESHIP",
    discount_type: "fixed",
    discount_value: 30000,
    max_discount: 30000,
    min_order_value: 200000,
    usage_limit: null,
    is_active: true
  }).onConflict("code").ignore();
}

async function initializeDatabase() {
  await createTables();
  await seedData();
  return db;
}

module.exports = { db, client, initializeDatabase, slugify };
