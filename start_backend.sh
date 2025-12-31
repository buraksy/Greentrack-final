#!/bin/bash

# Backend başlatma scripti

echo "🌿 GreenTrack Backend başlatılıyor..."

cd backend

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
echo "📡 Backend başlatılıyor..."
python run.py






