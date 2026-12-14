"use strict";

require("dotenv").config();

const http = require("node:http");
const crypto = require("node:crypto");
const path = require("node:path");
const express = require("express");
const session = require("express-session");
const bcrypt = require("bcryptjs");
const helmet = require("helmet");
const { rateLimit } = require("express-rate-limit");
const { Server } = require("socket.io");
const { ConnectSessionKnexStore } = require("connect-session-knex");
const { db, client, initializeDatabase, slugify } = require("./db");
const sqlSync = require("./sqlserver-sync");

const PORT = Number(process.env.PORT) || 3000;
const ROOT = __dirname;
const SESSION_SECRET = process.env.SESSION_SECRET || (process.env.NODE_ENV === "production" ? "" : "dev-only-change-this-session-secret");
const SESSION_COOKIE_NAME = process.env.SESSION_COOKIE_NAME || "mocthu.sid";

if (SESSION_SECRET.length < 32) {
  throw new Error("Set SESSION_SECRET to a random value of at least 32 characters.");
}
if (process.env.NODE_ENV === "production" && !process.env.ADMIN_EMAIL && !process.env.ADMIN_PASSWORD) {
  console.warn("No admin bootstrap account is configured. Create one with `npm run create-admin`.");
}

class ApiError extends Error {
  constructor(status, message, code) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: false },
  serveClient: true,
  connectionStateRecovery: { maxDisconnectionDuration: 2 * 60 * 1000 }
});

const sessionStore = new ConnectSessionKnexStore({ knex: db, tableName: "sessions", cleanupInterval: 60 * 60 * 1000 });
const sessionMiddleware = session({
  name: SESSION_COOKIE_NAME,
  secret: SESSION_SECRET,
  store: sessionStore,
  resave: false,
  saveUninitialized: false,
  rolling: true,
  cookie: {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 7 * 24 * 60 * 60 * 1000
  }
});

io.engine.use(sessionMiddleware);

app.disable("x-powered-by");
app.set("trust proxy", process.env.TRUST_PROXY === "true" ? 1 : false);
app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false
}));
app.use(express.json({ limit: "32kb", strict: true }));
app.use(sessionMiddleware);

function asyncRoute(handler) {
  return (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
}

function createId(prefix) {
  return `${prefix}${crypto.randomBytes(7).toString("hex").toUpperCase()}`;
}

function ownerKey(req) {
  return req.session.user ? `user:${req.session.user.id}` : `session:${req.sessionID}`;
}

function requireCsrf(req, res, next) {
  if (!["POST", "PUT", "PATCH", "DELETE"].includes(req.method)) return next();
  if (["/api/auth/login", "/api/auth/register"].includes(req.path)) {
    return next();
  }
  const expected = req.session.csrfToken;
  const provided = req.get("x-csrf-token");
  if (!expected || !provided || expected.length !== provided.length || !crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(provided))) {
    return next(new ApiError(403, "Phiên làm việc đã hết hạn. Vui lòng tải lại trang và thử lại.", "CSRF_INVALID"));
  }
  next();
}

function requireUser(req, res, next) {
  if (!req.session.user) return next(new ApiError(401, "Vui lòng đăng nhập để tiếp tục.", "AUTH_REQUIRED"));
  next();
}

function requireAdmin(req, res, next) {
  if (!req.session.user) return next(new ApiError(401, "Vui lòng đăng nhập bằng tài khoản quản trị.", "AUTH_REQUIRED"));
  if (req.session.user.role !== "admin") return next(new ApiError(403, "Bạn không có quyền truy cập khu vực quản trị.", "ADMIN_REQUIRED"));
  next();
}

function validateString(value, name, minLength, maxLength) {
  if (typeof value !== "string") throw new ApiError(400, `${name} không hợp lệ.`, "VALIDATION_ERROR");
  const normalized = value.trim();
  if (normalized.length < minLength || normalized.length > maxLength) {
    throw new ApiError(400, `${name} phải có từ ${minLength} đến ${maxLength} ký tự.`, "VALIDATION_ERROR");
  }
  return normalized;
}

function validateCoverImageUrl(value) {
  if (value == null || value === "") return null;
  const imageUrl = validateString(value, "Ảnh bìa", 1, 2048);
  if (imageUrl.startsWith("/") && !imageUrl.startsWith("//")) return imageUrl;
  let parsed;
  try {
    parsed = new URL(imageUrl);
  } catch {
    throw new ApiError(400, "Đường dẫn ảnh bìa phải là URL HTTPS hợp lệ.", "VALIDATION_ERROR");
  }
  if (parsed.protocol !== "https:") throw new ApiError(400, "Ảnh bìa chỉ chấp nhận URL HTTPS.", "VALIDATION_ERROR");
  return parsed.href;
}

function serializeBook(row) {
  if (!row) return null;
  return {
    id: row.id,
    title: row.title,
    author: row.author_name || "",
    category: row.category_name || "Khác",
    price: Number(row.price),
    oldPrice: row.old_price == null ? null : Number(row.old_price),
    rating: Number(row.rating),
    reviews: Number(row.review_count),
    stock: Number(row.stock_quantity),
    isbn: row.isbn || "",
    publisher: row.publisher_name || "",
    year: row.published_year,
    color: row.cover_color || "green",
    coverImageUrl: row.cover_image_url || "",
    badge: row.badge || "",
    bestseller: Boolean(row.bestseller),
    isNew: Boolean(row.is_new),
    active: row.status === "active",
    description: row.description || ""
  };
}

function bookQuery(query = db) {
  return query("books")
    .leftJoin("categories", "books.category_id", "categories.id")
    .leftJoin("authors", "books.author_id", "authors.id")
    .leftJoin("publishers", "books.publisher_id", "publishers.id")
    .select(
      "books.*",
      "categories.name as category_name",
      "authors.name as author_name",
      "publishers.name as publisher_name"
    );
}

async function getOwnerCart(key) {
  const items = await db("cart_items").where({ owner_key: key });
  if (!items.length) return [];
  const rows = await bookQuery().whereIn("books.id", items.map(item => item.book_id));
  const books = new Map(rows.map(row => [row.id, serializeBook(row)]));
  return items.filter(item => books.has(item.book_id)).map(item => ({ id: item.book_id, quantity: Number(item.quantity), book: books.get(item.book_id) }));
}

async function getOrders(req, userOrSession = req.session.user, onlyId = null) {
  const query = db("orders").orderBy("orders.created_at", "desc");
  if (userOrSession?.role === "admin") {
    query.leftJoin("users", "orders.user_id", "users.id").select("orders.*", "users.email as customer_email");
  } else if (req.session.user) {
    query.where(builder => builder.where("orders.user_id", req.session.user.id).orWhere("orders.session_id", req.sessionID)).select("orders.*");
  } else {
    query.where({ "orders.session_id": req.sessionID }).select("orders.*");
  }
  if (onlyId) query.where("orders.id", onlyId);
  const orders = await query;
  if (!orders.length) return [];
  const itemRows = await db("order_items").whereIn("order_id", orders.map(order => order.id));
  const reviewRows = await db("reviews").whereIn("order_id", orders.map(order => order.id)).select("order_id", "book_id");
  const historyRows = await db("order_status_histories").whereIn("order_id", orders.map(order => order.id)).orderBy("created_at");
  const reviewed = new Set(reviewRows.map(row => `${row.order_id}:${row.book_id}`));
  const itemsByOrder = new Map();
  const historyByOrder = new Map();
  for (const item of itemRows) {
    if (!itemsByOrder.has(item.order_id)) itemsByOrder.set(item.order_id, []);
    itemsByOrder.get(item.order_id).push({
      id: item.book_id,
      title: item.book_title,
      author: item.author_name,
      color: item.cover_color,
      quantity: Number(item.quantity),
      price: Number(item.price),
      reviewed: reviewed.has(`${item.order_id}:${item.book_id}`)
    });
  }
  for (const history of historyRows) {
    if (!historyByOrder.has(history.order_id)) historyByOrder.set(history.order_id, []);
    historyByOrder.get(history.order_id).push({
      previousStatus: history.previous_status,
      status: history.new_status,
      note: history.note || "",
      createdAt: history.created_at
    });
  }
  return orders.map(order => ({
    id: order.id,
    createdAt: order.created_at,
    status: order.status,
    payment: order.payment_method,
    paymentStatus: order.payment_status,
    name: order.customer_name,
    phone: order.customer_phone,
    address: order.shipping_address,
    note: order.note || "",
    subtotal: Number(order.subtotal),
    discount: Number(order.discount_amount),
    shipping: Number(order.shipping_amount),
    total: Number(order.total_amount),
    email: order.customer_email || "",
    items: itemsByOrder.get(order.id) || [],
    statusHistory: historyByOrder.get(order.id) || []
  }));
}

async function recordInventoryChange(trx, { bookId, before, after, reason, orderId = null, userId = null }) {
  const quantityChange = Number(after) - Number(before);
  if (!quantityChange) return;
  await trx("inventory_transactions").insert({
    book_id: bookId,
    changed_by_user_id: userId,
    order_id: orderId,
    quantity_before: before,
    quantity_after: after,
    quantity_change: quantityChange,
    reason: validateString(reason, "Lý do cập nhật kho", 2, 100)
  });
}

