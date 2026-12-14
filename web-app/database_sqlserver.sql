-- ============================================================================
-- ONLINE BOOKSTORE - MICROSOFT SQL SERVER (T-SQL) SCHEMA
-- Idempotent | UTC (DATETIME2 + SYSUTCDATETIME) | Named Constraints | Seed Data
-- ============================================================================

SET ANSI_NULLS ON;
SET QUOTED_IDENTIFIER ON;
GO

-- ============================================================================
-- 1. BẢNG QUẢN LÝ PHIÊN BẢN MIGRATION
-- ============================================================================
IF OBJECT_ID(N'dbo.schema_migrations', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.schema_migrations (
        version         VARCHAR(50)     NOT NULL,
        description     NVARCHAR(255)   NOT NULL,
        applied_at      DATETIME2(3)    NOT NULL CONSTRAINT DF_schema_migrations_applied_at DEFAULT SYSUTCDATETIME(),
        CONSTRAINT PK_schema_migrations PRIMARY KEY CLUSTERED (version)
    );
END;
GO

-- ============================================================================
-- 2. NHÓM NGƯỜI DÙNG & ĐỊA CHỈ (USERS & ADDRESSES)
-- ============================================================================
IF OBJECT_ID(N'dbo.users', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.users (
        id              INT             IDENTITY(1,1) NOT NULL,
        email           VARCHAR(150)    NOT NULL,
        password_hash   VARCHAR(255)    NOT NULL,
        full_name       NVARCHAR(100)   NOT NULL,
        phone           VARCHAR(20)     NULL,
        role            VARCHAR(20)     NOT NULL CONSTRAINT DF_users_role DEFAULT 'customer',
        status          VARCHAR(20)     NOT NULL CONSTRAINT DF_users_status DEFAULT 'active',
        created_at      DATETIME2(3)    NOT NULL CONSTRAINT DF_users_created_at DEFAULT SYSUTCDATETIME(),
        updated_at      DATETIME2(3)    NOT NULL CONSTRAINT DF_users_updated_at DEFAULT SYSUTCDATETIME(),
        deleted_at      DATETIME2(3)    NULL,
        CONSTRAINT PK_users PRIMARY KEY CLUSTERED (id),
        CONSTRAINT UQ_users_email UNIQUE (email),
        CONSTRAINT CK_users_role CHECK (role IN ('customer', 'admin')),
        CONSTRAINT CK_users_status CHECK (status IN ('active', 'locked'))
    );
END;
GO

IF OBJECT_ID(N'dbo.addresses', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.addresses (
        id              INT             IDENTITY(1,1) NOT NULL,
        user_id         INT             NOT NULL,
        recipient_name  NVARCHAR(100)   NOT NULL,
        phone           VARCHAR(20)     NOT NULL,
        street          NVARCHAR(255)   NOT NULL,
        ward            NVARCHAR(100)   NOT NULL,
        province        NVARCHAR(100)   NOT NULL,
        is_default      BIT             NOT NULL CONSTRAINT DF_addresses_is_default DEFAULT 0,
        created_at      DATETIME2(3)    NOT NULL CONSTRAINT DF_addresses_created_at DEFAULT SYSUTCDATETIME(),
        CONSTRAINT PK_addresses PRIMARY KEY CLUSTERED (id),
        CONSTRAINT FK_addresses_users FOREIGN KEY (user_id) REFERENCES dbo.users(id) ON DELETE NO ACTION
    );
END;
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_addresses_user_id' AND object_id = OBJECT_ID(N'dbo.addresses'))
    CREATE NONCLUSTERED INDEX IX_addresses_user_id ON dbo.addresses(user_id);
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'UX_addresses_user_default' AND object_id = OBJECT_ID(N'dbo.addresses'))
    CREATE UNIQUE NONCLUSTERED INDEX UX_addresses_user_default ON dbo.addresses(user_id) WHERE is_default = 1;
GO

-- ============================================================================
-- 3. NHÓM DANH MỤC SÁCH (CATALOG: AUTHORS, CATEGORIES, PUBLISHERS, BOOKS)
-- ============================================================================
IF OBJECT_ID(N'dbo.authors', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.authors (
        id              INT             IDENTITY(1,1) NOT NULL,
        name            NVARCHAR(150)   NOT NULL,
        biography       NVARCHAR(MAX)   NULL,
        created_at      DATETIME2(3)    NOT NULL CONSTRAINT DF_authors_created_at DEFAULT SYSUTCDATETIME(),
        CONSTRAINT PK_authors PRIMARY KEY CLUSTERED (id)
    );
END;
GO

IF OBJECT_ID(N'dbo.categories', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.categories (
        id              INT             IDENTITY(1,1) NOT NULL,
        name            NVARCHAR(100)   NOT NULL,
        slug            VARCHAR(120)    NOT NULL,
        description     NVARCHAR(MAX)   NULL,
        is_active       BIT             NOT NULL CONSTRAINT DF_categories_is_active DEFAULT 1,
        created_at      DATETIME2(3)    NOT NULL CONSTRAINT DF_categories_created_at DEFAULT SYSUTCDATETIME(),
        CONSTRAINT PK_categories PRIMARY KEY CLUSTERED (id),
        CONSTRAINT UQ_categories_name UNIQUE (name),
        CONSTRAINT UQ_categories_slug UNIQUE (slug)
    );
END;
GO

IF OBJECT_ID(N'dbo.publishers', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.publishers (
        id              INT             IDENTITY(1,1) NOT NULL,
        name            NVARCHAR(150)   NOT NULL,
        address         NVARCHAR(MAX)   NULL,
        website         VARCHAR(255)    NULL,
        created_at      DATETIME2(3)    NOT NULL CONSTRAINT DF_publishers_created_at DEFAULT SYSUTCDATETIME(),
        CONSTRAINT PK_publishers PRIMARY KEY CLUSTERED (id),
        CONSTRAINT UQ_publishers_name UNIQUE (name)
    );
END;
GO

IF OBJECT_ID(N'dbo.books', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.books (
        id              INT             IDENTITY(1,1) NOT NULL,
        category_id     INT             NOT NULL,
        publisher_id    INT             NOT NULL,
        title           NVARCHAR(255)   NOT NULL,
        slug            VARCHAR(255)    NOT NULL,
        isbn            VARCHAR(20)     NOT NULL,
        format_type     NVARCHAR(50)    NOT NULL CONSTRAINT DF_books_format_type DEFAULT N'Bìa mềm',
        description     NVARCHAR(MAX)   NULL,
        price           DECIMAL(12,2)   NOT NULL,
        cover_image_url VARCHAR(500)    NULL,
        stock_qty       INT             NOT NULL CONSTRAINT DF_books_stock_qty DEFAULT 0,
        status          VARCHAR(20)     NOT NULL CONSTRAINT DF_books_status DEFAULT 'active',
        created_at      DATETIME2(3)    NOT NULL CONSTRAINT DF_books_created_at DEFAULT SYSUTCDATETIME(),
        updated_at      DATETIME2(3)    NOT NULL CONSTRAINT DF_books_updated_at DEFAULT SYSUTCDATETIME(),
        CONSTRAINT PK_books PRIMARY KEY CLUSTERED (id),
        CONSTRAINT UQ_books_slug UNIQUE (slug),
        CONSTRAINT UQ_books_isbn UNIQUE (isbn),
        CONSTRAINT CK_books_price CHECK (price >= 0),
        CONSTRAINT CK_books_stock_qty CHECK (stock_qty >= 0),
        CONSTRAINT CK_books_status CHECK (status IN ('active', 'hidden')),
        CONSTRAINT FK_books_categories FOREIGN KEY (category_id) REFERENCES dbo.categories(id) ON DELETE NO ACTION,
        CONSTRAINT FK_books_publishers FOREIGN KEY (publisher_id) REFERENCES dbo.publishers(id) ON DELETE NO ACTION
    );
END;
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_books_category_id' AND object_id = OBJECT_ID(N'dbo.books'))
    CREATE NONCLUSTERED INDEX IX_books_category_id ON dbo.books(category_id);
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_books_publisher_id' AND object_id = OBJECT_ID(N'dbo.books'))
    CREATE NONCLUSTERED INDEX IX_books_publisher_id ON dbo.books(publisher_id);
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_books_title' AND object_id = OBJECT_ID(N'dbo.books'))
    CREATE NONCLUSTERED INDEX IX_books_title ON dbo.books(title);
GO

IF OBJECT_ID(N'dbo.book_authors', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.book_authors (
        book_id         INT             NOT NULL,
        author_id       INT             NOT NULL,
        author_order    TINYINT         NOT NULL CONSTRAINT DF_book_authors_order DEFAULT 1,
        CONSTRAINT PK_book_authors PRIMARY KEY CLUSTERED (book_id, author_id),
        CONSTRAINT CK_book_authors_order CHECK (author_order > 0),
        CONSTRAINT FK_book_authors_books FOREIGN KEY (book_id) REFERENCES dbo.books(id) ON DELETE CASCADE,
        CONSTRAINT FK_book_authors_authors FOREIGN KEY (author_id) REFERENCES dbo.authors(id) ON DELETE CASCADE
    );
END;
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_book_authors_author_id' AND object_id = OBJECT_ID(N'dbo.book_authors'))
    CREATE NONCLUSTERED INDEX IX_book_authors_author_id ON dbo.book_authors(author_id);
GO

-- ============================================================================
-- 4. GIỎ HÀNG & DANH SÁCH YÊU THÍCH (PHI CHUẨN HÓA CÓ CHỦ ĐÍCH)
-- ============================================================================
IF OBJECT_ID(N'dbo.carts', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.carts (
        id              INT             IDENTITY(1,1) NOT NULL,
        user_id         INT             NOT NULL,
        updated_at      DATETIME2(3)    NOT NULL CONSTRAINT DF_carts_updated_at DEFAULT SYSUTCDATETIME(),
        CONSTRAINT PK_carts PRIMARY KEY CLUSTERED (id),
        CONSTRAINT UQ_carts_user_id UNIQUE (user_id),
        CONSTRAINT FK_carts_users FOREIGN KEY (user_id) REFERENCES dbo.users(id) ON DELETE NO ACTION
    );
END;
GO

IF OBJECT_ID(N'dbo.cart_items', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.cart_items (
        id              INT             IDENTITY(1,1) NOT NULL,
        cart_id         INT             NOT NULL,
        book_id         INT             NOT NULL,
        book_title      NVARCHAR(255)   NOT NULL,
        book_slug       VARCHAR(255)    NOT NULL,
        book_isbn       VARCHAR(20)     NOT NULL,
        author_name     NVARCHAR(150)   NOT NULL,
        publisher_name  NVARCHAR(150)   NULL,
        cover_image_url VARCHAR(500)    NULL,
        format_type     NVARCHAR(50)    NOT NULL CONSTRAINT DF_cart_items_format DEFAULT N'Bìa mềm',
        unit_price      DECIMAL(12,2)   NOT NULL,
        quantity        INT             NOT NULL,
        created_at      DATETIME2(3)    NOT NULL CONSTRAINT DF_cart_items_created_at DEFAULT SYSUTCDATETIME(),
        CONSTRAINT PK_cart_items PRIMARY KEY CLUSTERED (id),
        CONSTRAINT UQ_cart_items_cart_book UNIQUE (cart_id, book_id),
        CONSTRAINT CK_cart_items_unit_price CHECK (unit_price >= 0),
        CONSTRAINT CK_cart_items_quantity CHECK (quantity > 0),
        CONSTRAINT FK_cart_items_carts FOREIGN KEY (cart_id) REFERENCES dbo.carts(id) ON DELETE CASCADE,
        CONSTRAINT FK_cart_items_books FOREIGN KEY (book_id) REFERENCES dbo.books(id) ON DELETE NO ACTION
    );
END;
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_cart_items_cart_id' AND object_id = OBJECT_ID(N'dbo.cart_items'))
    CREATE NONCLUSTERED INDEX IX_cart_items_cart_id ON dbo.cart_items(cart_id);
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_cart_items_book_id' AND object_id = OBJECT_ID(N'dbo.cart_items'))
    CREATE NONCLUSTERED INDEX IX_cart_items_book_id ON dbo.cart_items(book_id);
GO

IF OBJECT_ID(N'dbo.wishlist_items', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.wishlist_items (
        id              INT             IDENTITY(1,1) NOT NULL,
        user_id         INT             NOT NULL,
        book_id         INT             NOT NULL,
        book_title      NVARCHAR(255)   NOT NULL,
        book_slug       VARCHAR(255)    NOT NULL,
        book_isbn       VARCHAR(20)     NOT NULL,
        author_name     NVARCHAR(150)   NOT NULL,
        publisher_name  NVARCHAR(150)   NULL,
        cover_image_url VARCHAR(500)    NULL,
        format_type     NVARCHAR(50)    NOT NULL CONSTRAINT DF_wishlist_items_format DEFAULT N'Bìa mềm',
        unit_price      DECIMAL(12,2)   NOT NULL,
        created_at      DATETIME2(3)    NOT NULL CONSTRAINT DF_wishlist_items_created_at DEFAULT SYSUTCDATETIME(),
        CONSTRAINT PK_wishlist_items PRIMARY KEY CLUSTERED (id),
        CONSTRAINT UQ_wishlist_items_user_book UNIQUE (user_id, book_id),
        CONSTRAINT CK_wishlist_items_unit_price CHECK (unit_price >= 0),
        CONSTRAINT FK_wishlist_items_users FOREIGN KEY (user_id) REFERENCES dbo.users(id) ON DELETE CASCADE,
        CONSTRAINT FK_wishlist_items_books FOREIGN KEY (book_id) REFERENCES dbo.books(id) ON DELETE NO ACTION
    );
END;
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_wishlist_items_user_id' AND object_id = OBJECT_ID(N'dbo.wishlist_items'))
    CREATE NONCLUSTERED INDEX IX_wishlist_items_user_id ON dbo.wishlist_items(user_id);
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_wishlist_items_book_id' AND object_id = OBJECT_ID(N'dbo.wishlist_items'))
    CREATE NONCLUSTERED INDEX IX_wishlist_items_book_id ON dbo.wishlist_items(book_id);
GO

-- ============================================================================
-- 5. VOUCHERS & ĐƠN HÀNG (VOUCHERS, ORDERS, ORDER_ITEMS)
-- ============================================================================
IF OBJECT_ID(N'dbo.vouchers', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.vouchers (
        id              INT             IDENTITY(1,1) NOT NULL,
        code            VARCHAR(50)     NOT NULL,
        discount_type   VARCHAR(20)     NOT NULL,
        discount_value  DECIMAL(12,2)   NOT NULL,
        min_order       DECIMAL(12,2)   NOT NULL CONSTRAINT DF_vouchers_min_order DEFAULT 0.00,
        usage_limit     INT             NULL,
        per_user_limit  INT             NOT NULL CONSTRAINT DF_vouchers_per_user_limit DEFAULT 1,
        starts_at       DATETIME2(3)    NOT NULL CONSTRAINT DF_vouchers_starts_at DEFAULT SYSUTCDATETIME(),
        expires_at      DATETIME2(3)    NULL,
        is_active       BIT             NOT NULL CONSTRAINT DF_vouchers_is_active DEFAULT 1,
        CONSTRAINT PK_vouchers PRIMARY KEY CLUSTERED (id),
        CONSTRAINT UQ_vouchers_code UNIQUE (code),
        CONSTRAINT CK_vouchers_discount_type CHECK (discount_type IN ('percentage', 'fixed')),
        CONSTRAINT CK_vouchers_discount_value CHECK (discount_value > 0),
        CONSTRAINT CK_vouchers_min_order CHECK (min_order >= 0),
        CONSTRAINT CK_vouchers_usage_limit CHECK (usage_limit IS NULL OR usage_limit > 0),
        CONSTRAINT CK_vouchers_per_user_limit CHECK (per_user_limit > 0),
        CONSTRAINT CK_vouchers_dates CHECK (expires_at IS NULL OR expires_at >= starts_at)
    );
END;
GO

IF OBJECT_ID(N'dbo.orders', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.orders (
        id              INT             IDENTITY(1,1) NOT NULL,
        order_code      VARCHAR(30)     NOT NULL,
        user_id         INT             NOT NULL,
        voucher_id      INT             NULL,
        address_id      INT             NULL,
        status          VARCHAR(20)     NOT NULL CONSTRAINT DF_orders_status DEFAULT 'pending',
        subtotal        DECIMAL(12,2)   NOT NULL,
        discount_amount DECIMAL(12,2)   NOT NULL CONSTRAINT DF_orders_discount_amount DEFAULT 0.00,
        shipping_fee    DECIMAL(12,2)   NOT NULL CONSTRAINT DF_orders_shipping_fee DEFAULT 0.00,
        final_amount    AS (subtotal - discount_amount + shipping_fee) PERSISTED,
        ship_name       NVARCHAR(100)   NOT NULL,
        ship_phone      VARCHAR(20)     NOT NULL,
        ship_address    NVARCHAR(255)   NOT NULL,
        ship_ward       NVARCHAR(100)   NOT NULL,
        ship_province   NVARCHAR(100)   NOT NULL,
        note            NVARCHAR(MAX)   NULL,
        created_at      DATETIME2(3)    NOT NULL CONSTRAINT DF_orders_created_at DEFAULT SYSUTCDATETIME(),
        CONSTRAINT PK_orders PRIMARY KEY CLUSTERED (id),
        CONSTRAINT UQ_orders_order_code UNIQUE (order_code),
        CONSTRAINT CK_orders_status CHECK (status IN ('pending', 'confirmed', 'preparing', 'delivering', 'completed', 'cancelled')),
        CONSTRAINT CK_orders_subtotal CHECK (subtotal >= 0),
        CONSTRAINT CK_orders_discount CHECK (discount_amount >= 0),
        CONSTRAINT CK_orders_shipping CHECK (shipping_fee >= 0),
        CONSTRAINT FK_orders_users FOREIGN KEY (user_id) REFERENCES dbo.users(id) ON DELETE NO ACTION,
        CONSTRAINT FK_orders_vouchers FOREIGN KEY (voucher_id) REFERENCES dbo.vouchers(id) ON DELETE NO ACTION,
        CONSTRAINT FK_orders_addresses FOREIGN KEY (address_id) REFERENCES dbo.addresses(id) ON DELETE SET NULL
    );
END;
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_orders_user_id' AND object_id = OBJECT_ID(N'dbo.orders'))
    CREATE NONCLUSTERED INDEX IX_orders_user_id ON dbo.orders(user_id);
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_orders_voucher_id' AND object_id = OBJECT_ID(N'dbo.orders'))
    CREATE NONCLUSTERED INDEX IX_orders_voucher_id ON dbo.orders(voucher_id);
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_orders_address_id' AND object_id = OBJECT_ID(N'dbo.orders'))
    CREATE NONCLUSTERED INDEX IX_orders_address_id ON dbo.orders(address_id);
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_orders_created_at' AND object_id = OBJECT_ID(N'dbo.orders'))
    CREATE NONCLUSTERED INDEX IX_orders_created_at ON dbo.orders(created_at DESC);
GO

IF OBJECT_ID(N'dbo.order_items', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.order_items (
        id              INT             IDENTITY(1,1) NOT NULL,
        order_id        INT             NOT NULL,
        book_id         INT             NOT NULL,
        book_title      NVARCHAR(255)   NOT NULL,
        book_slug       VARCHAR(255)    NOT NULL,
        book_isbn       VARCHAR(20)     NOT NULL,
        author_name     NVARCHAR(150)   NOT NULL,
        publisher_name  NVARCHAR(150)   NULL,
        cover_image_url VARCHAR(500)    NULL,
        format_type     NVARCHAR(50)    NOT NULL CONSTRAINT DF_order_items_format DEFAULT N'Bìa mềm',
        unit_price      DECIMAL(12,2)   NOT NULL,
        quantity        INT             NOT NULL,
        line_total      AS (unit_price * quantity) PERSISTED,
        CONSTRAINT PK_order_items PRIMARY KEY CLUSTERED (id),
        CONSTRAINT UQ_order_items_order_book UNIQUE (order_id, book_id),
        CONSTRAINT CK_order_items_unit_price CHECK (unit_price >= 0),
        CONSTRAINT CK_order_items_quantity CHECK (quantity > 0),
        CONSTRAINT FK_order_items_orders FOREIGN KEY (order_id) REFERENCES dbo.orders(id) ON DELETE NO ACTION,
        CONSTRAINT FK_order_items_books FOREIGN KEY (book_id) REFERENCES dbo.books(id) ON DELETE NO ACTION
    );
END;
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_order_items_order_id' AND object_id = OBJECT_ID(N'dbo.order_items'))
    CREATE NONCLUSTERED INDEX IX_order_items_order_id ON dbo.order_items(order_id);
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_order_items_book_id' AND object_id = OBJECT_ID(N'dbo.order_items'))
    CREATE NONCLUSTERED INDEX IX_order_items_book_id ON dbo.order_items(book_id);
GO

-- ============================================================================
-- 6. THANH TOÁN, LỊCH SỬ TRẠNG THÁI, KHIẾU NẠI, ĐÁNH GIÁ & CHAT HỖ TRỢ
-- ============================================================================
IF OBJECT_ID(N'dbo.payments', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.payments (
        id              INT             IDENTITY(1,1) NOT NULL,
        order_id        INT             NOT NULL,
        method          VARCHAR(20)     NOT NULL,
        status          VARCHAR(20)     NOT NULL CONSTRAINT DF_payments_status DEFAULT 'pending',
        amount          DECIMAL(12,2)   NOT NULL,
        transaction_ref VARCHAR(100)    NULL,
        paid_at         DATETIME2(3)    NULL,
        created_at      DATETIME2(3)    NOT NULL CONSTRAINT DF_payments_created_at DEFAULT SYSUTCDATETIME(),
        CONSTRAINT PK_payments PRIMARY KEY CLUSTERED (id),
        CONSTRAINT CK_payments_method CHECK (method IN ('cod', 'mock_payment')),
        CONSTRAINT CK_payments_status CHECK (status IN ('pending', 'paid', 'failed', 'refunded')),
        CONSTRAINT CK_payments_amount CHECK (amount > 0),
        CONSTRAINT FK_payments_orders FOREIGN KEY (order_id) REFERENCES dbo.orders(id) ON DELETE NO ACTION
    );
END;
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_payments_order_id' AND object_id = OBJECT_ID(N'dbo.payments'))
    CREATE NONCLUSTERED INDEX IX_payments_order_id ON dbo.payments(order_id);
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'UX_payments_transaction_ref' AND object_id = OBJECT_ID(N'dbo.payments'))
    CREATE UNIQUE NONCLUSTERED INDEX UX_payments_transaction_ref ON dbo.payments(transaction_ref) WHERE transaction_ref IS NOT NULL;
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'UX_payments_order_paid' AND object_id = OBJECT_ID(N'dbo.payments'))
    CREATE UNIQUE NONCLUSTERED INDEX UX_payments_order_paid ON dbo.payments(order_id) WHERE status = 'paid';
GO

IF OBJECT_ID(N'dbo.order_status_histories', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.order_status_histories (
        id              INT             IDENTITY(1,1) NOT NULL,
        order_id        INT             NOT NULL,
        changed_by      INT             NULL,
        from_status     VARCHAR(20)     NULL,
        to_status       VARCHAR(20)     NOT NULL,
        created_at      DATETIME2(3)    NOT NULL CONSTRAINT DF_order_status_histories_created_at DEFAULT SYSUTCDATETIME(),
        CONSTRAINT PK_order_status_histories PRIMARY KEY CLUSTERED (id),
        CONSTRAINT CK_order_status_histories_from CHECK (from_status IS NULL OR from_status IN ('pending', 'confirmed', 'preparing', 'delivering', 'completed', 'cancelled')),
        CONSTRAINT CK_order_status_histories_to CHECK (to_status IN ('pending', 'confirmed', 'preparing', 'delivering', 'completed', 'cancelled')),
        CONSTRAINT FK_order_status_histories_orders FOREIGN KEY (order_id) REFERENCES dbo.orders(id) ON DELETE NO ACTION,
        CONSTRAINT FK_order_status_histories_users FOREIGN KEY (changed_by) REFERENCES dbo.users(id) ON DELETE SET NULL
    );
END;
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_order_status_histories_order_id' AND object_id = OBJECT_ID(N'dbo.order_status_histories'))
    CREATE NONCLUSTERED INDEX IX_order_status_histories_order_id ON dbo.order_status_histories(order_id);
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_order_status_histories_changed_by' AND object_id = OBJECT_ID(N'dbo.order_status_histories'))
    CREATE NONCLUSTERED INDEX IX_order_status_histories_changed_by ON dbo.order_status_histories(changed_by);
GO

IF OBJECT_ID(N'dbo.order_complaints', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.order_complaints (
        id              INT             IDENTITY(1,1) NOT NULL,
        order_item_id   INT             NULL,
        order_id        INT             NOT NULL,
        handled_by      INT             NULL,
        issue_type      VARCHAR(20)     NOT NULL,
        description     NVARCHAR(MAX)   NOT NULL,
        status          VARCHAR(20)     NOT NULL CONSTRAINT DF_order_complaints_status DEFAULT 'pending',
        resolution_note NVARCHAR(MAX)   NULL,
        resolved_at     DATETIME2(3)    NULL,
        created_at      DATETIME2(3)    NOT NULL CONSTRAINT DF_order_complaints_created_at DEFAULT SYSUTCDATETIME(),
        CONSTRAINT PK_order_complaints PRIMARY KEY CLUSTERED (id),
        CONSTRAINT CK_order_complaints_issue_type CHECK (issue_type IN ('missing', 'damaged', 'wrong', 'late')),
        CONSTRAINT CK_order_complaints_status CHECK (status IN ('pending', 'resolved')),
        CONSTRAINT FK_order_complaints_orders FOREIGN KEY (order_id) REFERENCES dbo.orders(id) ON DELETE NO ACTION,
        CONSTRAINT FK_order_complaints_order_items FOREIGN KEY (order_item_id) REFERENCES dbo.order_items(id) ON DELETE NO ACTION,
        CONSTRAINT FK_order_complaints_users FOREIGN KEY (handled_by) REFERENCES dbo.users(id) ON DELETE SET NULL
    );
END;
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_order_complaints_order_id' AND object_id = OBJECT_ID(N'dbo.order_complaints'))
    CREATE NONCLUSTERED INDEX IX_order_complaints_order_id ON dbo.order_complaints(order_id);
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_order_complaints_order_item_id' AND object_id = OBJECT_ID(N'dbo.order_complaints'))
    CREATE NONCLUSTERED INDEX IX_order_complaints_order_item_id ON dbo.order_complaints(order_item_id);
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_order_complaints_handled_by' AND object_id = OBJECT_ID(N'dbo.order_complaints'))
    CREATE NONCLUSTERED INDEX IX_order_complaints_handled_by ON dbo.order_complaints(handled_by);
GO

IF OBJECT_ID(N'dbo.feedbacks', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.feedbacks (
        id              INT             IDENTITY(1,1) NOT NULL,
        order_item_id   INT             NOT NULL,
        rating          TINYINT         NOT NULL,
        comment         NVARCHAR(MAX)   NULL,
        created_at      DATETIME2(3)    NOT NULL CONSTRAINT DF_feedbacks_created_at DEFAULT SYSUTCDATETIME(),
        CONSTRAINT PK_feedbacks PRIMARY KEY CLUSTERED (id),
        CONSTRAINT UQ_feedbacks_order_item_id UNIQUE (order_item_id),
        CONSTRAINT CK_feedbacks_rating CHECK (rating BETWEEN 1 AND 5),
        CONSTRAINT FK_feedbacks_order_items FOREIGN KEY (order_item_id) REFERENCES dbo.order_items(id) ON DELETE NO ACTION
    );
END;
GO

IF OBJECT_ID(N'dbo.chat_messages', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.chat_messages (
        id              INT             IDENTITY(1,1) NOT NULL,
        customer_id     INT             NOT NULL,
        sender_id       INT             NOT NULL,
        content         NVARCHAR(MAX)   NOT NULL,
        is_read         BIT             NOT NULL CONSTRAINT DF_chat_messages_is_read DEFAULT 0,
        created_at      DATETIME2(3)    NOT NULL CONSTRAINT DF_chat_messages_created_at DEFAULT SYSUTCDATETIME(),
        CONSTRAINT PK_chat_messages PRIMARY KEY CLUSTERED (id),
        CONSTRAINT FK_chat_messages_customer FOREIGN KEY (customer_id) REFERENCES dbo.users(id) ON DELETE NO ACTION,
        CONSTRAINT FK_chat_messages_sender FOREIGN KEY (sender_id) REFERENCES dbo.users(id) ON DELETE NO ACTION
    );
END;
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_chat_messages_customer_id' AND object_id = OBJECT_ID(N'dbo.chat_messages'))
    CREATE NONCLUSTERED INDEX IX_chat_messages_customer_id ON dbo.chat_messages(customer_id);
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_chat_messages_sender_id' AND object_id = OBJECT_ID(N'dbo.chat_messages'))
    CREATE NONCLUSTERED INDEX IX_chat_messages_sender_id ON dbo.chat_messages(sender_id);
GO

-- ============================================================================
-- 7. SEED DATA MẪU (IDEMPOTENT - IF NOT EXISTS)
-- ============================================================================
IF NOT EXISTS (SELECT 1 FROM dbo.schema_migrations WHERE version = '20261212_0001')
BEGIN
    INSERT INTO dbo.schema_migrations (version, description)
    VALUES ('20261212_0001', N'Initial idempotent T-SQL schema with 19 tables, denormalized transaction items & UTC timestamps');
END;
GO

IF NOT EXISTS (SELECT 1 FROM dbo.categories WHERE slug = 'cong-nghe-thong-tin')
    INSERT INTO dbo.categories (name, slug, description, is_active)
    VALUES (N'Công nghệ thông tin', 'cong-nghe-thong-tin', N'Lập trình, hệ thống và AI', 1);

IF NOT EXISTS (SELECT 1 FROM dbo.categories WHERE slug = 'kinh-te')
    INSERT INTO dbo.categories (name, slug, description, is_active)
    VALUES (N'Kinh tế', 'kinh-te', N'Quản trị, đầu tư và khởi nghiệp', 1);

IF NOT EXISTS (SELECT 1 FROM dbo.categories WHERE slug = 'ky-nang-song')
    INSERT INTO dbo.categories (name, slug, description, is_active)
    VALUES (N'Kỹ năng sống', 'ky-nang-song', N'Phát triển bản thân và tư duy', 1);

IF NOT EXISTS (SELECT 1 FROM dbo.categories WHERE slug = 'van-hoc')
    INSERT INTO dbo.categories (name, slug, description, is_active)
    VALUES (N'Văn học', 'van-hoc', N'Tiểu thuyết và truyện dài', 1);
GO

IF NOT EXISTS (SELECT 1 FROM dbo.publishers WHERE name = N'NXB Thế Giới')
    INSERT INTO dbo.publishers (name, address, website)
    VALUES (N'NXB Thế Giới', N'46 Trần Hưng Đạo, Hà Nội', 'https://thegioipublishers.vn');

IF NOT EXISTS (SELECT 1 FROM dbo.publishers WHERE name = N'Nhã Nam')
    INSERT INTO dbo.publishers (name, address, website)
    VALUES (N'Nhã Nam', N'59 Đỗ Quang, Hà Nội', 'https://nhanam.vn');
GO

IF NOT EXISTS (SELECT 1 FROM dbo.authors WHERE name = N'Robert C. Martin')
    INSERT INTO dbo.authors (name, biography)
    VALUES (N'Robert C. Martin', N'Tác giả Clean Code, chuyên gia kiến trúc phần mềm.');

IF NOT EXISTS (SELECT 1 FROM dbo.authors WHERE name = N'James Clear')
    INSERT INTO dbo.authors (name, biography)
    VALUES (N'James Clear', N'Tác giả Atomic Habits.');
GO

IF NOT EXISTS (SELECT 1 FROM dbo.users WHERE email = 'admin@bookstore.vn')
BEGIN
    INSERT INTO dbo.users (email, password_hash, full_name, phone, role, status)
    VALUES ('admin@bookstore.vn', '$2b$12$RjV/tY6q.qScmqH0N8/kC.6l93d8bAkgkF4n54W403b5fB1o5z3r.', N'Quản trị viên BOOKSTORE', '0901234567', 'admin', 'active');
END;

IF NOT EXISTS (SELECT 1 FROM dbo.users WHERE email = 'khachhang@bookstore.vn')
BEGIN
    INSERT INTO dbo.users (email, password_hash, full_name, phone, role, status)
    VALUES ('khachhang@bookstore.vn', '$2b$12$f038i2Q981XwK0sR9/1OqeO3qY4v1fK1kE2n54W403b5fB1o5z3r.', N'Nguyễn Văn An', '0912345678', 'customer', 'active');
END;
GO

IF NOT EXISTS (SELECT 1 FROM dbo.vouchers WHERE code = 'BOOKSTORE10')
    INSERT INTO dbo.vouchers (code, discount_type, discount_value, min_order, usage_limit, per_user_limit, is_active)
    VALUES ('BOOKSTORE10', 'percentage', 10.00, 100000.00, 100, 2, 1);

IF NOT EXISTS (SELECT 1 FROM dbo.vouchers WHERE code = 'FREESHIP')
    INSERT INTO dbo.vouchers (code, discount_type, discount_value, min_order, usage_limit, per_user_limit, is_active)
    VALUES ('FREESHIP', 'fixed', 25000.00, 150000.00, 100, 3, 1);
GO
