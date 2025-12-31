# 🚀 GreenTrack PRO - Kurulum ve Çalıştırma Rehberi

## ⚠️ ÖNEMLİ: İlk Kurulum

### 1. Backend Kurulumu

```bash
# Terminal 1: Backend klasörüne git
cd backend

# Python virtual environment oluştur
python3 -m venv venv

# Virtual environment'ı aktifleştir
# macOS/Linux:
source venv/bin/activate
# Windows:
venv\Scripts\activate

# Bağımlılıkları yükle
pip install -r ../requirements.txt

# Veritabanını sıfırla ve CSV'den import et (İLK ÇALIŞTIRMADA GEREKLİ)
python reset_db.py

# Backend'i başlat
python run.py
```

Backend `http://localhost:8000` adresinde çalışacak.

### 2. Frontend Kurulumu

```bash
# Terminal 2: Ana klasörde
npm install

# Frontend'i başlat
npm run dev
```

Frontend `http://localhost:3000` adresinde çalışacak.

## 🔧 Sorun Giderme

### Veritabanı Sıfırlama

Eğer şirket isimleri hala "Company_1" gibi görünüyorsa:

```bash
cd backend
python reset_db.py
```

Bu komut:
- Eski veritabanını siler
- Yeni veritabanı oluşturur
- CSV'den verileri gerçek şirket isimleriyle import eder

### Backend Çalışmıyor

1. Python versiyonunu kontrol edin: `python3 --version` (3.9+ olmalı)
2. Virtual environment aktif mi kontrol edin
3. Port 8000 kullanımda mı kontrol edin: `lsof -i :8000`

### Frontend Çalışmıyor

1. Node.js versiyonunu kontrol edin: `node --version` (18+ olmalı)
2. `node_modules` klasörünü silip tekrar yükleyin:
   ```bash
   rm -rf node_modules
   npm install
   ```

### AI Chat Mesajları Görünmüyor

1. Backend'in çalıştığından emin olun
2. Browser console'u açın (F12) ve hataları kontrol edin
3. Network tab'ında API çağrılarını kontrol edin

### Grafikler Boş Görünüyor

1. Backend'in çalıştığından emin olun
2. Veritabanında veri var mı kontrol edin:
   ```bash
   cd backend
   python -c "from database import SessionLocal; from models import Company; db = SessionLocal(); print(f'Şirket sayısı: {db.query(Company).count()}')"
   ```
3. Eğer 0 ise, `python reset_db.py` çalıştırın

## 📊 Veri Kontrolü

Veritabanında kaç şirket olduğunu kontrol etmek için:

```bash
cd backend
python -c "
from database import SessionLocal
from models import Company, EmissionRecord
db = SessionLocal()
print(f'Şirket sayısı: {db.query(Company).count()}')
print(f'Kayıt sayısı: {db.query(EmissionRecord).count()}')
print('\nİlk 5 şirket:')
for c in db.query(Company).limit(5).all():
    print(f'  - {c.name} ({c.sector})')
"
```

## 🎯 Hızlı Test

1. Backend: http://localhost:8000/docs - API dokümantasyonu açılmalı
2. Frontend: http://localhost:3000 - Dashboard görünmeli
3. AI Panel: Sağ üstteki "Gemini Assistant" butonuna tıklayın

## 💡 İpuçları

- İlk çalıştırmada mutlaka `python reset_db.py` çalıştırın
- Backend ve Frontend'i ayrı terminal'lerde çalıştırın
- Hata mesajlarını dikkatlice okuyun
- Browser console'u (F12) açık tutun






