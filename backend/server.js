// server.js

// Import required packages
const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors'); // Fixed: should be require, not string assignment
const bcrypt = require('bcrypt');
const os = require('os');

// Initialize the Express app
const app = express();
const PORT = 5000;
const saltRounds = 10; // for password hashing

// Middleware to parse JSON request bodies
// Increase the limit to handle Base64 image data
app.use(express.json({ limit: '10mb' }));
app.use(cors()); // Now correctly using the cors middleware

// Connect to the SQLite database (or create it if it doesn't exist)
const db = new sqlite3.Database('./civic_issues.db', sqlite3.OPEN_READWRITE | sqlite3.OPEN_CREATE, (err) => {
    if (err) {
        console.error("Error connecting to database:", err.message);
    } else {
        console.log('Connected to the SQLite database.');
    }
});

// Create tables if they don't already exist
db.serialize(() => {
    // Users table: stores user credentials
    db.run(`CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE,
        password TEXT
    )`, (err) => {
        if (err) console.error("Error creating users table:", err.message);
        else console.log("Users table is ready.");
    });

    // Issues table: stores reported civic issues
    db.run(`CREATE TABLE IF NOT EXISTS issues (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        userId INTEGER,
        description TEXT,
        latitude REAL,
        longitude REAL,
        photo TEXT, -- Storing photo as Base64 string
        status TEXT,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (userId) REFERENCES users (id)
    )`, (err) => {
        if (err) console.error("Error creating issues table:", err.message);
        else console.log("Issues table is ready.");
    });
});

// --- API ENDPOINTS ---

// 1. POST /signup - Register a new user
app.post('/signup', (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ error: 'Username and password are required' });
    }

    // Hash the password before storing it
    bcrypt.hash(password, saltRounds, (err, hash) => {
        if (err) {
            return res.status(500).json({ error: 'Error hashing password' });
        }
        const sql = `INSERT INTO users (username, password) VALUES (?, ?)`;
        db.run(sql, [username, hash], function(err) {
            if (err) {
                // UNIQUE constraint failed
                if (err.code === 'SQLITE_CONSTRAINT') {
                    return res.status(409).json({ error: 'Username already exists' });
                }
                return res.status(500).json({ error: err.message });
            }
            res.status(201).json({ message: 'User created successfully', userId: this.lastID });
        });
    });
});

// 2. POST /signin - Authenticate a user
app.post('/signin', (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ error: 'Username and password are required' });
    }

    const sql = `SELECT * FROM users WHERE username = ?`;
    db.get(sql, [username], (err, user) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (!user) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        // Compare submitted password with the stored hash
        bcrypt.compare(password, user.password, (err, result) => {
            if (err) {
                return res.status(500).json({ error: 'Error comparing passwords' });
            }
            if (result) {
                res.status(200).json({ message: 'Login successful', userId: user.id });
            } else {
                res.status(401).json({ error: 'Invalid credentials' });
            }
        });
    });
});

// 3. POST /issue - Report a new issue
app.post('/issue', (req, res) => {
    const { userId, description, latitude, longitude, photo } = req.body;

    if (!userId || !description || !latitude || !longitude) {
        return res.status(400).json({ error: 'Missing required fields' });
    }

    const sql = `INSERT INTO issues (userId, description, latitude, longitude, photo, status) VALUES (?, ?, ?, ?, ?, ?)`;
    const status = 'Processing'; // Default status for new issues

    db.run(sql, [userId, description, latitude, longitude, photo, status], function(err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.status(201).json({ message: 'Issue reported successfully', issueId: this.lastID });
    });
});

// 4. GET /status - Get all reported issues
app.get('/status', (req, res) => {
    // Join with users table to get the username of the reporter
    const sql = `
        SELECT i.id, i.description, i.latitude, i.longitude, i.photo, i.status, i.timestamp, u.username 
        FROM issues i
        JOIN users u ON i.userId = u.id
        ORDER BY i.id DESC
    `;
    db.all(sql, [], (err, rows) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        // To make it simple for the frontend, we'll indicate if a photo exists
        const issues = rows.map(row => ({
            ...row,
            hasPhoto: !!row.photo,
            photo: undefined // Don't send the large base64 string in the list view
        }));
        res.status(200).json(issues);
    });
});

// 5. GET /issue/:id - Get a specific issue with full details including photo
app.get('/issue/:id', (req, res) => {
    const { id } = req.params;
    const sql = `
        SELECT i.id, i.description, i.latitude, i.longitude, i.photo, i.status, i.timestamp, u.username 
        FROM issues i
        JOIN users u ON i.userId = u.id
        WHERE i.id = ?
    `;
    db.get(sql, [id], (err, row) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (!row) {
            return res.status(404).json({ error: 'Issue not found' });
        }
        res.status(200).json(row);
    });
});

// Start the server and log the accessible IP addresses
app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Server is running on port ${PORT}`);
    const networkInterfaces = os.networkInterfaces();
    console.log("You can connect to the server from your phone using this IP:");
    Object.keys(networkInterfaces).forEach(name => {
        networkInterfaces[name].forEach(net => {
            // Skip over internal (i.e. 127.0.0.1) and non-ipv4 addresses
            if (net.family === 'IPv4' && !net.internal) {
                console.log(`👉 ${name}: ${net.address}`);
            }
        });
    });
});