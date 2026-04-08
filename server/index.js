const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const db = require('./db');

const app = express();
const port = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Ensure uploads folder exists
if (!fs.existsSync('uploads')) {
    fs.mkdirSync('uploads');
}

// Multer setup for receipt uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + '-' + file.originalname);
    }
});
const upload = multer({ storage });

// API Routes

// Properties
app.get('/api/properties', (req, res) => {
    try {
        const properties = db.prepare('SELECT * FROM properties').all();
        res.json(properties);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/properties', (req, res) => {
    const { name, address, type, status, image_url, evaluation, evaluation_year } = req.body;
    try {
        const info = db.prepare('INSERT INTO properties (name, address, type, status, image_url, evaluation, evaluation_year) VALUES (?, ?, ?, ?, ?, ?, ?)').run(name, address, type, status, image_url, evaluation || 0, evaluation_year || null);
        res.json({ id: info.lastInsertRowid });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.put('/api/properties/:id', (req, res) => {
    const { id } = req.params;
    const { name, address, type, status, image_url, evaluation, evaluation_year } = req.body;
    try {
        db.prepare('UPDATE properties SET name = ?, address = ?, type = ?, status = ?, image_url = ?, evaluation = ?, evaluation_year = ? WHERE id = ?').run(name, address, type, status, image_url, evaluation || 0, evaluation_year || null, id);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.delete('/api/properties/:id', (req, res) => {
    const { id } = req.params;
    try {
        db.prepare('DELETE FROM properties WHERE id = ?').run(id);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Valuations History
app.get('/api/properties/:id/valuations', (req, res) => {
    const { id } = req.params;
    try {
        const history = db.prepare('SELECT * FROM property_valuations WHERE property_id = ? ORDER BY year ASC').all();
        res.json(history);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/properties/:id/valuations', (req, res) => {
    const { id } = req.params;
    const { year, evaluation } = req.body;
    try {
        db.prepare('INSERT INTO property_valuations (property_id, year, evaluation) VALUES (?, ?, ?)').run(id, year, evaluation);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.delete('/api/properties/valuations/:id', (req, res) => {
    const { id } = req.params;
    try {
        db.prepare('DELETE FROM property_valuations WHERE id = ?').run(id);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('/api/dashboard-valuations', (req, res) => {
    try {
        const propertiesHistory = db.prepare('SELECT year, SUM(evaluation) as total FROM property_valuations GROUP BY year ORDER BY year ASC').all();
        const taxesHistory = db.prepare('SELECT year, net_income FROM tax_assessments ORDER BY year ASC').all();
        
        // Merge them by year
        const merged = {};
        propertiesHistory.forEach(r => { merged[r.year] = { year: r.year, total: r.total }; });
        taxesHistory.forEach(r => {
            if (!merged[r.year]) merged[r.year] = { year: r.year, total: 0 };
            merged[r.year].net_income = r.net_income;
        });

        res.json(Object.values(merged).sort((a,b) => a.year - b.year));
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Tenants
app.get('/api/tenants', (req, res) => {
    try {
        const tenants = db.prepare('SELECT tenants.*, properties.name as property_name FROM tenants LEFT JOIN properties ON tenants.property_id = properties.id').all();
        res.json(tenants);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/tenants', (req, res) => {
    const { property_id, name, email, phone, rent_amount, lease_start, lease_end, status } = req.body;
    try {
        const info = db.prepare('INSERT INTO tenants (property_id, name, email, phone, rent_amount, lease_start, lease_end, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)').run(property_id, name, email, phone, rent_amount, lease_start, lease_end, status);
        res.json({ id: info.lastInsertRowid });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Payments
app.get('/api/payments', (req, res) => {
    try {
        const payments = db.prepare('SELECT payments.*, tenants.name as tenant_name FROM payments JOIN tenants ON payments.tenant_id = tenants.id').all();
        res.json(payments);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Maintenance
app.get('/api/maintenance', (req, res) => {
    try {
        const maintenance = db.prepare('SELECT maintenance.*, properties.name as property_name FROM maintenance JOIN properties ON maintenance.property_id = properties.id').all();
        res.json(maintenance);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/maintenance', (req, res) => {
    const { property_id, issue, description, priority, status, cost, receipt_url } = req.body;
    try {
        const info = db.prepare('INSERT INTO maintenance (property_id, issue, description, priority, status, cost, receipt_url) VALUES (?, ?, ?, ?, ?, ?, ?)').run(property_id, issue, description, priority, status, cost, receipt_url);
        res.json({ id: info.lastInsertRowid });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Asset tracker
app.get('/api/assets', (req, res) => {
    try {
        const assets = db.prepare('SELECT assets.*, properties.name as property_name FROM assets JOIN properties ON assets.property_id = properties.id').all();
        res.json(assets);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/assets', (req, res) => {
    const { property_id, name, category, purchase_date, warranty_expiry, warranty_info, manual_url } = req.body;
    try {
        const info = db.prepare('INSERT INTO assets (property_id, name, category, purchase_date, warranty_expiry, warranty_info, manual_url) VALUES (?, ?, ?, ?, ?, ?, ?)').run(property_id, name, category, purchase_date, warranty_expiry, warranty_info, manual_url);
        res.json({ id: info.lastInsertRowid });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Generic receipt upload
app.post('/api/upload-receipt', upload.single('receipt'), (req, res) => {
    if (!req.file) return res.status(400).send('No file uploaded.');
    res.json({ url: `/uploads/${req.file.filename}` });
});

// Settings
app.get('/api/settings', (req, res) => {
    try {
        const settingsArr = db.prepare('SELECT * FROM settings').all();
        const settings = {};
        settingsArr.forEach(s => settings[s.key] = s.value);
        res.json(settings);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.put('/api/settings', (req, res) => {
    const { combined_income, income_frequency } = req.body;
    try {
        if (combined_income !== undefined) {
            db.prepare("UPDATE settings SET value = ? WHERE key = 'combined_income'").run(String(combined_income));
        }
        if (income_frequency !== undefined) {
            db.prepare("UPDATE settings SET value = ? WHERE key = 'income_frequency'").run(String(income_frequency));
        }
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Taxes
app.get('/api/taxes', (req, res) => {
    try {
        const taxes = db.prepare('SELECT * FROM tax_assessments ORDER BY year DESC').all();
        res.json(taxes);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/taxes', (req, res) => {
    const { year, net_income, noa_url } = req.body;
    try {
        const info = db.prepare('INSERT OR REPLACE INTO tax_assessments (year, net_income, noa_url) VALUES (?, ?, ?)').run(year, net_income, noa_url);
        res.json({ id: info.lastInsertRowid });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Dashboard Stats
app.get('/api/dashboard-stats', (req, res) => {
    try {
        // Total asset value
        const properties = db.prepare('SELECT evaluation FROM properties').all();
        const total_asset_value = properties.reduce((sum, p) => sum + (p.evaluation || 0), 0);

        // Calculate a 2.5% depreciation loss for simplicity (building portion usually 2.5%)
        const total_depreciation = total_asset_value * 0.025;

        // Total revenue (simulated by summing all active tenant rent * 12 for annual, or just summing payments)
        // Let's use annualized rent for active tenants as a simplistic representation.
        const tenants = db.prepare("SELECT rent_amount FROM tenants WHERE status = 'active'").all();
        const annualized_revenue = tenants.reduce((sum, t) => sum + ((t.rent_amount || 0) * 12), 0);

        // Losses (maintenance costs)
        const maintenance = db.prepare('SELECT cost FROM maintenance').all();
        const total_losses = maintenance.reduce((sum, m) => sum + (m.cost || 0), 0);

        // Settings (Income)
        const settingsArr = db.prepare('SELECT * FROM settings').all();
        const settings = {};
        settingsArr.forEach(s => settings[s.key] = s.value);
        const combined_income = parseFloat(settings.combined_income) || 0;
        const income_frequency = settings.income_frequency || 'annual';
        
        let annualized_income = combined_income;
        if (income_frequency === 'monthly') annualized_income = combined_income * 12;
        if (income_frequency === 'fortnightly') annualized_income = combined_income * 26;

        // Out of pocket / taxable income impact approximation
        const net_property_income = annualized_revenue - total_losses - total_depreciation;
        const out_of_pocket = annualized_income + net_property_income; // simple combined impact

        res.json({
            total_revenue: annualized_revenue,
            total_losses: total_losses,
            total_asset_value: total_asset_value,
            total_depreciation: total_depreciation,
            combined_income: combined_income,
            income_frequency: income_frequency,
            annualized_income: annualized_income,
            out_of_pocket: out_of_pocket
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
});
