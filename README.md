# 📸 PhotoStudio Upload Server

Production-ready photo upload server for the PhotoStudio Android app.

## Features

✅ **File Upload** - Accept photo uploads via multipart/form-data  
✅ **Security** - Helmet, CORS, rate limiting, file validation  
✅ **Error Handling** - Comprehensive error messages  
✅ **File Management** - List and delete uploaded files  
✅ **Production Ready** - Environment variables, logging, graceful shutdown  

---

## 🚀 Quick Start

### 1. Install Dependencies

```bash
cd server
npm install
```

### 2. Configure Environment (Optional)

```bash
cp .env.example .env
```

Edit `.env` to customize:
```env
PORT=3000
UPLOAD_DIR=./uploads
```

### 3. Start Server

**Development mode** (with auto-reload):
```bash
npm run dev
```

**Production mode**:
```bash
npm start
```

### 4. Verify Server is Running

Open browser: http://localhost:3000/api/health

You should see:
```json
{
  "status": "ok",
  "message": "PhotoStudio Upload Server is running",
  "version": "1.0.0"
}
```

---

## 📡 API Endpoints

### 1. Health Check

```http
GET /api/health
```

**Response**:
```json
{
  "status": "ok",
  "message": "PhotoStudio Upload Server is running",
  "version": "1.0.0",
  "uptime": 123.456,
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### 2. Upload Photo (Main Endpoint)

```http
POST /api/upload
Content-Type: multipart/form-data

Field name: photo
File: image file
```

**Success Response (200)**:
```json
{
  "success": true,
  "message": "Upload successful",
  "file": {
    "filename": "photo_1705315800000_123456789.jpg",
    "originalName": "IMG_20240115_103000.jpg",
    "size": 2048576,
    "sizeFormatted": "2.05 MB",
    "mimetype": "image/jpeg",
    "uploadedAt": "2024-01-15T10:30:00.000Z",
    "url": "http://localhost:3000/uploads/photo_1705315800000_123456789.jpg"
  }
}
```

**Error Response (400)**:
```json
{
  "success": false,
  "error": "File too large. Maximum size is 10MB.",
  "code": "FILE_TOO_LARGE"
}
```

### 3. List Uploaded Files

```http
GET /api/files
```

**Response**:
```json
{
  "success": true,
  "count": 5,
  "files": [
    {
      "filename": "photo_1705315800000_123456789.jpg",
      "size": 2048576,
      "sizeFormatted": "2.05 MB",
      "uploadedAt": "2024-01-15T10:30:00.000Z",
      "url": "http://localhost:3000/uploads/photo_1705315800000_123456789.jpg"
    }
  ]
}
```

### 4. Delete File

```http
DELETE /api/files/:filename
```

**Response**:
```json
{
  "success": true,
  "message": "File deleted successfully",
  "filename": "photo_1705315800000_123456789.jpg"
}
```

### 5. Access Uploaded File

```http
GET /uploads/:filename
```

Returns the image file directly.

---

## 🧪 Testing

### Using cURL

**Upload a photo**:
```bash
curl -X POST \
  http://localhost:3000/api/upload \
  -H "Content-Type: multipart/form-data" \
  -F "photo=@/path/to/your/image.jpg"
```

**Health check**:
```bash
curl http://localhost:3000/api/health
```

**List files**:
```bash
curl http://localhost:3000/api/files
```

### Using Postman

1. Create new POST request
2. URL: `http://localhost:3000/api/upload`
3. Body → form-data
4. Add field: `photo` (type: File)
5. Select image file
6. Send

---

## 🔧 Configuration

### Environment Variables

Create `.env` file:

```env
# Server Configuration
PORT=3000
UPLOAD_DIR=./uploads
NODE_ENV=production
```

### File Validation

**Allowed Types**: JPEG, JPG, PNG, WebP, GIF, BMP  
**Max File Size**: 10MB  
**Max Files**: 1 per request  

Modify in `server.js`:
```javascript
const upload = multer({ 
  storage: storage,
  limits: { 
    fileSize: 10 * 1024 * 1024, // Change size here
    files: 1
  },
  fileFilter: fileFilter
});
```

### Rate Limiting

**Default**: 50 uploads per 15 minutes per IP

Modify in `server.js`:
```javascript
const uploadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 50 // Change limit here
});
```

---

## 📱 Configure Android App

### Update BASE_URL

**File**: `app/src/main/java/com/example/photostudio/data/PhotoUploadApi.kt`

**For local development**:
```kotlin
const val BASE_URL = "http://YOUR_COMPUTER_IP:3000/api/"
// Example: "http://192.168.1.100:3000/api/"
```

**For production**:
```kotlin
const val BASE_URL = "https://your-domain.com/api/"
```

**Important**: 
- Use your computer's local IP (not `localhost`) for Android testing
- Must end with `/`
- Use HTTPS in production

### Find Your IP Address

**Windows**:
```bash
ipconfig
```
Look for "IPv4 Address"

**Mac/Linux**:
```bash
ifconfig | grep inet
```

**Example**:
If your IP is `192.168.1.100` and server runs on port `3000`:
```kotlin
const val BASE_URL = "http://192.168.1.100:3000/api/"
```

---

## 🚀 Deployment

