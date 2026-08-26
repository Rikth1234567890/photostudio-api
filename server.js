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

// ROOT ROUTE FOR RENDER INTERNAL HEALTH CHECK (Mandatory for successful deploy)
app.get('/', (req, res) => {
    res.status(200).send('API_V1.0.8_LIVE');
});

app.get('/api/health', (req, res) => {
    res.status(200).json({ status: 'ok', version: '1.0.8' });
});

const uploadDir = path.resolve(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
app.use('/uploads', express.static(uploadDir));

const upload = multer({ dest: uploadDir });

app.post('/api/upload', upload.single('photo'), (req, res) => {
    if (!req.file) return res.status(400).json({ error: 'No field "photo"' });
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

app.use((req, res) => {
    res.status(404).send(`404_NOT_FOUND_ON_V1.0.8_${req.method}_${req.url}`);
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server v1.0.8 live on ${PORT}`);
});
