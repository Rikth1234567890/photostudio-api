#!/bin/bash
# Test script for PhotoStudio upload server

echo "🧪 Testing PhotoStudio Upload Server..."
echo ""

# Test 1: Health check
echo "Test 1: Health Check"
echo "────────────────────────────────────"
curl -s http://localhost:3000/api/health | jq '.' || echo "❌ Server not responding"
echo ""

# Test 2: Upload test image (if exists)
if [ -f "test-image.jpg" ]; then
  echo "Test 2: Upload Photo"
  echo "────────────────────────────────────"
  curl -s -X POST \
    http://localhost:3000/api/upload \
    -H "Content-Type: multipart/form-data" \
    -F "photo=@test-image.jpg" | jq '.'
  echo ""
else
  echo "Test 2: Skipped (create test-image.jpg to test upload)"
  echo ""
fi

# Test 3: List files
echo "Test 3: List Uploaded Files"
echo "────────────────────────────────────"
curl -s http://localhost:3000/api/files | jq '.'
echo ""

echo "✅ Testing complete!"
