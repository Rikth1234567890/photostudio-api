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

app.use((req, res, next) => {
    console.log(`[V1.0.7] ${req.method} ${req.url}`);
    next();
});

const uploadDir = path.resolve(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
app.use('/uploads', express.static(uploadDir));

const upload = multer({ dest: uploadDir });

// --- ROUTES ---

app.get('/api/health', (req, res) => {
    res.status(200).json({ status: 'ok', version: '1.0.7', sig: 'VERIFIED' });
});

app.post('/api/upload', upload.single('photo'), (req, res) => {
    if (!req.file) return res.status(400).send('No file uploaded under field "photo"');
    res.status(201).json({
        success: true,
        filename: req.file.filename,
        url: `https://photostudio-api.onrender.com/uploads/${req.file.filename}`
    });
});

app.get('/api/files', (req, res) => {
    const files = fs.readdirSync(uploadDir);
    res.json(files.map(f => ({ name: f, url: `https://photostudio-api.onrender.com/uploads/${f}` })));
});

app.get('/', (req, res) => res.redirect('/api/health'));

// 404 CATCH-ALL
app.use((req, res) => {
    console.log(`404: ${req.method} ${req.url}`);
    res.status(404).send(`CANNOT_FIND_${req.method}_${req.url}_V1.0.7`);
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server v1.0.7 live on ${PORT}`);
});