async function mergeGuestData(oldSessionId, newUserId) {
  const oldKey = `session:${oldSessionId}`;
  const newKey = `user:${newUserId}`;
  await db.transaction(async trx => {
    const guestItems = await trx("cart_items").where({ owner_key: oldKey });
    for (const item of guestItems) {
      const current = await trx("cart_items").where({ owner_key: newKey, book_id: item.book_id }).first();
      const book = await trx("books").where({ id: item.book_id }).first("stock_quantity");
      if (!book) continue;
      const quantity = Math.min(Number(book.stock_quantity), Number(item.quantity) + Number(current?.quantity || 0));
      if (quantity > 0) {
        await trx("cart_items").insert({ owner_key: newKey, book_id: item.book_id, quantity })
          .onConflict(["owner_key", "book_id"]).merge({ quantity });
      }
    }
    await trx("cart_items").where({ owner_key: oldKey }).delete();
    const guestFavorites = await trx("favorites").where({ owner_key: oldKey });
    for (const favorite of guestFavorites) {
      await trx("favorites").insert({ owner_key: newKey, book_id: favorite.book_id }).onConflict(["owner_key", "book_id"]).ignore();
    }
    await trx("favorites").where({ owner_key: oldKey }).delete();
    await trx("orders").where({ session_id: oldSessionId, user_id: null }).update({ user_id: newUserId });
    await trx("reports").where({ session_id: oldSessionId, user_id: null }).update({ user_id: newUserId });
    await trx("reviews").where({ session_id: oldSessionId, user_id: null }).update({ user_id: newUserId });
  });
}

async function getVoucherDiscount(code, subtotal, trx = db) {
  if (!code) return { voucher: null, discount: 0 };
  const normalized = String(code).trim().toUpperCase();
  const voucher = await trx("vouchers").where({ code: normalized, is_active: true }).first();
  if (!voucher) throw new ApiError(400, "Mã ưu đãi không tồn tại hoặc đã hết hạn.", "INVALID_VOUCHER");
  if (voucher.expires_at && new Date(voucher.expires_at) < new Date()) throw new ApiError(400, "Mã ưu đãi đã hết hạn.", "VOUCHER_EXPIRED");
  if (Number(voucher.min_order_value) > subtotal) throw new ApiError(400, `Đơn hàng cần từ ${Number(voucher.min_order_value).toLocaleString("vi-VN")}₫ để áp dụng mã này.`, "MIN_ORDER_NOT_MET");
  if (voucher.usage_limit != null && Number(voucher.used_count) >= Number(voucher.usage_limit)) throw new ApiError(400, "Mã ưu đãi đã hết lượt sử dụng.", "VOUCHER_LIMIT_REACHED");
  const calculated = voucher.discount_type === "percentage"
    ? Math.round(subtotal * Number(voucher.discount_value) / 100)
    : Number(voucher.discount_value);
  const discount = Math.min(subtotal, voucher.max_discount == null ? calculated : Number(voucher.max_discount), calculated);
  return { voucher, discount };
}

function isOrderOwner(order, req) {
  if (req.session.user && Number(order.user_id) === Number(req.session.user.id)) return true;
  return !order.user_id && order.session_id === req.sessionID;
}

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 1000,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Bạn đã thử quá nhiều lần. Vui lòng đợi ít phút rồi thử lại." }
});

app.get("/", (_req, res) => res.sendFile(path.join(ROOT, "index.html")));
app.get("/cart", (_req, res) => res.sendFile(path.join(ROOT, "cart.html")));
app.all(["/cart.", "/cart/", "/cart.html"], (_req, res) => res.redirect(301, "/cart"));
app.get("/admin", (_req, res) => res.sendFile(path.join(ROOT, "admin.html")));
app.all(["/admin.", "/admin/", "/admin.html"], (_req, res) => res.redirect(301, "/admin"));
app.all(/^\/admin[\.\/].*$/, (_req, res) => res.redirect(301, "/admin"));
app.post("/admin", (_req, res) => res.redirect("/admin"));
app.get("/styles.css", (_req, res) => res.set("Cache-Control", "no-store").type("text/css").sendFile(path.join(ROOT, "styles.css")));
app.get("/app.js", (_req, res) => res.set("Cache-Control", "no-store").type("application/javascript").sendFile(path.join(ROOT, "app.js")));

app.use("/api", requireCsrf);

app.get("/api/health", asyncRoute(async (_req, res) => {
  await db.raw("SELECT 1");
  res.json({ status: "ok", database: client, time: new Date().toISOString() });
}));

app.get("/api/bootstrap", asyncRoute(async (req, res) => {
  req.session.csrfToken ||= crypto.randomBytes(32).toString("hex");
  const rows = await bookQuery().where("books.status", "active")
    .where(builder => builder.whereNull("books.category_id").orWhere("categories.is_active", true))
    .orderBy("books.title");
  const favorites = await db("favorites").where({ owner_key: ownerKey(req) }).pluck("book_id");
  const orders = await getOrders(req);
  const incidents = req.session.user?.role === "admin"
    ? await db("reports").orderBy("created_at", "desc")
    : [];
  const profile = req.session.user ? {
    id: req.session.user.id,
    name: req.session.user.name,
    email: req.session.user.email,
    role: req.session.user.role,
    phone: req.session.user.phone || ""
  } : null;
  const [categories, authors, publishers] = await Promise.all([
    db("categories").where({ is_active: true }).orderBy("name").select("name", "slug", "description", "is_active"),
    db("authors").join("books", "authors.id", "books.author_id")
      .leftJoin("categories", "books.category_id", "categories.id")
      .where("books.status", "active")
      .where(builder => builder.whereNull("books.category_id").orWhere("categories.is_active", true))
      .distinct("authors.name").orderBy("authors.name").pluck("authors.name"),
    db("publishers").join("books as publisher_books", "publishers.id", "publisher_books.publisher_id")
      .leftJoin("categories", "publisher_books.category_id", "categories.id")
      .where("publisher_books.status", "active")
      .where(builder => builder.whereNull("publisher_books.category_id").orWhere("categories.is_active", true))
      .distinct("publishers.name").orderBy("publishers.name").pluck("publishers.name")
  ]);
  res.json({
    csrfToken: req.session.csrfToken,
    user: profile,
    books: rows.filter(row => row.status === "active").map(serializeBook),
    categories,
    authors,
    publishers,
    cart: (await getOwnerCart(ownerKey(req))).map(({ id, quantity }) => ({ id, quantity })),
    favorites,
    orders,
    incidents: incidents.map(issue => ({
      id: issue.id,
      orderId: issue.order_id,
      type: issue.issue_type,
      description: issue.description,
      status: issue.status,
      createdAt: issue.created_at
    }))
  });
}));

app.get("/api/books", asyncRoute(async (req, res) => {
  const query = bookQuery().where("books.status", "active")
    .where(builder => builder.whereNull("books.category_id").orWhere("categories.is_active", true));
  if (typeof req.query.search === "string" && req.query.search.trim()) {
    const term = `%${req.query.search.trim().replace(/[\\%_]/g, "\\$&")}%`;
    query.where(builder => builder
      .whereILike("books.title", term)
      .orWhereILike("books.isbn", term)
      .orWhereILike("authors.name", term)
      .orWhereILike("publishers.name", term));
  }
  if (typeof req.query.category === "string" && req.query.category) query.where("categories.slug", slugify(req.query.category));
  if (typeof req.query.author === "string" && req.query.author) query.whereILike("authors.name", `%${req.query.author}%`);
  if (typeof req.query.publisher === "string" && req.query.publisher) query.whereILike("publishers.name", `%${req.query.publisher}%`);
  if (req.query.shelf === "bestsellers") query.where("books.bestseller", true);
  if (req.query.shelf === "new") query.where("books.is_new", true);
  if (req.query.shelf === "sale") query.whereNotNull("books.old_price").whereRaw("books.old_price > books.price");
  if (req.query.inStock === "true") query.where("books.stock_quantity", ">", 0);
  if (req.query.inStock === "false") query.where("books.stock_quantity", 0);
  const minPrice = req.query.minPrice === undefined ? null : Number(req.query.minPrice);
  const maxPrice = req.query.maxPrice === undefined ? null : Number(req.query.maxPrice);
  if ((minPrice !== null && (!Number.isFinite(minPrice) || minPrice < 0)) ||
      (maxPrice !== null && (!Number.isFinite(maxPrice) || maxPrice < 0)) ||
      (minPrice !== null && maxPrice !== null && minPrice > maxPrice)) {
    throw new ApiError(400, "Khoảng giá không hợp lệ.", "INVALID_PRICE_RANGE");
  }
  if (minPrice !== null) query.where("books.price", ">=", minPrice);
  if (maxPrice !== null) query.where("books.price", "<=", maxPrice);
  if (req.query.sort === "price-low") query.orderBy("books.price", "asc");
  else if (req.query.sort === "price-high") query.orderBy("books.price", "desc");
  else if (req.query.sort === "rating") query.orderBy("books.rating", "desc");
  else if (req.query.sort === "featured") query.orderBy("books.bestseller", "desc").orderBy("books.is_new", "desc").orderBy("books.title");
  else query.orderBy("books.title");
  const pageValue = Number(req.query.page || 1);
  const limitValue = Number(req.query.limit || 24);
  if (!Number.isInteger(pageValue) || pageValue < 1 || !Number.isInteger(limitValue) || limitValue < 1 || limitValue > 50) {
    throw new ApiError(400, "Phân trang không hợp lệ.", "INVALID_PAGINATION");
  }
  const page = pageValue;
  const limit = limitValue;
  const count = await query.clone().clearSelect().clearOrder().countDistinct({ count: "books.id" }).first();
  const rows = await query.limit(limit).offset((page - 1) * limit);
  res.json({ books: rows.map(serializeBook), page, limit, total: Number(count?.count || 0) });
}));

