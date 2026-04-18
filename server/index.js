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

app.use(cors());
app.use(bodyParser.json());

// Initialize Database
const initDB = () => {
    if (!fs.existsSync(DB_FILE)) {
        const initialData = {
            tests: [],
            results: [],
            students: [],
            mentors: [{ username: 'mentor123', password: '123' }]
        };
        fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2));
    }
};

const getData = () => JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
const setData = (data) => fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));

initDB();

// --- API Endpoints ---

// 1. Auth Login
app.post('/api/auth/login', (req, res) => {
    const { username, role, password } = req.body;
    const data = getData();

    if (role === 'mentor') {
        if (username === 'mentor123') { // Simple pass for now
            return res.json({ success: true, user: { username: 'Menejer', role: 'mentor' } });
        }
        return res.status(401).json({ success: false, message: "Noto'g'ri parol" });
    } else {
        // Any student can login as requested
        return res.json({ success: true, user: { username, role: 'student' } });
    }
});

// 2. Tests Management (Mentor)
app.get('/api/tests', (req, res) => {
    const data = getData();
    res.json(data.tests);
});

app.post('/api/tests', (req, res) => {
    const data = getData();
    const newTest = { ...req.body, id: Date.now() };
    data.tests.push(newTest);
    setData(data);
    res.json({ success: true, test: newTest });
});

// 3. Test Results (Student/Mentor)
app.get('/api/results', (req, res) => {
    const data = getData();
    res.json(data.results);
});

app.post('/api/results', (req, res) => {
    const data = getData();
    const result = { ...req.body, id: Date.now(), timestamp: new Date().toISOString() };
    data.results.push(result);
    setData(data);
    res.json({ success: true, result });
});

// 4. Students Persistence (Mentor's list)
app.get('/api/students', (req, res) => {
    const data = getData();
    res.json(data.students);
});

app.post('/api/students', (req, res) => {
    const data = getData();
    const student = req.body.username.toLowerCase();
    if (!data.students.includes(student)) {
        data.students.push(student);
        setData(data);
    }
    res.json({ success: true, students: data.students });
});

app.delete('/api/students/:username', (req, res) => {
    const data = getData();
    const username = req.params.username.toLowerCase();
    data.students = data.students.filter(s => s !== username);
    setData(data);
    res.json({ success: true });
});

app.listen(PORT, () => {
    console.log(`🚀 Mukammal Backend server running on http://localhost:${PORT}`);
});
