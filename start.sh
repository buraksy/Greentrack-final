#!/bin/bash

# GreenTrack PRO Startup Script

echo "🌿 GreenTrack PRO başlatılıyor..."

# Backend'i arka planda başlat
echo "📡 Backend başlatılıyor..."
cd backend
python run.py &
BACKEND_PID=$!
cd ..

# Frontend'i başlat
echo "🎨 Frontend başlatılıyor..."
npm run dev &
FRONTEND_PID=$!

echo "✅ Sistem başlatıldı!"
echo "📡 Backend: http://localhost:8000"
echo "🎨 Frontend: http://localhost:3000"
echo ""
echo "Durdurmak için Ctrl+C tuşlarına basın"

# Process'leri temizle
trap "kill $BACKEND_PID $FRONTEND_PID" EXIT

wait