app.post("/api/auth/register", authLimiter, asyncRoute(async (req, res) => {
  const name = validateString(req.body.name, "Họ tên", 2, 100);
  const email = validateString(req.body.email, "Email", 5, 190).toLowerCase();
  const password = validateString(req.body.password, "Mật khẩu", 6, 128);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new ApiError(400, "Địa chỉ email không hợp lệ.", "VALIDATION_ERROR");
  if (await db("users").where({ email }).first("id")) throw new ApiError(409, "Email này đã được đăng ký.", "EMAIL_EXISTS");
  const passwordHash = await bcrypt.hash(password, 12);
  const [id] = await db("users").insert({ name, email, password_hash: passwordHash, role: "customer" });
  const oldSessionId = req.sessionID;
  await new Promise((resolve, reject) => req.session.regenerate(error => error ? reject(error) : resolve()));
  req.session.user = { id, name, email, role: "customer", phone: "" };
  req.session.csrfToken = crypto.randomBytes(32).toString("hex");
  await mergeGuestData(oldSessionId, id);
  void sqlSync.syncRegisterUser({ email, passwordHash, fullName: name, phone: "", role: "customer" });
  res.status(201).json({ user: req.session.user, csrfToken: req.session.csrfToken });
}));

app.post("/api/auth/login", authLimiter, asyncRoute(async (req, res) => {
  const email = validateString(req.body.email, "Email", 5, 190).toLowerCase();
  const password = validateString(req.body.password, "Mật khẩu", 6, 128);
  const user = await db("users").where({ email }).first();
  if (!user || !(await bcrypt.compare(password, user.password_hash))) throw new ApiError(401, "Email hoặc mật khẩu không chính xác.", "INVALID_CREDENTIALS");
  const oldSessionId = req.sessionID;
  await new Promise((resolve, reject) => req.session.regenerate(error => error ? reject(error) : resolve()));
  req.session.user = { id: user.id, name: user.name, email: user.email, role: user.role, phone: user.phone || "" };
  req.session.csrfToken = crypto.randomBytes(32).toString("hex");
  await mergeGuestData(oldSessionId, user.id);
  res.json({ user: req.session.user, csrfToken: req.session.csrfToken });
}));

app.post("/api/auth/logout", asyncRoute(async (req, res) => {
  await new Promise((resolve, reject) => req.session.destroy(error => error ? reject(error) : resolve()));
  res.clearCookie(SESSION_COOKIE_NAME, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production" });
  res.json({ success: true });
}));

app.get("/api/profile", requireUser, asyncRoute(async (req, res) => {
  const user = await db("users").where({ id: req.session.user.id }).first("id", "name", "email", "phone", "role");
  if (!user) throw new ApiError(404, "Không tìm thấy tài khoản.", "USER_NOT_FOUND");
  const addresses = await db("addresses").where({ user_id: user.id }).orderBy("is_default", "desc").orderBy("id", "desc");
  res.json({ user, addresses });
}));

app.patch("/api/profile", requireUser, asyncRoute(async (req, res) => {
  const name = validateString(req.body.name, "Họ tên", 2, 100);
  const phone = req.body.phone == null ? null : validateString(req.body.phone, "Số điện thoại", 9, 18);
  if (phone && !/^[0-9+(). -]+$/.test(phone)) throw new ApiError(400, "Số điện thoại không hợp lệ.", "VALIDATION_ERROR");
  const updates = { name, phone, updated_at: new Date() };
  if (req.body.newPassword) {
    const currentPassword = validateString(req.body.currentPassword, "Mật khẩu hiện tại", 8, 128);
    const newPassword = validateString(req.body.newPassword, "Mật khẩu mới", 8, 128);
    const account = await db("users").where({ id: req.session.user.id }).first("password_hash");
    if (!account || !(await bcrypt.compare(currentPassword, account.password_hash))) {
      throw new ApiError(400, "Mật khẩu hiện tại không chính xác.", "INVALID_CURRENT_PASSWORD");
    }
    updates.password_hash = await bcrypt.hash(newPassword, 12);
  }
  await db("users").where({ id: req.session.user.id }).update(updates);
  void sqlSync.syncProfileUpdate({
    email: req.session.user.email,
    fullName: name,
    phone,
    passwordHash: updates.password_hash
  });
  req.session.user.name = name;
  req.session.user.phone = phone || "";
  res.json({ user: req.session.user });
}));

app.get("/api/addresses", requireUser, asyncRoute(async (req, res) => {
  const addresses = await db("addresses").where({ user_id: req.session.user.id }).orderBy("is_default", "desc").orderBy("id", "desc");
  res.json({ addresses });
}));

app.post("/api/addresses", requireUser, asyncRoute(async (req, res) => {
  const recipientName = validateString(req.body.name, "Tên người nhận", 2, 100);
  const phone = validateString(req.body.phone, "Số điện thoại", 9, 18);
  const address = validateString(req.body.address, "Địa chỉ", 8, 1000);
  if (!/^[0-9+(). -]+$/.test(phone)) throw new ApiError(400, "Số điện thoại không hợp lệ.", "VALIDATION_ERROR");
  const makeDefault = Boolean(req.body.isDefault);
  const id = await db.transaction(async trx => {
    if (makeDefault) await trx("addresses").where({ user_id: req.session.user.id }).update({ is_default: false });
    return trx("addresses").insert({ user_id: req.session.user.id, recipient_name: recipientName, phone, address, is_default: makeDefault });
  });
  void sqlSync.syncAddressAdd({ email: req.session.user.email, recipientName, phone, address, isDefault: makeDefault });
  res.status(201).json({ id: id[0] });
}));

app.delete("/api/addresses/:id", requireUser, asyncRoute(async (req, res) => {
  const deleted = await db("addresses").where({ id: Number(req.params.id), user_id: req.session.user.id }).delete();
  if (!deleted) throw new ApiError(404, "Không tìm thấy địa chỉ.", "ADDRESS_NOT_FOUND");
  res.json({ success: true });
}));

app.get("/api/cart", asyncRoute(async (req, res) => {
  res.json({ items: await getOwnerCart(ownerKey(req)) });
}));

app.post("/api/cart/items", asyncRoute(async (req, res) => {
  const bookId = validateString(req.body.bookId, "Sách", 1, 100);
  const quantity = Number(req.body.quantity ?? 1);
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) throw new ApiError(400, "Số lượng không hợp lệ.", "INVALID_QUANTITY");
  const book = await db("books").where({ id: bookId, status: "active" }).first("stock_quantity");
  if (!book) throw new ApiError(404, "Không tìm thấy sách đang bán.", "BOOK_NOT_FOUND");
  const key = ownerKey(req);
  const existing = await db("cart_items").where({ owner_key: key, book_id: bookId }).first();
  const next = Number(existing?.quantity || 0) + quantity;
  if (next > Number(book.stock_quantity)) throw new ApiError(409, `Chỉ còn ${book.stock_quantity} cuốn trong kho.`, "INSUFFICIENT_STOCK");
  await db("cart_items").insert({ owner_key: key, book_id: bookId, quantity: next })
    .onConflict(["owner_key", "book_id"]).merge({ quantity: next });
  const cartItemsAfterAdd = await getOwnerCart(key);
  if (req.session.user?.email) void sqlSync.syncCartItems({ email: req.session.user.email, items: cartItemsAfterAdd });
  res.status(201).json({ items: cartItemsAfterAdd });
}));

