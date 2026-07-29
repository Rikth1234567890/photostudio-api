const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const cors = require('cors');
const helmet = require('helmet');

const app = express();
const PORT = process.env.PORT || 10000;

// Security & Middleware
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors());
app.use(express.json());

// GLOBAL PATH LOGGER (This will show in Render logs)
app.use((req, res, next) => {
    console.log(`REQ: ${req.method} ${req.url}`);
    next();
});

// ABSOLUTE PATH for uploads to avoid any relative path issues on Render
const uploadDir = path.resolve(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
    console.log("Creating uploads directory at:", uploadDir);
    fs.mkdirSync(uploadDir, { recursive: true });
}

// SERVE STATIC FILES
app.use('/uploads', express.static(uploadDir));

// MULTER SETUP
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDir),
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'photo-' + uniqueSuffix + path.extname(file.originalname));
    }
});
const upload = multer({
    storage: storage,
    limits: { fileSize: 10 * 1024 * 1024 }
});

// --- HARDCODED ROUTES (No Router objects to prevent 404s) ---

app.get('/api/health', (req, res) => {
    res.json({
        status: "ok",
        version: "1.0.3", // VERIFY THIS IN BROWSER
        message: "API IS LIVE",
        dir: uploadDir
    });
});

app.get('/api/files', (req, res) => {
    try {
        const files = fs.readdirSync(uploadDir);
        const fileList = files.map(file => ({
            name: file,
            url: `${req.protocol}://${req.get('host')}/uploads/${file}`
        }));
        res.json({ count: files.length, files: fileList });
    } catch (err) {
        res.status(500).json({ error: "Failed to read uploads", detail: err.message });
    }
});

app.post('/api/upload', upload.single('photo'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ success: false, error: 'Missing field "photo"' });
    }
    const fileUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
    res.json({ success: true, url: fileUrl, filename: req.file.filename });
});

// ROOT REDIRECT
app.get('/', (req, res) => res.redirect('/api/health'));

// 404 HANDLER
app.use((req, res) => {
    console.log(`404 HIT: ${req.url}`);
    res.status(404).send(`404: Path ${req.url} not found on version 1.0.3`);
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server v1.0.3 listening on 0.0.0.0:${PORT}`);
});
