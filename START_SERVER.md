# 🚀 Quick Start Guide - PhotoStudio Upload Server

## Step 1: Install Node.js

**Download**: https://nodejs.org/ (LTS version)

**Verify installation**:
```bash
node --version
npm --version
```

## Step 2: Install Dependencies

```bash
cd server
npm install
```

This will install:
- express (web server)
- multer (file uploads)
- cors (cross-origin support)
- helmet (security)
- express-rate-limit (rate limiting)
- dotenv (environment variables)

## Step 3: Start Server

```bash
npm start
```

You should see:
```
╔════════════════════════════════════════════════════════════════╗
║                                                                ║
║           📸 PhotoStudio Upload Server Running 📸              ║
║                                                                ║
╚════════════════════════════════════════════════════════════════╝

🚀 Server listening on port 3000
📁 Upload directory: C:\...\photostudio\server\uploads
```

## Step 4: Find Your IP Address

**Windows Command Prompt**:
```cmd
ipconfig
```

Look for "IPv4 Address" (e.g., 192.168.1.100)

**PowerShell**:
```powershell
Get-NetIPAddress -AddressFamily IPv4 | Where-Object {$_.InterfaceAlias -like "*Wi-Fi*" -or $_.InterfaceAlias -like "*Ethernet*"}
```

## Step 5: Update Android App

**File**: `app/src/main/java/com/example/photostudio/data/PhotoUploadApi.kt`

**Line 21**, change:
```kotlin
const val BASE_URL = "https://your-server-address.com/api/"
```

**To** (using your IP from Step 4):
```kotlin
const val BASE_URL = "http://192.168.1.100:3000/api/"
```

**Important**: Replace `192.168.1.100` with YOUR actual IP address!

## Step 6: Test Upload

**From browser**: http://localhost:3000/api/health

**From phone**: Make sure phone and computer are on the same WiFi!

## Troubleshooting

**Server won't start?**
- Check if port 3000 is already in use
- Try: `PORT=3001 npm start`

**Can't connect from phone?**
- ✅ Phone and computer on same WiFi?
- ✅ Using computer's IP (not localhost)?
- ✅ Firewall allows port 3000?
- ✅ Server is running?

**Need help?**
See full README.md for detailed documentation.

---

**That's it!** Server is ready to accept photo uploads! 🎉