app.patch("/api/cart/items/:bookId", asyncRoute(async (req, res) => {
  const bookId = validateString(req.params.bookId, "Sách", 1, 100);
  const quantity = Number(req.body.quantity);
  if (!Number.isInteger(quantity) || quantity < 0 || quantity > 99) throw new ApiError(400, "Số lượng không hợp lệ.", "INVALID_QUANTITY");
  const key = ownerKey(req);
  if (quantity === 0) {
    await db("cart_items").where({ owner_key: key, book_id: bookId }).delete();
  } else {
    const book = await db("books").where({ id: bookId, status: "active" }).first("stock_quantity");
    if (!book) throw new ApiError(404, "Không tìm thấy sách đang bán.", "BOOK_NOT_FOUND");
    if (quantity > Number(book.stock_quantity)) throw new ApiError(409, `Chỉ còn ${book.stock_quantity} cuốn trong kho.`, "INSUFFICIENT_STOCK");
    const updated = await db("cart_items").where({ owner_key: key, book_id: bookId }).update({ quantity });
    if (!updated) throw new ApiError(404, "Sách không có trong giỏ hàng.", "CART_ITEM_NOT_FOUND");
  }
  const cartItemsAfterUpdate = await getOwnerCart(key);
  if (req.session.user?.email) void sqlSync.syncCartItems({ email: req.session.user.email, items: cartItemsAfterUpdate });
  res.json({ items: cartItemsAfterUpdate });
}));

app.delete("/api/cart/items/:bookId", asyncRoute(async (req, res) => {
  const bookId = validateString(req.params.bookId, "Sách", 1, 100);
  await db("cart_items").where({ owner_key: ownerKey(req), book_id: bookId }).delete();
  const cartItemsAfterDelete = await getOwnerCart(ownerKey(req));
  if (req.session.user?.email) void sqlSync.syncCartItems({ email: req.session.user.email, items: cartItemsAfterDelete });
  res.json({ items: cartItemsAfterDelete });
}));

app.post("/api/cart/coupon", asyncRoute(async (req, res) => {
  const code = validateString(req.body.code, "Mã ưu đãi", 1, 50).toUpperCase();
  const items = await getOwnerCart(ownerKey(req));
  const subtotal = items.reduce((sum, item) => sum + item.book.price * item.quantity, 0);
  const { voucher, discount } = await getVoucherDiscount(code, subtotal);
  res.json({ code: voucher.code, discount, subtotal, total: subtotal - discount });
}));

app.post("/api/favorites", asyncRoute(async (req, res) => {
  const bookId = validateString(req.body.bookId, "Sách", 1, 100);
  if (!(await db("books").where({ id: bookId, status: "active" }).first("id"))) throw new ApiError(404, "Không tìm thấy sách.", "BOOK_NOT_FOUND");
  await db("favorites").insert({ owner_key: ownerKey(req), book_id: bookId }).onConflict(["owner_key", "book_id"]).ignore();
  res.status(201).json({ favorites: await db("favorites").where({ owner_key: ownerKey(req) }).pluck("book_id") });
}));

app.delete("/api/favorites/:bookId", asyncRoute(async (req, res) => {
  await db("favorites").where({ owner_key: ownerKey(req), book_id: req.params.bookId }).delete();
  res.json({ favorites: await db("favorites").where({ owner_key: ownerKey(req) }).pluck("book_id") });
}));

app.post("/api/orders", asyncRoute(async (req, res) => {
  const customerName = validateString(req.body.name, "Họ tên", 2, 100);
  const phone = validateString(req.body.phone, "Số điện thoại", 9, 18);
  const address = validateString(req.body.address, "Địa chỉ nhận hàng", 8, 1000);
  const note = typeof req.body.note === "string" ? req.body.note.trim().slice(0, 1000) : "";
  if (!/^[0-9+(). -]+$/.test(phone) || phone.replace(/\D/g, "").length < 9) throw new ApiError(400, "Số điện thoại không hợp lệ.", "INVALID_PHONE");
  const paymentMethod = ["cod", "mock_payment"].includes(req.body.payment) ? req.body.payment : "cod";
  const key = ownerKey(req);
  const orderId = createId("MT");
  let order;
  try {
    order = await db.transaction(async trx => {
      const cartItems = await trx("cart_items").where({ owner_key: key });
      if (!cartItems.length) throw new ApiError(400, "Giỏ hàng của bạn đang trống.", "EMPTY_CART");
      const bookRows = await bookQuery(trx).whereIn("books.id", cartItems.map(item => item.book_id))
        .where("books.status", "active")
        .where(builder => builder.whereNull("books.category_id").orWhere("categories.is_active", true));
      const books = new Map(bookRows.map(row => [row.id, serializeBook(row)]));
      const items = cartItems.map(item => ({ ...item, book: books.get(item.book_id) }));
      if (items.some(item => !item.book || !item.book.active || item.quantity > item.book.stock)) {
        throw new ApiError(409, "Một số sách trong giỏ vừa hết hàng hoặc thay đổi tồn kho. Vui lòng kiểm tra lại.", "INSUFFICIENT_STOCK");
      }
      const subtotal = items.reduce((sum, item) => sum + item.book.price * Number(item.quantity), 0);
      const { voucher, discount } = req.body.coupon
        ? await getVoucherDiscount(req.body.coupon, subtotal, trx)
        : { voucher: null, discount: 0 };
      const shipping = subtotal - discount >= 300000 ? 0 : 25000;
      const total = subtotal - discount + shipping;
      const orderData = {
        id: orderId,
        user_id: req.session.user?.id || null,
        session_id: req.sessionID,
        voucher_code: voucher?.code || null,
        subtotal,
        discount_amount: discount,
        shipping_amount: shipping,
        total_amount: total,
        status: "pending",
        payment_method: paymentMethod,
        payment_status: "unpaid",
        customer_name: customerName,
        customer_phone: phone,
        shipping_address: address,
        note
      };
      await trx("orders").insert(orderData);
      await trx("order_status_histories").insert({
        order_id: orderId,
        changed_by_user_id: req.session.user?.id || null,
        previous_status: null,
        new_status: "pending",
        note: "Đơn hàng được tạo"
      });
      for (const item of items) {
        const updated = await trx("books").where({ id: item.book.id, status: "active" }).where("stock_quantity", ">=", item.quantity)
          .update({ stock_quantity: trx.raw("stock_quantity - ?", [item.quantity]), updated_at: new Date() });
        if (!updated) throw new ApiError(409, `Số lượng “${item.book.title}” vừa thay đổi. Vui lòng thử lại.`, "INSUFFICIENT_STOCK");
        await recordInventoryChange(trx, {
          bookId: item.book.id,
          before: item.book.stock,
          after: item.book.stock - Number(item.quantity),
          reason: "Đặt hàng",
          orderId
        });
        await trx("order_items").insert({
          order_id: orderId,
          book_id: item.book.id,
          book_title: item.book.title,
          author_name: item.book.author,
          cover_color: item.book.color,
          quantity: item.quantity,
          price: item.book.price
        });
      }
      if (voucher) {
        const usage = trx("vouchers").where({ code: voucher.code });
        if (voucher.usage_limit != null) usage.where("used_count", "<", voucher.usage_limit);
        const updated = await usage.update({ used_count: trx.raw("used_count + 1") });
        if (!updated) throw new ApiError(409, "Mã ưu đãi vừa hết lượt sử dụng. Vui lòng thử lại.", "VOUCHER_LIMIT_REACHED");
      }
      await trx("cart_items").where({ owner_key: key }).delete();
      return { orderData, items, voucherCode: voucher?.code || null };
    });
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw error;
  }
  const { orderData: createdOrderData, items: createdItems, voucherCode: createdVoucherCode } = order;
  order = createdOrderData;
  void sqlSync.syncOrderCreated({
    order,
    userEmail: req.session.user?.email || null,
    items: createdItems,
    voucherCode: createdVoucherCode
  });
  const response = {
    id: order.id,
    createdAt: order.created_at || new Date(),
    status: order.status,
    payment: order.payment_method,
    paymentStatus: order.payment_method === "mock_payment" ? "Mô phỏng · chưa thu tiền" : "Chưa thanh toán",
    name: order.customer_name,
    phone: order.customer_phone,
    address: order.shipping_address,
    note: order.note,
    subtotal: Number(order.subtotal),
    discount: Number(order.discount_amount),
    shipping: Number(order.shipping_amount),
    total: Number(order.total_amount),
    items: []
  };
  io.to("admins").emit("order:new", { id: order.id, name: order.customer_name, total: response.total });
  io.to(req.session.user ? `user:${req.session.user.id}` : `session:${req.sessionID}`).emit("order:created", { id: order.id, status: order.status });
  res.status(201).json({ order: response });
}));

app.get("/api/orders", asyncRoute(async (req, res) => {
  res.json({ orders: await getOrders(req) });
}));

app.get("/api/orders/:id", asyncRoute(async (req, res) => {
  const order = await db("orders").where({ id: req.params.id }).first();
  if (!order) throw new ApiError(404, "Không tìm thấy đơn hàng.", "ORDER_NOT_FOUND");
  if (!isOrderOwner(order, req) && req.session.user?.role !== "admin") throw new ApiError(404, "Không tìm thấy đơn hàng.", "ORDER_NOT_FOUND");
  const found = (await getOrders(req, req.session.user, order.id)).find(item => item.id === order.id);
  if (found) return res.json({ order: found });
  const items = await db("order_items").where({ order_id: order.id });
  res.json({ order: { id: order.id, status: order.status, createdAt: order.created_at, total: Number(order.total_amount), items } });
}));

