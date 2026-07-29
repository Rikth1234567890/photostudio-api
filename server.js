const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const cors = require('cors');
const helmet = require('helmet');

const app = express();
const PORT = process.env.PORT || 10000;

// Security and Middleware
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors());
app.use(express.json());

// Log every request to help debug 404s in Render logs
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
});

// Ensure uploads directory exists
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir);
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

// Explicit routes for /api/ to avoid any ambiguity
app.get('/api/health', (req, res) => {
    res.status(200).json({
        status: 'ok',
        message: 'PhotoStudio API is live',
        uptime: process.uptime()
    });
});

// Directory listing for verification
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

app.post('/api/upload', upload.single('photo'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ success: false, error: 'No file uploaded under "photo" field' });
    }
    
    // Construct the public URL
    const fileUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;

    res.status(200).json({
        success: true,
        message: 'Upload successful',
        url: fileUrl
    });
}, (error, req, res, next) => {
    // Error handler for Multer
    res.status(400).json({ success: false, error: error.message });
});

// Redirect root to health check
app.get('/', (req, res) => res.redirect('/api/health'));

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`Health Check: http://localhost:${PORT}/api/health`);
    console.log(`Upload API: http://localhost:${PORT}/api/upload`);
});
