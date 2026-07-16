#!/bin/bash
# Quick test script for the photo upload server

URL=${1:-"http://localhost:3000"}
FILE=${2:-"package.json"} # This will fail validation but test the response

echo "Testing Health Check..."
curl -s "$URL/api/health" | grep -q "ok" && echo "✅ Health OK" || echo "❌ Health Failed"

echo "Testing Upload (Negative test with non-image)..."
curl -s -X POST "$URL/api/upload" -F "photo=@$FILE" | grep -q "Only image files are allowed" && echo "✅ Validation OK" || echo "❌ Validation Failed"