app.patch("/api/orders/:id/cancel", asyncRoute(async (req, res) => {
  const order = await db("orders").where({ id: req.params.id }).first();
  if (!order) throw new ApiError(404, "Không tìm thấy đơn hàng.", "ORDER_NOT_FOUND");
  if (!isOrderOwner(order, req) && req.session.user?.role !== "admin") throw new ApiError(403, "Bạn không có quyền hủy đơn hàng này.", "FORBIDDEN");
  if (!["pending", "confirmed"].includes(order.status)) throw new ApiError(400, "Chỉ có thể hủy đơn hàng khi đang ở trạng thái Chờ xác nhận hoặc Đã xác nhận.", "CANNOT_CANCEL");

  await db.transaction(async trx => {
    await trx("orders").where({ id: order.id }).update({ status: "cancelled", updated_at: new Date() });
    const items = await trx("order_items").where({ order_id: order.id });
    for (const item of items) {
      const book = await trx("books").where({ id: item.book_id }).first("stock_quantity");
      if (book) {
        const before = Number(book.stock_quantity);
        const after = before + Number(item.quantity);
        await trx("books").where({ id: item.book_id }).increment("stock_quantity", item.quantity);
        await trx("inventory_transactions").insert({
          book_id: item.book_id,
          changed_by_user_id: req.session.user ? req.session.user.id : null,
          order_id: order.id,
          quantity_before: before,
          quantity_after: after,
          quantity_change: item.quantity,
          reason: "Hoàn tồn do khách hàng hủy đơn hàng"
        });
      }
    }
    await trx("order_status_histories").insert({
      order_id: order.id,
      changed_by_user_id: req.session.user ? req.session.user.id : null,
      previous_status: order.status,
      new_status: "cancelled",
      note: "Khách hàng tự hủy đơn hàng"
    });
  });
  const cancelledItems = await db("order_items")
    .leftJoin("books", "order_items.book_id", "books.id")
    .where({ "order_items.order_id": order.id })
    .select("order_items.quantity", "books.isbn");
  void sqlSync.syncOrderStatusChange({
    orderCode: order.id,
    fromStatus: order.status,
    toStatus: "cancelled",
    changedByEmail: req.session.user?.email || null,
    items: cancelledItems
  });
  io.to("admins").emit("order:status", { id: order.id, status: "cancelled" });
  res.json({ success: true, message: "Đã hủy đơn hàng thành công và hoàn trả số lượng sách vào kho." });
}));

app.get("/api/books/:id/reviews", asyncRoute(async (req, res) => {
  const bookId = req.params.id;
  try {
    const reviews = await db("reviews")
      .leftJoin("users", "reviews.user_id", "users.id")
      .where("reviews.book_id", bookId)
      .select(
        "reviews.id",
        "reviews.book_id",
        "reviews.rating",
        "reviews.comment",
        "reviews.created_at",
        "users.name as user_name"
      )
      .orderBy("reviews.created_at", "desc");
    res.json({ reviews });
  } catch (err) {
    res.json({ reviews: [] });
  }
}));

app.post("/api/books/:id/reviews", asyncRoute(async (req, res) => {
  const bookId = req.params.id;
  const rating = Number(req.body.rating);
  const comment = validateString(req.body.comment, "Nội dung nhận xét", 3, 2000);
  const reviewerName = req.body.name ? validateString(req.body.name, "Họ và tên", 2, 100) : (req.session.user?.name || "Độc giả thân thiết");
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    throw new ApiError(400, "Đánh giá phải từ 1 đến 5 sao.", "INVALID_RATING");
  }

  const book = await db("books").where({ id: bookId }).first();
  if (!book) throw new ApiError(404, "Không tìm thấy cuốn sách này.", "BOOK_NOT_FOUND");

  const userId = req.session.user?.id || null;

  try {
    const orderItem = await db("order_items").where({ book_id: bookId }).first();
    await db("reviews").insert({
      order_item_id: orderItem ? orderItem.id : null,
      order_id: orderItem ? orderItem.order_id : null,
      book_id: bookId,
      user_id: userId,
      session_id: req.sessionID,
      rating,
      comment
    });
  } catch (err) {
    console.warn("Direct review DB insert fallback:", err.message);
  }

  const currentCount = Number(book.review_count || 0);
  const currentRating = Number(book.rating || 5.0);
  const newCount = currentCount + 1;
  const newRating = Number((((currentRating * currentCount) + rating) / newCount).toFixed(1));

  try {
    await db("books").where({ id: bookId }).update({
      rating: newRating,
      review_count: newCount
    });
  } catch (err) {
    console.warn("Update book rating count error:", err.message);
  }

  void sqlSync.syncReview({ bookIsbn: book.isbn, rating, comment });

  res.status(201).json({
    success: true,
    message: "Cảm ơn bạn đã gửi đánh giá cuốn sách thành công!",
    review: {
      rating,
      comment,
      user_name: reviewerName,
      created_at: new Date()
    }
  });
}));

app.post("/api/reports", asyncRoute(async (req, res) => {
  const orderId = validateString(req.body.orderId, "Mã đơn hàng", 4, 40);
  const issueType = validateString(req.body.type, "Loại sự cố", 2, 100);
  const description = validateString(req.body.description, "Mô tả", 8, 2000);
  const order = await db("orders").where({ id: orderId }).first();
  if (!order || !isOrderOwner(order, req)) throw new ApiError(404, "Không tìm thấy đơn hàng.", "ORDER_NOT_FOUND");
  const id = createId("SC");
  await db("reports").insert({
    id, order_id: orderId, user_id: req.session.user?.id || null,
    session_id: req.sessionID, issue_type: issueType, description, status: "pending"
  });
  io.to("admins").emit("report:new", { id, orderId, issueType });
  res.status(201).json({ report: { id, orderId, type: issueType, description, status: "pending" } });
  void sqlSync.syncComplaint({ orderCode: orderId, issueType, description });
}));

app.post("/api/reviews", asyncRoute(async (req, res) => {
  const bookId = validateString(req.body.bookId, "Sách", 1, 100);
  const rating = Number(req.body.rating);
  const comment = validateString(req.body.comment, "Nội dung đánh giá", 5, 2000);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) throw new ApiError(400, "Đánh giá phải từ 1 đến 5 sao.", "INVALID_RATING");
  const userId = req.session.user?.id || null;
  const orderQuery = db("orders").join("order_items", "orders.id", "order_items.order_id")
    .where({ "orders.status": "completed", "order_items.book_id": bookId });
  if (userId) orderQuery.where("orders.user_id", userId);
  else orderQuery.where("orders.session_id", req.sessionID).whereNull("orders.user_id");
  const item = await orderQuery.select("order_items.id", "orders.id as order_id").first();
  if (!item) throw new ApiError(403, "Bạn chỉ có thể đánh giá sách trong đơn đã giao thành công.", "REVIEW_NOT_ELIGIBLE");
  if (await db("reviews").where({ order_item_id: item.id }).first("id")) throw new ApiError(409, "Bạn đã đánh giá cuốn sách trong đơn hàng này.", "REVIEW_EXISTS");
  await db.transaction(async trx => {
    await trx("reviews").insert({
      order_item_id: item.id, order_id: item.order_id, book_id: bookId,
      user_id: userId, session_id: req.sessionID, rating, comment
    });
    const book = await trx("books").where({ id: bookId }).first("rating", "review_count");
    const count = Number(book.review_count);
    await trx("books").where({ id: bookId }).update({
      rating: Number((((Number(book.rating) * count) + rating) / (count + 1)).toFixed(1)),
      review_count: count + 1
    });
  });
  res.status(201).json({ success: true });
}));

app.get("/api/admin/books", requireAdmin, asyncRoute(async (_req, res) => {
  const rows = await bookQuery().orderBy("books.title");
  res.json({ books: rows.map(serializeBook) });
}));

async function resolveBookReferences(trx, body) {
  const categoryName = validateString(body.category, "Danh mục", 2, 100);
  const authorName = validateString(body.author, "Tác giả", 2, 150);
  const publisherName = validateString(body.publisher || "NXB BOOKSTORE", "Nhà xuất bản", 2, 150);
  const categorySlug = slugify(categoryName);
  await trx("categories").insert({ name: categoryName, slug: categorySlug }).onConflict("slug").ignore();
  await trx("authors").insert({ name: authorName }).onConflict("name").ignore();
  await trx("publishers").insert({ name: publisherName }).onConflict("name").ignore();
  const [category, author, publisher] = await Promise.all([
    trx("categories").where({ slug: categorySlug }).first("id"),
    trx("authors").where({ name: authorName }).first("id"),
    trx("publishers").where({ name: publisherName }).first("id")
  ]);
  return { category_id: category.id, author_id: author.id, publisher_id: publisher.id };
}

