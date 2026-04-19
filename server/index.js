import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 5000;
const DB_FILE = path.join(__dirname, 'db.json');

// --- Middleware ---
app.use(cors());
app.use(bodyParser.json());

// Request Logger Middleware
app.use((req, res, next) => {
    const start = Date.now();
    res.on('finish', () => {
        const duration = Date.now() - start;
        console.log(`[${new Date().toISOString()}] ${req.method} ${req.url} ${res.statusCode} - ${duration}ms`);
    });
    next();
});

// --- Database Operations ---
const initDB = () => {
    if (!fs.existsSync(DB_FILE)) {
        const initialData = {
            tests: [],
            results: [],
            students: [],
            leaderboard: [],
            mentors: [{ username: 'mentor123', password: '123' }]
        };
        fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2));
        console.log('📦 Database initialized');
    }
};

const getData = () => {
    try {
        return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
    } catch (e) {
        console.error('❌ DB Read Error:', e);
        return { tests: [], results: [], students: [], leaderboard: [] };
    }
};

const setData = (data) => {
    try {
        fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
    } catch (e) {
        console.error('❌ DB Write Error:', e);
    }
};

initDB();

// --- API Endpoints ---

// 0. Health & Stats
app.get('/api/health', (req, res) => {
    const data = getData();
    res.json({
        status: 'UP',
        uptime: process.uptime(),
        database: {
            students: data.students.length,
            tests: data.tests.length,
            results: data.results.length
        },
        timestamp: new Date().toISOString()
    });
});

// 1. Auth Login
app.post('/api/auth/login', (req, res) => {
    const { username, role, password } = req.body;
    const data = getData();

    if (role === 'mentor') {
        if (username === 'mentor123' && password === '123') {
            return res.json({ success: true, user: { username: 'Menejer', role: 'mentor' } });
        }
        return res.status(401).json({ success: false, message: "Username yoki parol noto'g'ri" });
    } else {
        return res.json({ success: true, user: { username, role: 'student' } });
    }
});

// 2. Tests Management
app.get('/api/tests', (req, res) => {
    const data = getData();
    res.json(data.tests || []);
});

app.post('/api/tests', (req, res) => {
    const { title, questions } = req.body;
    if (!title || !questions) return res.status(400).json({ error: 'Missing title or questions' });

    const data = getData();
    const newTest = { 
        id: `test_${Date.now()}`, 
        title, 
        questions, 
        createdAt: new Date().toISOString() 
    };
    data.tests.push(newTest);
    setData(data);
    res.status(201).json({ success: true, test: newTest });
});

// 3. Test Results
app.get('/api/results', (req, res) => {
    const data = getData();
    res.json(data.results || []);
});

app.post('/api/results', (req, res) => {
    const { student, testId, score } = req.body;
    if (!student || !testId || score === undefined) return res.status(400).json({ error: 'Invalid data' });

    const data = getData();
    const result = { 
        id: `res_${Date.now()}`, 
        student, 
        testId, 
        score, 
        timestamp: new Date().toISOString() 
    };
    data.results.push(result);
    setData(data);
    res.status(201).json({ success: true, result });
});

// 4. Students Persistence
app.get('/api/students', (req, res) => {
    const data = getData();
    res.json(data.students || []);
});

app.post('/api/students', (req, res) => {
    const { username } = req.body;
    if (!username) return res.status(400).json({ error: 'Username kiritilmadi' });

    const data = getData();
    let student = username.trim().toLowerCase();
    if (student.startsWith('@')) student = student.substring(1);
    
    if (!data.students.includes(student)) {
        data.students.push(student);
        setData(data);
        console.log(`👤 Student added: ${student}`);
    }
    res.json({ success: true, students: data.students });
});

app.delete('/api/students/:username', (req, res) => {
    const data = getData();
    let target = req.params.username.toLowerCase().trim();
    if (target.startsWith('@')) target = target.substring(1);
    
    const initialCount = data.students.length;
    data.students = data.students.filter(s => s !== target);
    
    if (data.students.length !== initialCount) {
        setData(data);
        console.log(`🗑️ Student removed: ${target}`);
    }
    res.json({ success: true });
});

// Error Handling Middleware
app.use((err, req, res, next) => {
    console.error('🔥 Server Error:', err.stack);
    res.status(500).json({ error: 'Ichki server xatosi yuz berdi' });
});

app.listen(PORT, () => {
    console.log(`
  🚀  ================================================
  Server: Mukammal GitHub Analytics Backend
  Status: Running
  Endpoint: http://localhost:${PORT}
  Database: ${DB_FILE}
  ================================================
    `);
});
