const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, 'database.sqlite'));

// Enable foreign keys
db.pragma('foreign_keys = ON');

// Initialize tables
const initDb = () => {
    // Properties Table
    db.prepare(`
        CREATE TABLE IF NOT EXISTS properties (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            address TEXT NOT NULL,
            type TEXT, -- Apartment, House, etc.
            status TEXT DEFAULT 'available', -- occupied, maintenance, available
            image_url TEXT,
            evaluation REAL DEFAULT 0,
            evaluation_year INTEGER,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `).run();

    try { db.prepare('ALTER TABLE properties ADD COLUMN evaluation REAL DEFAULT 0').run(); } catch (e) {}
    try { db.prepare('ALTER TABLE properties ADD COLUMN evaluation_year INTEGER').run(); } catch (e) {}

    // Property Valuations History Table
    db.prepare(`
        CREATE TABLE IF NOT EXISTS property_valuations (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            property_id INTEGER,
            year INTEGER NOT NULL,
            evaluation REAL NOT NULL,
            FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE CASCADE
        )
    `).run();

    // Tenants Table
    db.prepare(`
        CREATE TABLE IF NOT EXISTS tenants (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            property_id INTEGER,
            name TEXT NOT NULL,
            email TEXT,
            phone TEXT,
            rent_amount REAL,
            lease_start DATE,
            lease_end DATE,
            status TEXT DEFAULT 'active',
            FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE SET NULL
        )
    `).run();

    // Payments Table
    db.prepare(`
        CREATE TABLE IF NOT EXISTS payments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            tenant_id INTEGER,
            amount REAL NOT NULL,
            status TEXT DEFAULT 'pending', -- paid, pending, late
            due_date DATE,
            paid_date DATE,
            receipt_url TEXT,
            FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE
        )
    `).run();

    // Maintenance Table
    db.prepare(`
        CREATE TABLE IF NOT EXISTS maintenance (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            property_id INTEGER,
            issue TEXT NOT NULL,
            description TEXT,
            priority TEXT DEFAULT 'medium', -- low, medium, high, urgent
            status TEXT DEFAULT 'open', -- open, in-progress, completed
            cost REAL,
            reported_date DATE DEFAULT CURRENT_TIMESTAMP,
            completed_date DATE,
            receipt_url TEXT,
            FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE CASCADE
        )
    `).run();

    // Assets & Consumables Table
    db.prepare(`
        CREATE TABLE IF NOT EXISTS assets (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            property_id INTEGER,
            name TEXT NOT NULL,
            category TEXT, -- Appliance, Furniture, etc.
            purchase_date DATE,
            warranty_expiry DATE,
            warranty_info TEXT,
            manual_url TEXT,
            FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE CASCADE
        )
    `).run();

    // Settings Table for Finances
    db.prepare(`
        CREATE TABLE IF NOT EXISTS settings (
            key TEXT PRIMARY KEY,
            value TEXT
        )
    `).run();

    // Default settings
    const settingsCount = db.prepare('SELECT COUNT(*) as count FROM settings').get();
    if (settingsCount.count === 0) {
        db.prepare("INSERT INTO settings (key, value) VALUES ('combined_income', '0')").run();
    }
    try { db.prepare("INSERT OR IGNORE INTO settings (key, value) VALUES ('income_frequency', 'annual')").run(); } catch(e){}

    // Tax Assessments Table
    db.prepare(`
        CREATE TABLE IF NOT EXISTS tax_assessments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            year INTEGER NOT NULL UNIQUE,
            net_income REAL NOT NULL,
            noa_url TEXT
        )
    `).run();

    // Seed some data if empty
    const propertiesCount = db.prepare('SELECT COUNT(*) as count FROM properties').get();
    if (propertiesCount.count === 0) {
        const insertProperty = db.prepare('INSERT INTO properties (name, address, type, status) VALUES (?, ?, ?, ?)');
        insertProperty.run('Cosy Loft', '123 Dream St, Melbourne', 'Apartment', 'occupied');
        insertProperty.run('Highlands Villa', '45 Ocean View, Sydney', 'House', 'available');
    }

    console.log('Database initialized successfully.');
};

initDb();

module.exports = db;
