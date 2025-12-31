#!/bin/bash
echo "🔍 Frontend durumu kontrol ediliyor..."
echo ""

# Node.js var mı?
if ! command -v node &> /dev/null; then
    echo "❌ Node.js bulunamadı!"
    exit 1
fi
echo "✅ Node.js: $(node --version)"

# npm var mı?
if ! command -v npm &> /dev/null; then
    echo "❌ npm bulunamadı!"
    exit 1
fi
echo "✅ npm: $(npm --version)"

# node_modules var mı?
if [ ! -d "node_modules" ]; then
    echo "⚠️  node_modules bulunamadı. Yükleniyor..."
    npm install
fi
echo "✅ node_modules mevcut"

# Port 3000 kullanımda mı?
if lsof -Pi :3000 -sTCP:LISTEN -t >/dev/null 2>&1 ; then
    echo "⚠️  Port 3000 zaten kullanımda!"
    echo "   Mevcut process'i durdurmak için: lsof -ti:3000 | xargs kill -9"
else
    echo "✅ Port 3000 boş"
fi

echo ""
echo "🚀 Frontend'i başlatmak için: npm run dev"