### Option 1: Heroku

1. Create `Procfile`:
```
web: node server.js
```

2. Deploy:
```bash
heroku create photostudio-server
git push heroku main
```

3. Get URL:
```
https://photostudio-server.herokuapp.com/api/
```

### Option 2: DigitalOcean

1. Create Droplet (Ubuntu)
2. Install Node.js
3. Clone your server code
4. Install dependencies: `npm install`
5. Use PM2: `pm2 start server.js`
6. Configure nginx as reverse proxy
7. Enable SSL with Let's Encrypt

### Option 3: AWS EC2

1. Launch EC2 instance
2. Install Node.js
3. Upload server code
4. Run with PM2 or systemd
5. Configure security groups (port 3000)
6. Use Elastic IP
7. Add SSL certificate

### Option 4: Vercel (Serverless)

Requires modification to serverless format. Not recommended for file uploads.

---

## 🔒 Security Recommendations

### Production Checklist

- [ ] Enable HTTPS (SSL certificate)
- [ ] Use environment variables for secrets
- [ ] Implement authentication (API keys or JWT)
- [ ] Add input validation
- [ ] Enable CORS only for your domain
- [ ] Set up monitoring and logging
- [ ] Configure firewall rules
- [ ] Regular security updates
- [ ] Backup uploaded files
- [ ] Implement file cleanup (delete old files)

### Add API Key Authentication (Optional)

```javascript
// In server.js, add before upload endpoint:
const authenticateApiKey = (req, res, next) => {
  const apiKey = req.headers['x-api-key'];
  if (apiKey !== process.env.API_KEY) {
    return res.status(401).json({
      success: false,
      error: 'Unauthorized'
    });
  }
  next();
};

// Use middleware:
app.post('/api/upload', authenticateApiKey, upload.single('photo'), ...);
```

Then in Android app, add header:
```kotlin
@Headers("x-api-key: YOUR_API_KEY")
@POST("upload")
suspend fun uploadPhoto(...)
```

---

## 📊 Monitoring

### Log Upload Activity

All uploads are logged to console:
```
📸 Photo uploaded: photo_1705315800000_123456789.jpg (2.05 MB)
```

### Check Disk Usage

```bash
du -sh uploads/
```

### Monitor Server

Use PM2 for production:
```bash
pm2 start server.js --name photostudio-server
pm2 logs photostudio-server
pm2 monit
```

---

## 🐛 Troubleshooting

### Issue: "Cannot find module 'express'"

**Solution**: Install dependencies
```bash
npm install
```

### Issue: "EADDRINUSE: address already in use"

**Solution**: Port 3000 is already in use
```bash
# Change PORT in .env or:
PORT=3001 npm start
```

### Issue: "Permission denied" creating uploads directory

**Solution**: Check write permissions
```bash
chmod 755 uploads/
```

### Issue: Android app can't connect

**Solutions**:
- ✅ Use computer's IP, not `localhost`
- ✅ Phone and computer on same WiFi
- ✅ Firewall allows port 3000
- ✅ Server is running
- ✅ BASE_URL ends with `/`

### Issue: "File too large"

**Solution**: Increase limit in server.js
```javascript
fileSize: 20 * 1024 * 1024, // 20MB
```

---

## 📁 Project Structure

```
server/
├── server.js           # Main server file
├── package.json        # Dependencies
├── .env.example        # Environment template
├── .gitignore         # Git ignore rules
├── README.md          # This file
└── uploads/           # Uploaded files (created automatically)
```

---

## 🔄 Automatic Cleanup (Optional)

Add file cleanup to delete old uploads:

```javascript
// In server.js, add cron job
const cleanupOldFiles = () => {
  const maxAge = 30 * 24 * 60 * 60 * 1000; // 30 days
  
  fs.readdir(UPLOAD_DIR, (err, files) => {
    if (err) return;
    
    files.forEach(file => {
      const filepath = path.join(UPLOAD_DIR, file);
      const stats = fs.statSync(filepath);
      const age = Date.now() - stats.birthtime.getTime();
      
      if (age > maxAge) {
        fs.unlink(filepath, () => {
          console.log(`🗑️  Deleted old file: ${file}`);
        });
      }
    });
  });
};

// Run cleanup daily
setInterval(cleanupOldFiles, 24 * 60 * 60 * 1000);
```

---

## 📝 Notes

- Server stores files locally in `uploads/` directory
- Files are named with timestamp and random ID for uniqueness
- Original filenames are preserved in response
- No database required - stateless server
- Supports concurrent uploads with rate limiting
- Production-ready with error handling and logging

---

## 📞 Support

### Common Questions

**Q: Do I need a database?**  
A: No, files are stored directly on the filesystem.

**Q: Can I deploy to free hosting?**  
A: Yes! Heroku, Railway, Render all have free tiers.

**Q: How do I enable HTTPS?**  
A: Use nginx with Let's Encrypt, or deploy to Heroku/Vercel which provide SSL automatically.

**Q: Can I customize the field name?**  
A: Yes, change `upload.single('photo')` to `upload.single('yourFieldName')` but also update Android app.

---

## 📜 License

MIT License - Free to use and modify

---

**Server Ready!** 🚀 Run `npm install` and `npm start` to begin!