function adminBookValues(body) {
  const title = validateString(body.title, "Tên sách", 1, 255);
  const price = Number(body.price);
  const stock = Number(body.stock);
  const oldPrice = body.oldPrice == null || body.oldPrice === "" ? null : Number(body.oldPrice);
  const rating = Number(body.rating ?? 0);
  const year = body.year == null || body.year === "" ? null : Number(body.year);
  if (!Number.isFinite(price) || price < 0 || !Number.isInteger(stock) || stock < 0 || (oldPrice != null && (!Number.isFinite(oldPrice) || oldPrice < 0)) || !Number.isFinite(rating) || rating < 0 || rating > 5 || (year != null && (!Number.isInteger(year) || year < 1000 || year > 2200))) {
    throw new ApiError(400, "Giá, tồn kho, đánh giá hoặc năm xuất bản không hợp lệ.", "VALIDATION_ERROR");
  }
  return {
    title,
    isbn: typeof body.isbn === "string" && body.isbn.trim() ? body.isbn.trim().slice(0, 30) : null,
    description: typeof body.description === "string" ? body.description.trim().slice(0, 10000) : "",
    cover_image_url: validateCoverImageUrl(body.coverImageUrl),
    price, old_price: oldPrice, stock_quantity: stock,
    status: body.active === false ? "inactive" : "active",
    cover_color: typeof body.color === "string" && /^[a-z-]{2,30}$/.test(body.color) ? body.color : "green",
    badge: typeof body.badge === "string" ? body.badge.trim().slice(0, 40) || null : null,
    bestseller: Boolean(body.bestseller),
    is_new: Boolean(body.isNew),
    rating, published_year: year,
    updated_at: new Date()
  };
}

app.post("/api/admin/books", requireAdmin, asyncRoute(async (req, res) => {
  const values = adminBookValues(req.body);
  const id = `sach-${crypto.randomBytes(8).toString("hex")}`;
  await db.transaction(async trx => {
    const isbnConflict = values.isbn && await trx("books").where({ isbn: values.isbn }).first("id");
    if (isbnConflict) throw new ApiError(409, "ISBN này đã được gán cho một cuốn sách khác.", "ISBN_EXISTS");
    const references = await resolveBookReferences(trx, req.body);
    await trx("books").insert({ id, ...references, ...values });
    if (values.stock_quantity > 0) {
      await recordInventoryChange(trx, {
        bookId: id,
        before: 0,
        after: values.stock_quantity,
        reason: String(req.body.stockReason || "Nhập kho ban đầu").trim().slice(0, 100),
        userId: req.session.user.id
      });
    }
  });
  const createdBook = serializeBook(await bookQuery().where("books.id", id).first());
  void sqlSync.syncAdminBook(createdBook);
  res.status(201).json({ book: createdBook });
}));

app.patch("/api/admin/books/:id", requireAdmin, asyncRoute(async (req, res) => {
  const values = adminBookValues(req.body);
  await db.transaction(async trx => {
    const existing = await trx("books").where({ id: req.params.id }).first();
    if (!existing) throw new ApiError(404, "Không tìm thấy sách.", "BOOK_NOT_FOUND");
    const references = await resolveBookReferences(trx, req.body);
    const isbnConflict = values.isbn && await trx("books").where({ isbn: values.isbn }).whereNot({ id: req.params.id }).first("id");
    if (isbnConflict) throw new ApiError(409, "ISBN này đã được gán cho một cuốn sách khác.", "ISBN_EXISTS");
    await trx("books").where({ id: req.params.id }).update({ ...references, ...values });
    await recordInventoryChange(trx, {
      bookId: req.params.id,
      before: Number(existing.stock_quantity),
      after: values.stock_quantity,
      reason: String(req.body.stockReason || "Điều chỉnh tồn kho").trim().slice(0, 100),
      userId: req.session.user.id
    });
  });
  const updatedBook = serializeBook(await bookQuery().where("books.id", req.params.id).first());
  void sqlSync.syncAdminBook(updatedBook);
  res.json({ book: updatedBook });
}));

app.delete("/api/admin/books/:id", requireAdmin, asyncRoute(async (req, res) => {
  const book = await db("books").where({ id: req.params.id }).first("id", "stock_quantity", "isbn");
  if (!book) throw new ApiError(404, "Không tìm thấy sách.", "BOOK_NOT_FOUND");
  const hasReferences = await db("order_items").where({ book_id: req.params.id }).first("id")
    || await db("inventory_transactions").where({ book_id: req.params.id }).first("id");
  if (hasReferences) {
    await db("books").where({ id: req.params.id }).update({ status: "inactive", updated_at: new Date() });
  } else {
    await db("books").where({ id: req.params.id }).delete();
  }
  void sqlSync.syncAdminBookHide(book.isbn);
  res.json({ success: true });
}));

app.get("/api/admin/books/:id/inventory", requireAdmin, asyncRoute(async (req, res) => {
  const book = await db("books").where({ id: req.params.id }).first("id", "title", "stock_quantity");
  if (!book) throw new ApiError(404, "Không tìm thấy sách.", "BOOK_NOT_FOUND");
  const transactions = await db("inventory_transactions")
    .leftJoin("users", "inventory_transactions.changed_by_user_id", "users.id")
    .where({ book_id: req.params.id })
    .select("inventory_transactions.*", "users.name as changed_by")
    .orderBy("inventory_transactions.created_at", "desc").limit(100);
  res.json({
    book: { id: book.id, title: book.title, stock: Number(book.stock_quantity) },
    transactions: transactions.map(item => ({
      id: item.id, before: Number(item.quantity_before), after: Number(item.quantity_after),
      change: Number(item.quantity_change), reason: item.reason, orderId: item.order_id,
      changedBy: item.changed_by || "Hệ thống", createdAt: item.created_at
    }))
  });
}));

app.get("/api/admin/orders", requireAdmin, asyncRoute(async (req, res) => {
  const orders = await getOrders(req, req.session.user);
  res.json({ orders });
}));

app.patch("/api/admin/orders/:id/status", requireAdmin, asyncRoute(async (req, res) => {
  const nextStatus = req.body.status;
  const flow = ["pending", "confirmed", "preparing", "delivering", "completed"];
  if (!["cancelled", ...flow].includes(nextStatus)) throw new ApiError(400, "Trạng thái đơn hàng không hợp lệ.", "INVALID_ORDER_STATUS");
  const order = await db("orders").where({ id: req.params.id }).first();
  if (!order) throw new ApiError(404, "Không tìm thấy đơn hàng.", "ORDER_NOT_FOUND");
  if (order.status === "cancelled" || order.status === "completed") throw new ApiError(409, "Đơn hàng đã kết thúc và không thể cập nhật.", "ORDER_FINAL");
  if (nextStatus !== "cancelled" && flow.indexOf(nextStatus) !== flow.indexOf(order.status) + 1) {
    throw new ApiError(409, "Vui lòng cập nhật đúng thứ tự trạng thái đơn hàng.", "INVALID_STATUS_TRANSITION");
  }
  await db.transaction(async trx => {
    const current = await trx("orders").where({ id: order.id, status: order.status }).update({ status: nextStatus, updated_at: new Date() });
    if (!current) throw new ApiError(409, "Đơn hàng vừa được cập nhật ở nơi khác. Hãy tải lại.", "ORDER_CHANGED");
    if (nextStatus === "cancelled") {
      const items = await trx("order_items").where({ order_id: order.id });
      for (const item of items) {
        const book = await trx("books").where({ id: item.book_id }).first("stock_quantity");
        if (!book) throw new ApiError(409, "Không tìm thấy sách trong kho để hoàn tồn.", "BOOK_NOT_FOUND");
        const before = Number(book.stock_quantity);
        const after = before + Number(item.quantity);
        await trx("books").where({ id: item.book_id }).update({
          stock_quantity: after,
          updated_at: new Date()
        });
        await recordInventoryChange(trx, {
          bookId: item.book_id, before, after, reason: "Hủy đơn và hoàn kho",
          orderId: order.id, userId: req.session.user.id
        });
      }
    }
    await trx("order_status_histories").insert({
      order_id: order.id,
      changed_by_user_id: req.session.user.id,
      previous_status: order.status,
      new_status: nextStatus,
      note: nextStatus === "cancelled" ? "Đơn hàng bị hủy bởi quản trị viên" : null
    });
  });
  const updatedOrder = await db("orders").where({ id: order.id }).first();
  const adminCancelledItems = nextStatus === "cancelled"
    ? await db("order_items").leftJoin("books", "order_items.book_id", "books.id").where({ "order_items.order_id": order.id }).select("order_items.quantity", "books.isbn")
    : [];
  void sqlSync.syncOrderStatusChange({
    orderCode: order.id,
    fromStatus: order.status,
    toStatus: nextStatus,
    changedByEmail: req.session.user.email,
    items: adminCancelledItems
  });
  const event = { id: order.id, status: nextStatus };
  io.to("admins").emit("order:status", event);
  io.to(order.user_id ? `user:${order.user_id}` : `session:${order.session_id}`).emit("order:status", event);
  res.json({ order: { id: updatedOrder.id, status: updatedOrder.status, updatedAt: updatedOrder.updated_at } });
}));

