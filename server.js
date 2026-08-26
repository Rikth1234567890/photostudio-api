const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 10000;

const uploadDir = path.resolve(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
app.use('/uploads', express.static(uploadDir));

const upload = multer({ dest: uploadDir });

// ROUTE 1: UPLOAD (HIGHEST PRIORITY)
app.post('/api/upload', upload.single('photo'), (req, res) => {
    if (!req.file) return res.status(400).json({ error: 'No photo' });
    res.status(201).json({
        success: true,
        filename: req.file.filename,
        url: `https://${req.get('host')}/uploads/${req.file.filename}`
    });
});

// ROUTE 2: HEALTH (Updated with Render Info)
app.get('/api/health', (req, res) => {
    res.json({
        status: "ok",
        version: "1.1.0",
        commit: process.env.RENDER_GIT_COMMIT || "unknown",
        branch: process.env.RENDER_GIT_BRANCH || "unknown",
        service: process.env.RENDER_SERVICE_NAME || "unknown"
    });
});

// ROUTE 3: FILES
app.get('/api/files', (req, res) => {
    const files = fs.readdirSync(uploadDir);
    res.json(files.map(f => ({ name: f, url: `https://${req.get('host')}/uploads/${f}` })));
});

// ROUTE 4: ROOT SIGNATURE
app.get('/', (req, res) => res.send('API_V1.1.0_ONLINE'));

// LAST FALLBACK
app.use((req, res) => {
    res.status(404).send(`CANNOT_${req.method}_${req.url}_1.1.0`);
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`v1.1.0 on ${PORT}`);
});
