require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, '.')));

// Database setup
const db = new sqlite3.Database('./dsa-roadmap.db', (err) => {
  if (err) {
    console.error('Database connection error:', err);
  } else {
    console.log('Connected to SQLite database');
    initializeDatabase();
  }
});

function initializeDatabase() {
  // Users table
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // Progress table
  db.run(`CREATE TABLE IF NOT EXISTS progress (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    phase_id INTEGER NOT NULL,
    item_type TEXT NOT NULL,
    item_index INTEGER NOT NULL,
    is_completed BOOLEAN DEFAULT 0,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, phase_id, item_type, item_index),
    FOREIGN KEY (user_id) REFERENCES users (id)
  )`);
}

// Authentication middleware
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
}

// Auth Routes
app.post('/api/auth/register', async (req, res) => {
  const { username, email, password } = req.body;

  if (!username || !email || !password) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters' });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    
    db.run(
      'INSERT INTO users (username, email, password) VALUES (?, ?, ?)',
      [username, email, hashedPassword],
      function(err) {
        if (err) {
          if (err.message.includes('UNIQUE constraint failed')) {
            return res.status(400).json({ error: 'Username or email already exists' });
          }
          return res.status(500).json({ error: 'Database error' });
        }
        
        const token = jwt.sign(
          { id: this.lastID, username, email },
          JWT_SECRET,
          { expiresIn: '7d' }
        );
        
        res.status(201).json({ 
          token, 
          user: { id: this.lastID, username, email } 
        });
      }
    );
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  db.get(
    'SELECT * FROM users WHERE email = ?',
    [email],
    async (err, user) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }

      if (!user) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      try {
        const validPassword = await bcrypt.compare(password, user.password);
        
        if (!validPassword) {
          return res.status(401).json({ error: 'Invalid credentials' });
        }

        const token = jwt.sign(
          { id: user.id, username: user.username, email: user.email },
          JWT_SECRET,
          { expiresIn: '7d' }
        );

        res.json({ 
          token, 
          user: { id: user.id, username: user.username, email: user.email } 
        });
      } catch (error) {
        res.status(500).json({ error: 'Server error' });
      }
    }
  );
});

app.get('/api/auth/me', authenticateToken, (req, res) => {
  res.json({ user: req.user });
});

// Progress Routes
app.get('/api/progress', authenticateToken, (req, res) => {
  db.all(
    'SELECT phase_id, item_type, item_index, is_completed FROM progress WHERE user_id = ?',
    [req.user.id],
    (err, rows) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }

      const progress = {};
      rows.forEach(row => {
        const key = `p${row.phase_id}_${row.item_type === 'topic' ? 't' : row.item_type === 'problem' ? 'pr' : 'm'}${row.item_index}`;
        progress[key] = row.is_completed === 1;
      });

      res.json({ progress });
    }
  );
});

app.post('/api/progress', authenticateToken, (req, res) => {
  const { phaseId, itemType, itemIndex, isCompleted } = req.body;

  if (!phaseId || !itemType || !itemIndex === undefined) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const query = `
    INSERT INTO progress (user_id, phase_id, item_type, item_index, is_completed)
    VALUES (?, ?, ?, ?, ?)
    ON CONFLICT(user_id, phase_id, item_type, item_index)
    DO UPDATE SET is_completed = excluded.is_completed, updated_at = CURRENT_TIMESTAMP
  `;

  db.run(
    query,
    [req.user.id, phaseId, itemType, itemIndex, isCompleted ? 1 : 0],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      res.json({ success: true });
    }
  );
});

app.post('/api/progress/bulk', authenticateToken, (req, res) => {
  const { progress } = req.body;

  if (!progress || !Array.isArray(progress)) {
    return res.status(400).json({ error: 'Progress array required' });
  }

  const stmt = db.prepare(`
    INSERT INTO progress (user_id, phase_id, item_type, item_index, is_completed)
    VALUES (?, ?, ?, ?, ?)
    ON CONFLICT(user_id, phase_id, item_type, item_index)
    DO UPDATE SET is_completed = excluded.is_completed, updated_at = CURRENT_TIMESTAMP
  `);

  const userId = req.user.id;
  
  db.serialize(() => {
    db.run('BEGIN TRANSACTION');
    
    progress.forEach(item => {
      stmt.run([userId, item.phaseId, item.itemType, item.itemIndex, item.isCompleted ? 1 : 0]);
    });
    
    db.run('COMMIT', (err) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      stmt.finalize();
      res.json({ success: true });
    });
  });
});

app.delete('/api/progress', authenticateToken, (req, res) => {
  db.run(
    'DELETE FROM progress WHERE user_id = ?',
    [req.user.id],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      res.json({ success: true });
    }
  );
});

// Serve the HTML file
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'dsa-roadmap.html'));
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
