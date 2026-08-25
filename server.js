const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const cors = require('cors');
const helmet = require('helmet');

const app = express();
const PORT = process.env.PORT || 10000;

// Security & Basic Middleware
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors());
app.use(express.json());

// Path Logger for debugging
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
});

// Absolute path for uploads
const uploadDir = path.resolve(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// 4. Serve uploads directory publicly
app.use('/uploads', express.static(uploadDir));

// Multer Setup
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

// --- API ROUTES ---

// 7. Health endpoint
app.get('/api/health', (req, res) => {
    res.status(200).json({
        status: 'ok',
        version: '1.0.4', // Final Fix Version
        message: 'PhotoStudio API is live'
    });
});

// 6. List uploaded files
app.get('/api/files', (req, res) => {
    try {
        const files = fs.readdirSync(uploadDir);
        const fileList = files.map(file => ({
            name: file,
            url: `${req.protocol}://${req.get('host')}/uploads/${file}`
        }));
        res.status(200).json({ success: true, count: files.length, files: fileList });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// 1, 2, 5. POST Upload Endpoint
app.post('/api/upload', upload.single('photo'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ success: false, error: 'Multipart field "photo" is missing' });
    }

    const fileUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;

    res.status(200).json({
        success: true,
        filename: req.file.filename,
        url: fileUrl
    });
});

// Redirect root to health
app.get('/', (req, res) => res.redirect('/api/health'));

// 8. 404 Fallback (Registered LAST)
app.use((req, res) => {
    console.log(`404 triggered for: ${req.method} ${req.url}`);
    res.status(404).send(`Cannot ${req.method} ${req.url}`);
});

// 9. Listen on PORT and 0.0.0.0
app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server v1.0.4 live on port ${PORT}`);
});
