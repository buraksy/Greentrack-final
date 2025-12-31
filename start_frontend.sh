#!/bin/bash

echo "🎨 GreenTrack Frontend başlatılıyor..."

# Port 3000'i temizle
if lsof -Pi :3000 -sTCP:LISTEN -t >/dev/null 2>&1 ; then
    echo "⚠️  Port 3000 kullanımda, temizleniyor..."
    lsof -ti:3000 | xargs kill -9 2>/dev/null
    sleep 1
fi

# node_modules kontrolü
if [ ! -d "node_modules" ]; then
    echo "📦 Bağımlılıklar yükleniyor..."
    npm install
fi

# Frontend'i başlat
echo "🚀 Frontend başlatılıyor..."
echo "📍 Adres: http://localhost:3000"
echo ""
npm run dev






