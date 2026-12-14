"use strict";

const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { execFile } = require("node:child_process");

const SQLSERVER_SYNC_ENABLED = String(process.env.SQLSERVER_SYNC || "true").toLowerCase() === "true";
const SQLSERVER_SERVER = process.env.SQLSERVER_SERVER || "DUNGHTTD01570\\SQLEXPRESS";
const SQLSERVER_DATABASE = process.env.SQLSERVER_DATABASE || "BookstoreDB";
const SQLCMD_PATH = process.env.SQLCMD_PATH || "C:\\Program Files\\Microsoft SQL Server\\Client SDK\\ODBC\\170\\Tools\\Binn\\SQLCMD.EXE";

let queue = Promise.resolve();

function slugify(value) {
  return String(value || "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[đĐ]/g, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "item";
}

function sqlNStr(val) {
  if (val === null || val === undefined || val === "") return "NULL";
  return `N'${String(val).replace(/'/g, "''")}'`;
}

function sqlVStr(val) {
  if (val === null || val === undefined || val === "") return "NULL";
  return `'${String(val).replace(/'/g, "''")}'`;
}

function sqlNum(val, fallback = 0) {
  const n = Number(val);
  return Number.isFinite(n) ? String(n) : String(fallback);
}

function sqlIntOrNull(val) {
  if (val === null || val === undefined || val === "") return "NULL";
  const n = parseInt(val, 10);
  return Number.isFinite(n) ? String(n) : "NULL";
}

function sqlDateOrNull(val) {
  if (!val) return "NULL";
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return "NULL";
  return `'${d.toISOString().slice(0, 19).replace("T", " ")}'`;
}

function execSqlBatch(sqlText) {
  if (!SQLSERVER_SYNC_ENABLED || !sqlText || !sqlText.trim()) return Promise.resolve();
  if (!fs.existsSync(SQLCMD_PATH)) return Promise.resolve();

  queue = queue.then(() => new Promise(resolve => {
    const tmpFile = path.join(os.tmpdir(), `bs_sync_${Date.now()}_${Math.random().toString(36).slice(2, 8)}.sql`);
    const fullSql = `SET ANSI_NULLS ON;\nSET QUOTED_IDENTIFIER ON;\nDECLARE @syncCatId INT, @syncPubId INT, @syncAuthId INT, @syncBookId INT;\n${sqlText}\n`;
    fs.writeFileSync(tmpFile, "\uFEFF" + fullSql, "utf8");

    execFile(
      SQLCMD_PATH,
      ["-S", SQLSERVER_SERVER, "-d", SQLSERVER_DATABASE, "-E", "-f", "65001", "-b", "-i", tmpFile],
      { timeout: 15000 },
      (err, stdout, stderr) => {
        try { fs.unlinkSync(tmpFile); } catch (_) {}
        if (err) {
          console.error("[SQLServer Sync Error]:", (stdout || stderr || err.message).trim());
        }
        resolve();
      }
    );
  }));
  return queue;
}

function buildUpsertCategorySql({ name, slug, description, isActive = true }) {
  const catSlug = slug || slugify(name);
  return `
IF EXISTS (SELECT 1 FROM categories WHERE slug = ${sqlVStr(catSlug)})
  UPDATE categories SET name = ${sqlNStr(name)}, description = ${sqlNStr(description)}, is_active = ${isActive ? 1 : 0} WHERE slug = ${sqlVStr(catSlug)};
ELSE
  INSERT INTO categories (name, slug, description, is_active) VALUES (${sqlNStr(name)}, ${sqlVStr(catSlug)}, ${sqlNStr(description)}, ${isActive ? 1 : 0});
`;
}

function buildUpsertBookSql(book) {
  const catName = book.category || "Tổng hợp";
  const catSlug = slugify(catName);
  const pubName = book.publisher || "NXB BOOKSTORE";
  const authorName = book.author || "Nhiều tác giả";
  const idSuffix = String(book.id || "").replace(/[^a-zA-Z0-9]/g, "").slice(-10) || Math.random().toString(36).slice(2, 8);
  const bookSlug = `${slugify(book.title)}-${idSuffix}`;
  const isbn = (book.isbn && String(book.isbn).trim()) ? String(book.isbn).trim() : `ISBN-${idSuffix.toUpperCase()}`;
  const status = book.active === false || book.status === "inactive" || book.status === "hidden" ? "hidden" : "active";

  return `
IF NOT EXISTS (SELECT 1 FROM categories WHERE slug = ${sqlVStr(catSlug)})
  INSERT INTO categories (name, slug, is_active) VALUES (${sqlNStr(catName)}, ${sqlVStr(catSlug)}, 1);

IF NOT EXISTS (SELECT 1 FROM publishers WHERE name = ${sqlNStr(pubName)})
  INSERT INTO publishers (name) VALUES (${sqlNStr(pubName)});

IF NOT EXISTS (SELECT 1 FROM authors WHERE name = ${sqlNStr(authorName)})
  INSERT INTO authors (name) VALUES (${sqlNStr(authorName)});

SET @syncCatId = (SELECT TOP 1 id FROM categories WHERE slug = ${sqlVStr(catSlug)});
SET @syncPubId = (SELECT TOP 1 id FROM publishers WHERE name = ${sqlNStr(pubName)});
SET @syncAuthId = (SELECT TOP 1 id FROM authors WHERE name = ${sqlNStr(authorName)});

IF EXISTS (SELECT 1 FROM books WHERE isbn = ${sqlVStr(isbn)} OR slug = ${sqlVStr(bookSlug)})
BEGIN
  UPDATE books SET
    category_id = @syncCatId,
    publisher_id = @syncPubId,
    title = ${sqlNStr(book.title)},
    description = ${sqlNStr(book.description || "")},
    price = ${sqlNum(book.price, 0)},
    cover_image_url = ${sqlVStr(book.coverImageUrl || book.cover_image_url || null)},
    stock_qty = ${sqlIntOrNull(book.stock ?? book.stock_quantity ?? 0)},
    status = ${sqlVStr(status)},
    updated_at = GETDATE()
  WHERE isbn = ${sqlVStr(isbn)} OR slug = ${sqlVStr(bookSlug)};
END
ELSE
BEGIN
  INSERT INTO books (category_id, publisher_id, title, slug, isbn, description, price, cover_image_url, stock_qty, status)
  VALUES (
    @syncCatId,
    @syncPubId,
    ${sqlNStr(book.title)},
    ${sqlVStr(bookSlug)},
    ${sqlVStr(isbn)},
    ${sqlNStr(book.description || "")},
    ${sqlNum(book.price, 0)},
    ${sqlVStr(book.coverImageUrl || book.cover_image_url || null)},
    ${sqlIntOrNull(book.stock ?? book.stock_quantity ?? 0)},
    ${sqlVStr(status)}
  );
END

SET @syncBookId = (SELECT TOP 1 id FROM books WHERE isbn = ${sqlVStr(isbn)} OR slug = ${sqlVStr(bookSlug)});
IF @syncBookId IS NOT NULL AND @syncAuthId IS NOT NULL
BEGIN
  IF NOT EXISTS (SELECT 1 FROM book_authors WHERE book_id = @syncBookId AND author_id = @syncAuthId)
    INSERT INTO book_authors (book_id, author_id, author_order) VALUES (@syncBookId, @syncAuthId, 1);
END
`;
}

async function syncInitialData(db) {
  if (!SQLSERVER_SYNC_ENABLED) return;
  try {
    const [categories, books, users, vouchers] = await Promise.all([
      db("categories").select("*"),
      db("books")
        .leftJoin("categories", "books.category_id", "categories.id")
        .leftJoin("authors", "books.author_id", "authors.id")
        .leftJoin("publishers", "books.publisher_id", "publishers.id")
        .select(
          "books.*",
          "categories.name as category",
          "authors.name as author",
          "publishers.name as publisher"
        ),
      db("users").select("email", "password_hash", "name", "phone", "role"),
      db("vouchers").select("*")
    ]);

    let sql = "DECLARE @uid INT;\n";
    for (const c of categories) {
      sql += buildUpsertCategorySql({
        name: c.name,
        slug: c.slug,
        description: c.description,
        isActive: Boolean(c.is_active)
      });
    }
    for (const u of users) {
      const role = u.role === "admin" ? "admin" : "customer";
      sql += `
IF EXISTS (SELECT 1 FROM users WHERE email = ${sqlVStr(u.email)})
  UPDATE users SET full_name = ${sqlNStr(u.name)}, phone = ${sqlVStr(u.phone || null)}, updated_at = GETDATE() WHERE email = ${sqlVStr(u.email)};
ELSE
BEGIN
  INSERT INTO users (email, password_hash, full_name, phone, role, status)
  VALUES (${sqlVStr(u.email)}, ${sqlVStr(u.password_hash)}, ${sqlNStr(u.name)}, ${sqlVStr(u.phone || null)}, ${sqlVStr(role)}, 'active');
  SET @uid = SCOPE_IDENTITY();
  INSERT INTO carts (user_id) VALUES (@uid);
END
`;
    }
    for (const v of vouchers) {
      const dType = v.discount_type === "fixed" ? "fixed" : "percentage";
      sql += `
IF EXISTS (SELECT 1 FROM vouchers WHERE code = ${sqlVStr(v.code)})
  UPDATE vouchers SET discount_type = ${sqlVStr(dType)}, discount_value = ${sqlNum(v.discount_value)}, min_order = ${sqlNum(v.min_order_value, 0)}, usage_limit = ${sqlIntOrNull(v.usage_limit)}, expires_at = ${sqlDateOrNull(v.expires_at)}, is_active = ${v.is_active ? 1 : 0} WHERE code = ${sqlVStr(v.code)};
ELSE
  INSERT INTO vouchers (code, discount_type, discount_value, min_order, usage_limit, per_user_limit, expires_at, is_active)
  VALUES (${sqlVStr(v.code)}, ${sqlVStr(dType)}, ${sqlNum(v.discount_value)}, ${sqlNum(v.min_order_value, 0)}, ${sqlIntOrNull(v.usage_limit)}, 10, ${sqlDateOrNull(v.expires_at)}, ${v.is_active ? 1 : 0});
`;
    }
    for (const b of books) {
      sql += buildUpsertBookSql(b);
    }

    await execSqlBatch(sql);
    console.log(`[SQLServer Sync] Synced ${categories.length} categories, ${books.length} books, ${users.length} users, ${vouchers.length} vouchers to ${SQLSERVER_SERVER}/${SQLSERVER_DATABASE}`);
  } catch (err) {
    console.error("[SQLServer Sync] Initial sync failed:", err.message);
  }
}

function syncRegisterUser({ email, passwordHash, fullName, phone, role = "customer" }) {
  const sql = `
IF NOT EXISTS (SELECT 1 FROM users WHERE email = ${sqlVStr(email)})
BEGIN
  INSERT INTO users (email, password_hash, full_name, phone, role, status)
  VALUES (${sqlVStr(email)}, ${sqlVStr(passwordHash)}, ${sqlNStr(fullName)}, ${sqlVStr(phone || null)}, ${sqlVStr(role)}, 'active');
  DECLARE @uid INT = SCOPE_IDENTITY();
  IF NOT EXISTS (SELECT 1 FROM carts WHERE user_id = @uid)
    INSERT INTO carts (user_id) VALUES (@uid);
END
`;
  return execSqlBatch(sql);
}

function syncProfileUpdate({ email, fullName, phone, passwordHash }) {
  const passClause = passwordHash ? `, password_hash = ${sqlVStr(passwordHash)}` : "";
  const sql = `
UPDATE users SET full_name = ${sqlNStr(fullName)}, phone = ${sqlVStr(phone || null)}${passClause}, updated_at = GETDATE()
WHERE email = ${sqlVStr(email)};
`;
  return execSqlBatch(sql);
}

function syncAddressAdd({ email, recipientName, phone, address, isDefault }) {
  const sql = `
DECLARE @uid INT = (SELECT TOP 1 id FROM users WHERE email = ${sqlVStr(email)});
IF @uid IS NOT NULL
BEGIN
  ${isDefault ? "UPDATE addresses SET is_default = 0 WHERE user_id = @uid;" : ""}
  INSERT INTO addresses (user_id, recipient_name, phone, street, ward, province, is_default)
  VALUES (@uid, ${sqlNStr(recipientName)}, ${sqlVStr(phone)}, ${sqlNStr(address)}, N'-', N'Việt Nam', ${isDefault ? 1 : 0});
END
`;
  return execSqlBatch(sql);
}

function syncCartItems({ email, items }) {
  if (!email) return Promise.resolve();
  let sql = `
DECLARE @uid INT = (SELECT TOP 1 id FROM users WHERE email = ${sqlVStr(email)});
IF @uid IS NOT NULL
BEGIN
  DECLARE @cid INT = (SELECT TOP 1 id FROM carts WHERE user_id = @uid);
  IF @cid IS NULL
  BEGIN
    INSERT INTO carts (user_id) VALUES (@uid);
    SET @cid = SCOPE_IDENTITY();
  END
  DELETE FROM cart_items WHERE cart_id = @cid;
`;
  for (const item of items) {
    const isbn = item.book?.isbn;
    if (!isbn) continue;
    const bSlug = slugify(item.book?.title || "book") + "-" + String(item.book?.id || "").slice(-6);
    sql += `
  DECLARE @bid_${item.quantity} INT = (SELECT TOP 1 id FROM books WHERE isbn = ${sqlVStr(isbn)});
  IF @bid_${item.quantity} IS NOT NULL
    INSERT INTO cart_items (cart_id, book_id, book_title, book_slug, book_isbn, author_name, publisher_name, cover_image_url, format_type, unit_price, quantity)
    VALUES (@cid, @bid_${item.quantity}, ${sqlNStr(item.book.title)}, ${sqlVStr(bSlug)}, ${sqlVStr(isbn)}, ${sqlNStr(item.book.author || "Nhiều tác giả")}, ${sqlNStr(item.book.publisher || "NXB BOOKSTORE")}, ${sqlVStr(item.book.coverImageUrl || null)}, N'Bìa mềm', ${sqlNum(item.book.price, 0)}, ${sqlIntOrNull(item.quantity)});
`;
  }
  sql += "\nEND\n";
  return execSqlBatch(sql);
}

function syncOrderCreated({ order, userEmail, items, voucherCode }) {
  const effectiveEmail = userEmail || "guest@bookstore.vn";
  const payMethod = order.payment_method === "mock_payment" ? "mock_payment" : "cod";
  const payStatus = payMethod === "mock_payment" ? "paid" : "pending";
  const txnRef = payMethod === "mock_payment" ? `TXN-${order.id}` : null;
  const amount = Math.max(1, Number(order.total_amount || 1));

  let sql = `
IF NOT EXISTS (SELECT 1 FROM users WHERE email = ${sqlVStr(effectiveEmail)})
BEGIN
  INSERT INTO users (email, password_hash, full_name, phone, role, status)
  VALUES (${sqlVStr(effectiveEmail)}, 'guest', ${sqlNStr(order.customer_name)}, ${sqlVStr(order.customer_phone)}, 'customer', 'active');
  DECLARE @gid INT = SCOPE_IDENTITY();
  INSERT INTO carts (user_id) VALUES (@gid);
END

DECLARE @uid INT = (SELECT TOP 1 id FROM users WHERE email = ${sqlVStr(effectiveEmail)});
DECLARE @vid INT = ${voucherCode ? `(SELECT TOP 1 id FROM vouchers WHERE code = ${sqlVStr(voucherCode)})` : "NULL"};

IF NOT EXISTS (SELECT 1 FROM orders WHERE order_code = ${sqlVStr(order.id)})
BEGIN
  INSERT INTO orders (order_code, user_id, voucher_id, address_id, status, subtotal, discount_amount, shipping_fee, ship_name, ship_phone, ship_address, ship_ward, ship_province, note)
  VALUES (
    ${sqlVStr(order.id)},
    @uid,
    @vid,
    NULL,
    'pending',
    ${sqlNum(order.subtotal)},
    ${sqlNum(order.discount_amount, 0)},
    ${sqlNum(order.shipping_amount, 0)},
    ${sqlNStr(order.customer_name)},
    ${sqlVStr(order.customer_phone)},
    ${sqlNStr(order.shipping_address)},
    N'-',
    N'Việt Nam',
    ${sqlNStr(order.note || null)}
  );
  DECLARE @oid INT = SCOPE_IDENTITY();

  INSERT INTO order_status_histories (order_id, changed_by, from_status, to_status)
  VALUES (@oid, @uid, NULL, 'pending');

  INSERT INTO payments (order_id, method, status, amount, transaction_ref, paid_at)
  VALUES (@oid, ${sqlVStr(payMethod)}, ${sqlVStr(payStatus)}, ${sqlNum(amount)}, ${sqlVStr(txnRef)}, ${payStatus === "paid" ? "GETDATE()" : "NULL"});
`;

  items.forEach((item, idx) => {
    const isbn = item.book.isbn || `ISBN-${String(item.book.id).toUpperCase().slice(0, 14)}`;
    const bSlug = slugify(item.book.title || "book") + "-" + String(item.book.id || "").slice(-6);
    sql += `
  DECLARE @bid_${idx} INT = (SELECT TOP 1 id FROM books WHERE isbn = ${sqlVStr(isbn)});
  IF @bid_${idx} IS NOT NULL
  BEGIN
    INSERT INTO order_items (order_id, book_id, book_title, book_slug, book_isbn, author_name, publisher_name, cover_image_url, format_type, unit_price, quantity)
    VALUES (@oid, @bid_${idx}, ${sqlNStr(item.book.title)}, ${sqlVStr(bSlug)}, ${sqlVStr(isbn)}, ${sqlNStr(item.book.author || "Nhiều tác giả")}, ${sqlNStr(item.book.publisher || "NXB BOOKSTORE")}, ${sqlVStr(item.book.coverImageUrl || null)}, N'Bìa mềm', ${sqlNum(item.book.price)}, ${sqlIntOrNull(item.quantity)});

    UPDATE books SET stock_qty = CASE WHEN stock_qty >= ${sqlIntOrNull(item.quantity)} THEN stock_qty - ${sqlIntOrNull(item.quantity)} ELSE 0 END, updated_at = GETDATE()
    WHERE id = @bid_${idx};
  END
`;
  });

  sql += `
  DECLARE @cid INT = (SELECT TOP 1 id FROM carts WHERE user_id = @uid);
  IF @cid IS NOT NULL DELETE FROM cart_items WHERE cart_id = @cid;
END
`;
  return execSqlBatch(sql);
}

function syncOrderStatusChange({ orderCode, fromStatus, toStatus, changedByEmail, items = [] }) {
  let sql = `
DECLARE @oid INT = (SELECT TOP 1 id FROM orders WHERE order_code = ${sqlVStr(orderCode)});
DECLARE @uid INT = ${changedByEmail ? `(SELECT TOP 1 id FROM users WHERE email = ${sqlVStr(changedByEmail)})` : "NULL"};
IF @oid IS NOT NULL
BEGIN
  UPDATE orders SET status = ${sqlVStr(toStatus)} WHERE id = @oid;
  INSERT INTO order_status_histories (order_id, changed_by, from_status, to_status)
  VALUES (@oid, @uid, ${sqlVStr(fromStatus)}, ${sqlVStr(toStatus)});
`;
  if (toStatus === "cancelled") {
    sql += `
  UPDATE payments SET status = CASE WHEN status = 'paid' THEN 'refunded' ELSE 'failed' END WHERE order_id = @oid;
`;
    items.forEach((item, idx) => {
      const isbn = item.isbn;
      if (!isbn) return;
      sql += `
  UPDATE books SET stock_qty = stock_qty + ${sqlIntOrNull(item.quantity)}, updated_at = GETDATE()
  WHERE isbn = ${sqlVStr(isbn)};
`;
    });
  }
  sql += "\nEND\n";
  return execSqlBatch(sql);
}

function syncAdminBook(book) {
  return execSqlBatch(buildUpsertBookSql(book));
}

function syncAdminBookHide(isbn) {
  if (!isbn) return Promise.resolve();
  return execSqlBatch(`UPDATE books SET status = 'hidden', updated_at = GETDATE() WHERE isbn = ${sqlVStr(isbn)};`);
}

function syncCategory(cat) {
  return execSqlBatch(buildUpsertCategorySql(cat));
}

function syncVoucher({ code, discountType, discountValue, minOrder, usageLimit, expiresAt, isActive }) {
  const dType = discountType === "fixed" ? "fixed" : "percentage";
  const sql = `
IF EXISTS (SELECT 1 FROM vouchers WHERE code = ${sqlVStr(code)})
  UPDATE vouchers SET discount_type = ${sqlVStr(dType)}, discount_value = ${sqlNum(discountValue)}, min_order = ${sqlNum(minOrder, 0)}, usage_limit = ${sqlIntOrNull(usageLimit)}, expires_at = ${sqlDateOrNull(expiresAt)}, is_active = ${isActive ? 1 : 0} WHERE code = ${sqlVStr(code)};
ELSE
  INSERT INTO vouchers (code, discount_type, discount_value, min_order, usage_limit, per_user_limit, expires_at, is_active)
  VALUES (${sqlVStr(code)}, ${sqlVStr(dType)}, ${sqlNum(discountValue)}, ${sqlNum(minOrder, 0)}, ${sqlIntOrNull(usageLimit)}, 10, ${sqlDateOrNull(expiresAt)}, ${isActive ? 1 : 0});
`;
  return execSqlBatch(sql);
}

function syncComplaint({ orderCode, issueType, description }) {
  const mappedType = ["missing", "damaged", "wrong", "late"].includes(issueType) ? issueType : "late";
  const sql = `
DECLARE @oid INT = (SELECT TOP 1 id FROM orders WHERE order_code = ${sqlVStr(orderCode)});
IF @oid IS NOT NULL
  INSERT INTO order_complaints (order_id, order_item_id, issue_type, description, status)
  VALUES (@oid, NULL, ${sqlVStr(mappedType)}, ${sqlNStr(description)}, 'pending');
`;
  return execSqlBatch(sql);
}

function syncReview({ bookIsbn, rating, comment }) {
  if (!bookIsbn) return Promise.resolve();
  const sql = `
DECLARE @oiId INT = (
  SELECT TOP 1 oi.id
  FROM order_items oi
  JOIN books b ON oi.book_id = b.id
  LEFT JOIN feedbacks f ON f.order_item_id = oi.id
  WHERE b.isbn = ${sqlVStr(bookIsbn)} AND f.id IS NULL
  ORDER BY oi.id DESC
);
IF @oiId IS NOT NULL
  INSERT INTO feedbacks (order_item_id, rating, comment) VALUES (@oiId, ${sqlIntOrNull(rating)}, ${sqlNStr(comment)});
`;
  return execSqlBatch(sql);
}

module.exports = {
  syncInitialData,
  syncRegisterUser,
  syncProfileUpdate,
  syncAddressAdd,
  syncCartItems,
  syncOrderCreated,
  syncOrderStatusChange,
  syncAdminBook,
  syncAdminBookHide,
  syncCategory,
  syncVoucher,
  syncComplaint,
  syncReview
};