app.get("/api/admin/customers", requireAdmin, asyncRoute(async (_req, res) => {
  const users = await db("users").leftJoin("orders", "users.id", "orders.user_id")
    .select(
      "users.id", "users.name", "users.email", "users.phone",
      db.raw("COUNT(orders.id) as order_count"),
      db.raw("COALESCE(SUM(CASE WHEN orders.status != 'cancelled' THEN orders.total_amount ELSE 0 END), 0) as total_spent")
    )
    .groupBy("users.id", "users.name", "users.email", "users.phone")
    .orderBy("users.created_at", "desc");
  res.json({ customers: users.map(user => ({ id: user.id, name: user.name, email: user.email, phone: user.phone || "", orders: Number(user.order_count), total: Number(user.total_spent) })) });
}));

app.get("/api/admin/categories", requireAdmin, asyncRoute(async (_req, res) => {
  const categories = await db("categories").leftJoin("books", function joinBooks() {
    this.on("categories.id", "=", "books.category_id").andOn("books.status", "=", db.raw("?", ["active"]));
  }).select("categories.id", "categories.name", "categories.slug", "categories.description", "categories.is_active")
    .count({ book_count: "books.id" }).groupBy("categories.id", "categories.name", "categories.slug", "categories.is_active")
    .orderBy("categories.name");
  res.json({ categories: categories.map(item => ({ id: item.id, name: item.name, slug: item.slug, description: item.description || "", active: Boolean(item.is_active), books: Number(item.book_count) })) });
}));

app.post("/api/admin/categories", requireAdmin, asyncRoute(async (req, res) => {
  const name = validateString(req.body.name, "Tên danh mục", 2, 100);
  const slug = slugify(name);
  if (await db("categories").where({ slug }).first("id")) throw new ApiError(409, "Danh mục này đã tồn tại.", "CATEGORY_EXISTS");
  const desc = String(req.body.description || "").trim().slice(0, 2000);
  const id = await db("categories").insert({ name, slug, description: desc });
  void sqlSync.syncCategory({ name, slug, description: desc, isActive: true });
  res.status(201).json({ category: { id: id[0], name, slug } });
}));

app.patch("/api/admin/categories/:id", requireAdmin, asyncRoute(async (req, res) => {
  const category = await db("categories").where({ id: req.params.id }).first();
  if (!category) throw new ApiError(404, "Không tìm thấy danh mục.", "CATEGORY_NOT_FOUND");
  const name = req.body.name == null ? category.name : validateString(req.body.name, "Tên danh mục", 2, 100);
  const slug = slugify(name);
  const duplicate = await db("categories").where({ slug }).whereNot({ id: category.id }).first("id");
  if (duplicate) throw new ApiError(409, "Danh mục này đã tồn tại.", "CATEGORY_EXISTS");
  const active = typeof req.body.active === "boolean" ? req.body.active : Boolean(category.is_active);
  await db("categories").where({ id: category.id }).update({
    name,
    slug,
    description: req.body.description == null ? category.description : String(req.body.description).trim().slice(0, 2000),
    is_active: active
  });
  void sqlSync.syncCategory({
    name,
    slug,
    description: req.body.description == null ? category.description : String(req.body.description).trim().slice(0, 2000),
    isActive: active
  });
  res.json({ category: { id: category.id, name, slug, active } });
}));

app.get("/api/admin/authors", requireAdmin, asyncRoute(async (_req, res) => {
  const authors = await db("authors").leftJoin("books", "authors.id", "books.author_id")
    .leftJoin("publishers", "books.publisher_id", "publishers.id")
    .select("authors.id", "authors.name", "publishers.name as publisher_name")
    .countDistinct({ book_count: "books.id" }).groupBy("authors.id", "authors.name", "publishers.name").orderBy("authors.name");
  res.json({ authors: authors.map(item => ({ author: item.name, publisher: item.publisher_name || "Đang cập nhật", books: Number(item.book_count) })) });
}));

app.get("/api/admin/vouchers", requireAdmin, asyncRoute(async (_req, res) => {
  const vouchers = await db("vouchers").select("*").orderBy("code");
  res.json({ vouchers: vouchers.map(item => ({
    code: item.code, type: item.discount_type, value: Number(item.discount_value),
    maxDiscount: item.max_discount == null ? null : Number(item.max_discount),
    minimum: Number(item.min_order_value), limit: item.usage_limit == null ? null : Number(item.usage_limit),
    used: Number(item.used_count), active: Boolean(item.is_active), expiresAt: item.expires_at
  })) });
}));

app.post("/api/admin/vouchers", requireAdmin, asyncRoute(async (req, res) => {
  const code = validateString(req.body.code, "Mã ưu đãi", 3, 50).toUpperCase();
  const type = req.body.type;
  const discountValue = Number(req.body.value);
  const minOrder = Number(req.body.minimum || 0);
  const maxDiscount = req.body.maxDiscount === "" || req.body.maxDiscount == null ? null : Number(req.body.maxDiscount);
  const usageLimit = req.body.limit === "" || req.body.limit == null ? null : Number(req.body.limit);
  const expiryIsValid = !req.body.expiresAt || (
    /^\d{4}-\d{2}-\d{2}$/.test(req.body.expiresAt) &&
    !Number.isNaN(Date.parse(`${req.body.expiresAt}T00:00:00Z`)) &&
    new Date(`${req.body.expiresAt}T00:00:00Z`).toISOString().slice(0, 10) === req.body.expiresAt
  );
  const expiresAt = req.body.expiresAt && expiryIsValid
    ? new Date(`${req.body.expiresAt}T23:59:59.999Z`)
    : null;
  if (!/^[A-Z0-9_-]+$/.test(code) || !["fixed", "percentage"].includes(type) || !Number.isFinite(discountValue) || discountValue <= 0 ||
      (type === "percentage" && discountValue > 100) || !Number.isFinite(minOrder) || minOrder < 0 ||
      (maxDiscount !== null && (!Number.isFinite(maxDiscount) || maxDiscount < 0)) ||
      (usageLimit !== null && (!Number.isInteger(usageLimit) || usageLimit < 1)) ||
      !expiryIsValid) {
    throw new ApiError(400, "Thông tin voucher không hợp lệ.", "VALIDATION_ERROR");
  }
  const exists = await db("vouchers").where({ code }).first("code");
  if (exists) throw new ApiError(409, "Mã voucher đã tồn tại.", "VOUCHER_EXISTS");
  await db("vouchers").insert({
    code,
    discount_type: type,
    discount_value: discountValue,
    max_discount: type === "fixed" ? null : maxDiscount,
    min_order_value: minOrder,
    usage_limit: usageLimit,
    expires_at: expiresAt,
    is_active: true
  });
  void sqlSync.syncVoucher({
    code,
    discountType: type,
    discountValue,
    minOrder,
    usageLimit,
    expiresAt,
    isActive: true
  });
  res.status(201).json({ code });
}));

app.patch("/api/admin/vouchers/:code", requireAdmin, asyncRoute(async (req, res) => {
  const code = validateString(req.params.code, "Mã ưu đãi", 3, 50).toUpperCase();
  const voucher = await db("vouchers").where({ code }).first();
  if (!voucher) throw new ApiError(404, "Không tìm thấy voucher.", "VOUCHER_NOT_FOUND");
  const type = req.body.type ?? voucher.discount_type;
  const value = req.body.value == null ? Number(voucher.discount_value) : Number(req.body.value);
  const minimum = req.body.minimum == null ? Number(voucher.min_order_value) : Number(req.body.minimum);
  const maxDiscount = req.body.maxDiscount === undefined
    ? (voucher.max_discount == null ? null : Number(voucher.max_discount))
    : req.body.maxDiscount === "" || req.body.maxDiscount === null ? null : Number(req.body.maxDiscount);
  const usageLimit = req.body.limit === undefined
    ? (voucher.usage_limit == null ? null : Number(voucher.usage_limit))
    : req.body.limit === "" || req.body.limit === null ? null : Number(req.body.limit);
  const updatesExpiry = Object.prototype.hasOwnProperty.call(req.body, "expiresAt");
  const expiresAtValue = updatesExpiry ? req.body.expiresAt : voucher.expires_at;
  const expiryIsValid = !updatesExpiry || !expiresAtValue || (
    typeof expiresAtValue === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(expiresAtValue) &&
    !Number.isNaN(Date.parse(`${expiresAtValue}T00:00:00Z`)) &&
    new Date(`${expiresAtValue}T00:00:00Z`).toISOString().slice(0, 10) === expiresAtValue
  );
  const expiresAt = !updatesExpiry
    ? voucher.expires_at
    : !expiresAtValue
      ? null
      : new Date(`${expiresAtValue}T23:59:59.999Z`);
  if (!["fixed", "percentage"].includes(type) || !Number.isFinite(value) || value <= 0 ||
      (type === "percentage" && value > 100) || !Number.isFinite(minimum) || minimum < 0 ||
      (maxDiscount !== null && (!Number.isFinite(maxDiscount) || maxDiscount < 0)) ||
      (usageLimit !== null && (!Number.isInteger(usageLimit) || usageLimit < Number(voucher.used_count))) ||
      !expiryIsValid) {
    throw new ApiError(400, "Thông tin voucher không hợp lệ.", "VALIDATION_ERROR");
  }
  const active = typeof req.body.active === "boolean" ? req.body.active : Boolean(voucher.is_active);
  await db("vouchers").where({ code }).update({
    discount_type: type,
    discount_value: value,
    max_discount: type === "fixed" ? null : maxDiscount,
    min_order_value: minimum,
    usage_limit: usageLimit,
    expires_at: expiresAt,
    is_active: active
  });
  void sqlSync.syncVoucher({
    code,
    discountType: type,
    discountValue: value,
    minOrder: minimum,
    usageLimit,
    expiresAt,
    isActive: active
  });
  res.json({ code, active });
}));

