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

// ROUTE 2: HEALTH
app.get('/api/health', (req, res) => {
    res.status(200).json({ status: 'ok', version: '1.0.9' });
});

// ROUTE 3: FILES
app.get('/api/files', (req, res) => {
    const files = fs.readdirSync(uploadDir);
    res.json(files.map(f => ({ name: f, url: `https://${req.get('host')}/uploads/${f}` })));
});

// ROUTE 4: ROOT
app.get('/', (req, res) => res.send('SERVER_1.0.9_ACTIVE'));

// LAST FALLBACK
app.use((req, res) => {
    res.status(404).send(`CANNOT_${req.method}_${req.url}_1.0.9`);
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`v1.0.9 on ${PORT}`);
});
