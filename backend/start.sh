#!/bin/bash

# Backend başlatma scripti - Backend klasöründen çalıştırılır

echo "🌿 GreenTrack Backend başlatılıyor..."

# Virtual environment kontrolü
if [ -d "venv" ]; then
    echo "Virtual environment bulundu, aktifleştiriliyor..."
    source venv/bin/activate
elif [ -d "../.venv" ]; then
    echo "Ana klasörde virtual environment bulundu, aktifleştiriliyor..."
    source ../.venv/bin/activate
else
    echo "⚠️  Virtual environment bulunamadı. Oluşturuluyor..."
    python3 -m venv venv
    source venv/bin/activate
    pip install -r ../requirements.txt
fi

# Backend'i başlat
echo "📡 Backend başlatılıyor (http://localhost:8000)..."
echo "📚 API Docs: http://localhost:8000/docs"
echo ""
python run.py






