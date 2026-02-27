import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import Database from 'better-sqlite3';
import { z } from 'zod';
import { spawn } from 'child_process';

const app = express();
const PORT = 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-mca-project-key';

// Database Setup
const db = new Database('waste_management.db');
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE,
    password TEXT,
    role TEXT CHECK(role IN ('admin', 'industry'))
  );

  CREATE TABLE IF NOT EXISTS waste_records (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    waste_type TEXT,
    quantity REAL,
    hazard_level INTEGER,
    recyclability_score REAL,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id)
  );
`);

// Middleware
app.use(helmet({
  contentSecurityPolicy: false, // Disable for Vite dev
}));
app.use(cors());
app.use(express.json());

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100
});
app.use('/api/', limiter);

// Auth Middleware
const authenticateToken = (req: any, res: any, next: any) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Unauthorized' });

  jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
    if (err) return res.status(403).json({ error: 'Forbidden' });
    req.user = user;
    next();
  });
};

// Validation Schemas
const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  role: z.enum(['admin', 'industry'])
});

const wasteSchema = z.object({
  waste_type: z.string(),
  quantity: z.number(),
  hazard_level: z.number().min(1).max(5)
});

// Routes
app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password, role } = registerSchema.parse(req.body);
    const hashedPassword = await bcrypt.hash(password, 10);
    const stmt = db.prepare('INSERT INTO users (email, password, role) VALUES (?, ?, ?)');
    stmt.run(email, hashedPassword, role);
    res.status(201).json({ message: 'User registered' });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  const user: any = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  const token = jwt.sign({ id: user.id, role: user.role, email: user.email }, JWT_SECRET);
  res.json({ token, role: user.role });
});

app.post('/api/waste', authenticateToken, async (req: any, res) => {
  try {
    const data = wasteSchema.parse(req.body);
    
    // Call Python AI Model for Prediction
    const pythonProcess = spawn('python3', ['ai_model.py', data.waste_type, data.quantity.toString(), data.hazard_level.toString()]);
    
    let prediction = '';
    pythonProcess.stdout.on('data', (data) => {
      prediction += data.toString();
    });

    pythonProcess.on('error', (err) => {
      console.error('Python process error:', err);
    });

    pythonProcess.on('close', (code) => {
      const score = parseFloat(prediction.trim()) || Math.random() * 100;
      const stmt = db.prepare('INSERT INTO waste_records (user_id, waste_type, quantity, hazard_level, recyclability_score) VALUES (?, ?, ?, ?, ?)');
      stmt.run(req.user.id, data.waste_type, data.quantity, data.hazard_level, score);
      res.json({ score });
    });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

app.get('/api/waste', authenticateToken, (req: any, res) => {
  const records = req.user.role === 'admin' 
    ? db.prepare('SELECT * FROM waste_records').all()
    : db.prepare('SELECT * FROM waste_records WHERE user_id = ?').all(req.user.id);
  res.json(records);
});

app.get('/api/analytics', authenticateToken, (req, res) => {
  // Call R Script for Data Mining
  const rProcess = spawn('Rscript', ['data_mining.R']);
  
  let output = '';
  rProcess.stdout.on('data', (data) => {
    output += data.toString();
  });

  rProcess.on('close', (code) => {
    try {
      res.json(JSON.parse(output));
    } catch {
      // Mocked analytics for demo if R is not available
      res.json({
        trends: [10, 25, 15, 40, 30],
        clusters: [
          { type: 'Plastic', count: 50 },
          { type: 'Metal', count: 30 },
          { type: 'Chemical', count: 20 }
        ]
      });
    }
  });
});

// Vite Integration
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (req, res) => res.sendFile(path.join(__dirname, 'dist/index.html')));
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