app.get("/api/admin/reports", requireAdmin, asyncRoute(async (_req, res) => {
  const rows = await db("reports").leftJoin("users", "reports.user_id", "users.id")
    .select("reports.*", "users.name as customer_name", "users.email as customer_email")
    .orderBy("reports.created_at", "desc");
  res.json({ reports: rows.map(item => ({
    id: item.id, orderId: item.order_id, type: item.issue_type, description: item.description,
    status: item.status, createdAt: item.created_at, customer: item.customer_name || item.customer_email || "Khách vãng lai"
  })) });
}));

app.patch("/api/admin/reports/:id", requireAdmin, asyncRoute(async (req, res) => {
  const status = req.body.status;
  if (!["pending", "resolved"].includes(status)) throw new ApiError(400, "Trạng thái báo cáo không hợp lệ.", "INVALID_REPORT_STATUS");
  const updated = await db("reports").where({ id: req.params.id }).update({ status, updated_at: new Date() });
  if (!updated) throw new ApiError(404, "Không tìm thấy báo cáo.", "REPORT_NOT_FOUND");
  res.json({ success: true });
}));

app.get("/api/admin/analytics", requireAdmin, asyncRoute(async (req, res) => {
  const endDate = req.query.to || new Date().toISOString().slice(0, 10);
  const defaultStart = new Date();
  defaultStart.setUTCDate(defaultStart.getUTCDate() - 29);
  const startDate = req.query.from || defaultStart.toISOString().slice(0, 10);
  const validDate = value => /^\d{4}-\d{2}-\d{2}$/.test(value)
    && !Number.isNaN(Date.parse(`${value}T00:00:00Z`))
    && new Date(`${value}T00:00:00Z`).toISOString().slice(0, 10) === value;
  if (!validDate(startDate) || !validDate(endDate) || startDate > endDate) {
    throw new ApiError(400, "Khoảng ngày thống kê không hợp lệ.", "INVALID_DATE_RANGE");
  }
  const inRange = query => query
    .whereRaw("DATE(orders.created_at) >= ?", [startDate])
    .whereRaw("DATE(orders.created_at) <= ?", [endDate]);
  const [orders, books, dailyRevenue, categories] = await Promise.all([
    inRange(db("orders")).select("id", "status", "total_amount"),
    inRange(db("order_items").join("orders", "order_items.order_id", "orders.id"))
      .where("orders.status", "completed")
      .select("order_items.book_title")
      .sum({ quantity: "order_items.quantity" })
      .groupBy("order_items.book_id", "order_items.book_title"),
    inRange(db("orders").where("orders.status", "completed"))
      .select(db.raw("DATE(orders.created_at) as date"))
      .sum({ revenue: "orders.total_amount" })
      .groupByRaw("DATE(orders.created_at)")
      .orderBy("date"),
    inRange(db("order_items").join("orders", "order_items.order_id", "orders.id")
      .join("books", "order_items.book_id", "books.id")
      .leftJoin("categories", "books.category_id", "categories.id"))
      .where("orders.status", "completed")
      .select(db.raw("COALESCE(categories.name, 'Khác') as category"))
      .sum({ quantity: "order_items.quantity" })
      .groupBy("categories.name")
      .orderBy("quantity", "desc")
  ]);
  const totalRevenue = orders.filter(order => order.status === "completed").reduce((sum, order) => sum + Number(order.total_amount), 0);
  const sold = books.reduce((sum, item) => sum + Number(item.quantity), 0);
  res.json({
    from: startDate,
    to: endDate,
    totalRevenue,
    completedOrders: orders.filter(order => order.status === "completed").length,
    soldBooks: sold,
    dailyRevenue: dailyRevenue.map(item => ({ date: item.date, revenue: Number(item.revenue) })),
    categories: categories.map(item => ({ name: item.category, quantity: Number(item.quantity) })),
    bestsellers: books.map(item => ({ title: item.book_title, quantity: Number(item.quantity) })).sort((a, b) => b.quantity - a.quantity)
  });
}));

app.get("/api/admin/summary", requireAdmin, asyncRoute(async (_req, res) => {
  const [bookCount, orderRows, customerCount, lowStock, incidents, soldBooks] = await Promise.all([
    db("books").where({ status: "active" }).count({ count: "*" }).first(),
    db("orders").select("status", "total_amount"),
    db("users").where({ role: "customer" }).count({ count: "*" }).first(),
    db("books").where({ status: "active" }).where("stock_quantity", "<", 5).count({ count: "*" }).first(),
    db("reports").where({ status: "pending" }).count({ count: "*" }).first(),
    db("order_items").join("orders", "order_items.order_id", "orders.id")
      .where("orders.status", "completed").sum({ count: "order_items.quantity" }).first()
  ]);
  const orders = orderRows.length;
  res.json({
    revenue: orderRows.filter(order => order.status === "completed").reduce((sum, order) => sum + Number(order.total_amount), 0),
    completedOrders: orderRows.filter(order => order.status === "completed").length,
    soldBooks: Number(soldBooks.count || 0),
    orders,
    pendingOrders: orderRows.filter(order => order.status === "pending").length,
    customers: Number(customerCount.count),
    books: Number(bookCount.count),
    lowStock: Number(lowStock.count),
    pendingReports: Number(incidents.count)
  });
}));

io.on("connection", socket => {
  const currentSession = socket.request.session;
  if (!currentSession) return socket.disconnect(true);
  if (currentSession.user?.role === "admin") socket.join("admins");
  if (currentSession.user) socket.join(`user:${currentSession.user.id}`);
  else socket.join(`session:${socket.request.sessionID}`);
});

app.use((_req, res) => res.status(404).json({ error: "Không tìm thấy đường dẫn." }));

app.use((error, req, res, _next) => {
  if (res.headersSent) return;
  if (error.code === "SQLITE_CONSTRAINT_UNIQUE" || error.code === "ER_DUP_ENTRY" || error.errno === 1062) {
    return res.status(409).json({ error: "Thông tin này đã tồn tại.", code: "DUPLICATE_VALUE" });
  }
  const status = Number(error.status) || 500;
  if (status >= 500) console.error("Yêu cầu thất bại:", error);
  const message = status >= 500 ? "Đã có lỗi xảy ra trên máy chủ. Vui lòng thử lại sau." : error.message;
  res.status(status).json({ error: message, ...(error.code ? { code: error.code } : {}) });
});

async function seedAdminFromEnvironment() {
  const email = (process.env.ADMIN_EMAIL || "admin@bookstore.vn").trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || "Admin@123456";
  const name = process.env.ADMIN_NAME?.trim() || "Quản trị viên BOOKSTORE";

  const adminExists = await db("users").where({ email }).first("id");
  if (!adminExists) {
    await db("users").insert({
      name,
      email,
      password_hash: await bcrypt.hash(password, 12),
      role: "admin"
    });
    console.log(`Created default administrator account: ${email}`);
  }

  // Seed demo customer account for immediate testing
  const demoEmail = (process.env.DEMO_USER_EMAIL || "khachhang@bookstore.vn").trim().toLowerCase();
  const demoPassword = process.env.DEMO_USER_PASSWORD || "Customer@123";
  const demoName = process.env.DEMO_USER_NAME || "Nguyễn Văn An";
  const demoPhone = process.env.DEMO_USER_PHONE || "0912345678";

  const customerExists = await db("users").where({ email: demoEmail }).first("id");
  if (!customerExists) {
    await db("users").insert({
      name: demoName,
      email: demoEmail,
      phone: demoPhone,
      password_hash: await bcrypt.hash(demoPassword, 12),
      role: "customer"
    });
    console.log(`Created default demo customer account: ${demoEmail}`);
  }
}

async function start() {
  await initializeDatabase();
  await sessionStore.ready;
  await seedAdminFromEnvironment();
  void sqlSync.syncInitialData(db);
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(PORT, () => {
      server.removeListener("error", reject);
      resolve();
    });
  });
  console.log(`BOOKSTORE – NHÀ SÁCH ONLINE is ready at http://localhost:${PORT} (database: ${client}).`);
}

async function shutdown(signal) {
  console.log(`${signal} received. Shutting down gracefully.`);
  io.close();
  server.close(async () => {
    try {
      await db.destroy();
    } finally {
      process.exit(0);
    }
  });
}

if (require.main === module) {
  start().catch(async error => {
    console.error("Unable to start BOOKSTORE:", error);
    await db.destroy().catch(() => {});
    process.exitCode = 1;
  });
  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
}

module.exports = { app, server, io, start, ApiError };
