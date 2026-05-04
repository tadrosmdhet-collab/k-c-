-- Provinces Table
CREATE TABLE IF NOT EXISTS provinces (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    code TEXT NOT NULL UNIQUE
);

-- Districts Table
CREATE TABLE IF NOT EXISTS districts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    province_id INTEGER,
    name TEXT NOT NULL,
    code TEXT NOT NULL UNIQUE,
    FOREIGN KEY (province_id) REFERENCES provinces(id)
);

-- Offices Table
CREATE TABLE IF NOT EXISTS offices (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    district_id INTEGER,
    name TEXT NOT NULL,
    code TEXT NOT NULL UNIQUE,
    address TEXT,
    lat REAL,
    lng REAL,
    FOREIGN KEY (district_id) REFERENCES districts(id)
);

-- Users Table
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL,
    full_name TEXT,
    role TEXT CHECK(role IN ('admin', 'employee')) DEFAULT 'employee',
    permissions TEXT -- JSON string for specific permissions
);

-- Shipment Types Table
CREATE TABLE IF NOT EXISTS shipment_types (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    is_allowed INTEGER DEFAULT 1, -- 1 for true, 0 for false
    requires_review INTEGER DEFAULT 0,
    notes TEXT
);

-- Shipment Logs Table (for security and monitoring)
CREATE TABLE IF NOT EXISTS shipment_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    shipment_type_id INTEGER,
    status TEXT, -- 'allowed', 'blocked', 'pending_review'
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (shipment_type_id) REFERENCES shipment_types(id)
);

-- Categories Table (VIP, Normal, etc.)
CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    description TEXT
);

-- Category Images Table
CREATE TABLE IF NOT EXISTS category_images (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    category_id INTEGER,
    image_url TEXT NOT NULL,
    is_main INTEGER DEFAULT 0,
    FOREIGN KEY (category_id) REFERENCES categories(id)
);

-- Training Material Table
CREATE TABLE IF NOT EXISTS training_materials (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    content TEXT,
    type TEXT CHECK(type IN ('text', 'video', 'file')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Notifications Table
CREATE TABLE IF NOT EXISTS notifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    content TEXT,
    priority TEXT CHECK(priority IN ('low', 'medium', 'high')) DEFAULT 'medium',
    status TEXT DEFAULT 'active',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Bookings Table
CREATE TABLE IF NOT EXISTS bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer_name TEXT,
    booking_date DATETIME,
    status TEXT,
    is_sandbox INTEGER DEFAULT 0, -- 1 for training mode
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Inquiries Table
CREATE TABLE IF NOT EXISTS inquiries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    type TEXT,
    content TEXT,
    assigned_to INTEGER,
    is_sandbox INTEGER DEFAULT 0,
    FOREIGN KEY (assigned_to) REFERENCES users(id)
);

-- Complaints Table
CREATE TABLE IF NOT EXISTS complaints (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    content TEXT,
    priority TEXT,
    status TEXT,
    is_sandbox INTEGER DEFAULT 0
);

-- Initial Data
INSERT OR IGNORE INTO provinces (name, code) VALUES ('القاهرة', 'CAI'), ('الإسكندرية', 'ALX'), ('الجيزة', 'GIZ');
INSERT OR IGNORE INTO shipment_types (name, is_allowed, requires_review, notes) VALUES 
('ملابس', 1, 0, 'يتم الشحن عادي'),
('سوائل', 1, 1, 'يحتاج موافقة الإدارة'),
('مواد خطرة', 0, 0, 'هذا النوع من الشحن ممنوع');
