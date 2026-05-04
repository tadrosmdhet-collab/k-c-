require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { db, initDb } = require('./database');

const app = express();
const PORT = process.env.PORT || 5000;
const SECRET_KEY = process.env.SECRET_KEY || 'kb_system_secret_2024';

app.use(cors());
app.use(bodyParser.json());

// Initialize Database
initDb();

// --- Middleware ---
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) return res.status(401).json({ message: 'Access Denied' });

    jwt.verify(token, SECRET_KEY, (err, user) => {
        if (err) return res.status(403).json({ message: 'Invalid Token' });
        req.user = user;
        next();
    });
};

const isAdmin = (req, res, next) => {
    if (req.user.role !== 'admin') return res.status(403).json({ message: 'Admin Access Required' });
    next();
};

// --- Auth Routes ---
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    db.get(`SELECT * FROM users WHERE username = ?`, [username], (err, user) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!user) return res.status(400).json({ message: 'User not found' });

        const validPass = bcrypt.compareSync(password, user.password);
        if (!validPass) return res.status(400).json({ message: 'Invalid password' });

        const token = jwt.sign({ id: user.id, username: user.username, role: user.role }, SECRET_KEY, { expiresIn: '8h' });
        res.json({ token, user: { id: user.id, username: user.username, role: user.role, full_name: user.full_name } });
    });
});

// --- Province & District Routes ---
app.get('/api/provinces', (req, res) => {
    db.all(`SELECT * FROM provinces`, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.get('/api/districts/:provinceId', (req, res) => {
    db.all(`SELECT * FROM districts WHERE province_id = ?`, [req.params.provinceId], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// --- Office Routes ---
app.get('/api/offices', (req, res) => {
    db.all(`SELECT offices.*, districts.name as district_name, provinces.name as province_name 
            FROM offices 
            JOIN districts ON offices.district_id = districts.id
            JOIN provinces ON districts.province_id = provinces.id`, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.post('/api/offices', authenticateToken, isAdmin, (req, res) => {
    const { district_id, name, code, address, lat, lng } = req.body;
    db.run(`INSERT INTO offices (district_id, name, code, address, lat, lng) VALUES (?, ?, ?, ?, ?, ?)`,
        [district_id, name, code, address, lat, lng], function(err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ id: this.lastID, message: 'Office added successfully' });
        });
});

// --- Shipment Routes ---
app.get('/api/shipment-types', (req, res) => {
    db.all(`SELECT * FROM shipment_types`, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.post('/api/check-shipment', authenticateToken, (req, res) => {
    const { type_id } = req.body;
    db.get(`SELECT * FROM shipment_types WHERE id = ?`, [type_id], (err, type) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!type) return res.status(404).json({ message: 'Type not found' });

        let status = 'allowed';
        if (type.is_allowed === 0) status = 'blocked';
        else if (type.requires_review === 1) status = 'pending_review';

        // Log the attempt
        db.run(`INSERT INTO shipment_logs (user_id, shipment_type_id, status) VALUES (?, ?, ?)`,
            [req.user.id, type_id, status]);

        res.json({ status, message: type.notes });
    });
});

// --- Notification Routes ---
app.get('/api/notifications', authenticateToken, (req, res) => {
    db.all(`SELECT * FROM notifications WHERE status = 'active' ORDER BY created_at DESC`, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.post('/api/notifications', authenticateToken, isAdmin, (req, res) => {
    const { title, content, priority } = req.body;
    db.run(`INSERT INTO notifications (title, content, priority) VALUES (?, ?, ?)`,
        [title, content, priority], function(err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ id: this.lastID });
        });
});

// --- Training Routes ---
app.get('/api/training-materials', authenticateToken, (req, res) => {
    db.all(`SELECT * FROM training_materials ORDER BY created_at DESC`, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// --- User Management Routes ---
app.get('/api/users', authenticateToken, isAdmin, (req, res) => {
    db.all(`SELECT id, username, full_name, role FROM users`, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.post('/api/users', authenticateToken, isAdmin, (req, res) => {
    const { username, password, full_name, role } = req.body;
    const hashedPass = bcrypt.hashSync(password, 10);
    db.run(`INSERT INTO users (username, password, full_name, role) VALUES (?, ?, ?, ?)`,
        [username, hashedPass, full_name, role], function(err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ id: this.lastID });
        });
});

// --- Category Routes ---
app.get('/api/categories', (req, res) => {
    db.all(`SELECT * FROM categories`, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.post('/api/categories', authenticateToken, isAdmin, (req, res) => {
    const { name, description } = req.body;
    db.run(`INSERT INTO categories (name, description) VALUES (?, ?)`, [name, description], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ id: this.lastID });
    });
});

// --- Booking & Sandbox Routes ---
app.get('/api/bookings', authenticateToken, (req, res) => {
    const isSandbox = req.query.sandbox === 'true' ? 1 : 0;
    db.all(`SELECT * FROM bookings WHERE is_sandbox = ?`, [isSandbox], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.post('/api/bookings', authenticateToken, (req, res) => {
    const { customer_name, booking_date, status, is_sandbox } = req.body;
    db.run(`INSERT INTO bookings (customer_name, booking_date, status, is_sandbox) VALUES (?, ?, ?, ?)`,
        [customer_name, booking_date, status, is_sandbox ? 1 : 0], function(err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ id: this.lastID });
        });
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
