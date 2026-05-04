const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');

const dbPath = path.resolve(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath);

const initDb = () => {
    const schema = fs.readFileSync(path.resolve(__dirname, 'schema.sql'), 'utf8');
    db.exec(schema, (err) => {
        if (err) {
            console.error('Error initializing database:', err.message);
        } else {
            console.log('Database initialized successfully.');
            // Add default admin if not exists
            const bcrypt = require('bcryptjs');
            const adminPass = bcrypt.hashSync('admin123', 10);
            db.run(`INSERT OR IGNORE INTO users (username, password, role, full_name) VALUES (?, ?, ?, ?)`, 
                ['admin', adminPass, 'admin', 'مدير النظام']);
            
            const employeePass = bcrypt.hashSync('employee123', 10);
            db.run(`INSERT OR IGNORE INTO users (username, password, role, full_name) VALUES (?, ?, ?, ?)`, 
                ['employee', employeePass, 'employee', 'موظف خدمة']);
        }
    });
};

module.exports = { db, initDb };
