const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const cors = require('cors');
const helmet = require('helmet');

const app = express();
// STRICT RENDER COMPLIANCE: Must use process.env.PORT and bind to 0.0.0.0
const PORT = process.env.PORT || 10000;

// Security and Middleware
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors());
app.use(express.json());

// Path Logger to verify exact URLs being hit
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
});

// Ensure uploads directory exists
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Serve uploaded files statically
app.use('/uploads', express.static(uploadDir));

// Multer configuration
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDir),
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'photo-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

// --- API ROUTES ---

// 1. Health check (Now with versioning to track deploys)
app.get('/api/health', (req, res) => {
    res.status(200).json({
        status: 'ok',
        message: 'PhotoStudio API is live',
        version: '1.0.2', // Incrementing version to verify new deploy
        uptime: process.uptime()
    });
});

// 2. Directory listing for verification
app.get('/api/files', (req, res) => {
    fs.readdir(uploadDir, (err, files) => {
        if (err) return res.status(500).json({ error: 'Cannot read uploads folder' });
        const fileList = files.map(file => ({
            name: file,
            url: `${req.protocol}://${req.get('host')}/uploads/${file}`
        }));
        res.status(200).json({ count: files.length, files: fileList });
    });
});

// 3. Main Upload Endpoint
app.post('/api/upload', upload.single('photo'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ success: false, error: 'No file uploaded under "photo" field' });
    }
    
    const fileUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
    console.log(`SUCCESS: Saved ${req.file.filename}`);

    res.status(200).json({
        success: true,
        message: 'Upload successful',
        url: fileUrl
    });
});

// Redirect root to health
app.get('/', (req, res) => res.redirect('/api/health'));

// 404 Fallback
app.use((req, res) => {
    console.log(`404 NOT FOUND: ${req.method} ${req.url}`);
    res.status(404).json({ error: `Path ${req.url} not found on this server.` });
});

// Start Server - BIND TO 0.0.0.0
app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server version 1.0.2 starting...`);
    console.log(`Listening on 0.0.0.0:${PORT}`);
});
