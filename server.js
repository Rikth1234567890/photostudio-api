const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const cors = require('cors');
const helmet = require('helmet');

const app = express();
const PORT = process.env.PORT || 10000;

app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors());
app.use(express.json());

// Plain logger - No prefix to ensure visibility
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
});

const uploadDir = path.resolve(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}
app.use('/uploads', express.static(uploadDir));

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

app.get('/api/health', (req, res) => {
    res.status(200).json({
        status: 'ok',
        version: '1.0.6', // Check for this version!
        message: 'PhotoStudio API is live'
    });
});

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

app.get('/', (req, res) => res.redirect('/api/health'));

// LAST Fallback
app.use((req, res) => {
    console.log(`404 triggered for: ${req.method} ${req.url}`);
    res.status(404).send(`Cannot ${req.method} ${req.url}`);
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server v1.0.6 live on port ${PORT}`);
});
