# PhotoStudio Upload Server

A production-ready Node.js/Express backend for handling photo uploads from the PhotoStudio Android app.

## Features
- **Multipart Upload**: Handles `multipart/form-data` using `multer`.
- **Validation**: Strict image-only validation (JPEG, PNG, WebP, GIF, BMP).
- **Security**: Includes `helmet`, `cors`, and `express-rate-limit`.
- **Health Checks**: `/api/health` endpoint for monitoring.
- **Static Storage**: Automatically saves and serves files from the `/uploads` directory.

## Deployment to Render.com (Recommended for 2026)
1. **Push to GitHub**: Create a repository and push this `server/` directory content.
2. **New Web Service**: In Render dashboard, select your repository.
3. **Build Command**: `npm install`
4. **Start Command**: `node server.js`
5. **Environment Variables**: Add `PORT` (usually 10000).
6. **Health Check Path**: Set to `/api/health`.

## Usage
- **Health Check**: `GET /api/health`
- **Upload Photo**: `POST /api/upload` (Field name: `photo`)
