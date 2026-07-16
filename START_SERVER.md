# How to Start the Server

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Start Local Server**:
   ```bash
   npm start
   ```

3. **Public Access via ngrok** (Recommended for temporary testing):
   - Sign up at [ngrok.com](https://ngrok.com).
   - Get your authtoken and install ngrok.
   - Run:
     ```bash
     ngrok http 3000
     ```
   - Copy the `https://xxxx.ngrok-free.app` URL and paste it into `PhotoUploadApi.kt` in the Android app.
