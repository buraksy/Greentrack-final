#!/bin/bash

echo "🌿 GreenTrack Backend başlatılıyor..."
echo ""

# Virtual environment kontrolü
if [ -d "../.venv" ]; then
    echo "✅ Ana klasördeki virtual environment bulundu"
    source ../.venv/bin/activate
elif [ -d "venv" ]; then
    echo "✅ Backend klasöründe virtual environment bulundu"
    source venv/bin/activate
else
    echo "⚠️  Virtual environment bulunamadı. Oluşturuluyor..."
    python3 -m venv venv
    source venv/bin/activate
    pip install -r ../requirements.txt
fi

echo ""
echo "📡 Backend başlatılıyor..."
echo "📍 API: http://localhost:8000"
echo "📍 Docs: http://localhost:8000/docs"
echo ""

python run.py






