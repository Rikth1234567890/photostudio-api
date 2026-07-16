const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Security and Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Rate limiting to prevent abuse
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 50, // limit each IP to 50 requests per windowMs
    message: { success: false, error: 'Too many requests, please try again later.' },
    standardHeaders: true,
    legacyHeaders: false,
});
app.use('/api/', limiter);

// Ensure uploads directory exists
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir);
}

// Serve uploaded files statically
app.use('/uploads', express.static(uploadDir));

// Multer configuration
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const fileFilter = (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/bmp'];
    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Only image files are allowed (JPEG, PNG, WebP, GIF, BMP)'), false);
    }
};

const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

// 1. Health check endpoint (Mandatory)
app.get('/api/health', (req, res) => {
    res.status(200).json({
        status: 'ok',
        message: 'PhotoStudio Upload Server is running',
        version: '1.0.0',
        uptime: process.uptime(),
        timestamp: new Date().toISOString()
    });
});

// 2. Photo upload endpoint (Mandatory)
app.post('/api/upload', upload.single('photo'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ success: false, error: 'No file uploaded under the field name "photo"' });
    }
    
    const fileUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;

    res.status(200).json({
        success: true,
        message: 'Upload successful',
        file: {
            filename: req.file.filename,
            originalName: req.file.originalname,
            size: req.file.size,
            sizeFormatted: (req.file.size / 1024).toFixed(2) + ' KB',
            mimetype: req.file.mimetype,
            uploadedAt: new Date().toISOString(),
            url: fileUrl
        }
    });
}, (error, req, res, next) => {
    // Multer error handling
    if (error instanceof multer.MulterError) {
        return res.status(400).json({ success: false, error: `Upload error: ${error.message}` });
    }
    res.status(400).json({ success: false, error: error.message });
});

// Root redirect to health
app.get('/', (req, res) => res.redirect('/api/health'));

app.listen(PORT, '0.0.0.0', () => {
    console.log(`=========================================`);
    console.log(`PhotoStudio Upload Server is LIVE`);
    console.log(`Port: ${PORT}`);
    console.log(`Health Check: http://localhost:${PORT}/api/health`);
    console.log(`Upload API: http://localhost:${PORT}/api/upload`);
    console.log(`=========================================`);
});
