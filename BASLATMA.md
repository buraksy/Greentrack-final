# 🚀 GreenTrack PRO - Hızlı Başlatma Rehberi

## ⚡ Hızlı Başlatma (Önerilen)

### 1. Backend'i Başlat

**Seçenek A: Script ile (Kolay)**
```bash
./start_backend.sh
```

**Seçenek B: Manuel**
```bash
cd backend
source venv/bin/activate  # veya: source ../.venv/bin/activate
python run.py
```

**Seçenek C: Ana klasörden**
```bash
python run_backend.py
```

### 2. Frontend'i Başlat (Yeni Terminal)

```bash
npm install  # İlk kez çalıştırıyorsanız
npm run dev
```

## 📋 İlk Kurulum (Sadece İlk Kez)

### Backend Kurulumu

```bash
# Backend klasörüne git
cd backend

# Virtual environment oluştur (eğer yoksa)
python3 -m venv venv

# Aktifleştir
source venv/bin/activate

# Bağımlılıkları yükle
pip install -r ../requirements.txt

# ⚠️ ÖNEMLİ: Veritabanını sıfırla ve CSV'den import et
python reset_db.py

# Backend'i başlat
python run.py
```

### Frontend Kurulumu

```bash
# Ana klasörde
npm install
```

## 🔍 Sorun Giderme

### "run.py bulunamadı" hatası
- `cd backend` ile backend klasörüne gidin
- Veya `./start_backend.sh` scriptini kullanın

### "Module not found" hatası
- Virtual environment aktif mi kontrol edin: `which python`
- Bağımlılıkları yükleyin: `pip install -r ../requirements.txt`

### Port zaten kullanımda
- Backend: Port 8000'i kullanan process'i durdurun
- Frontend: Port 3000'i kullanan process'i durdurun

### Şirket isimleri "Company_1" görünüyor
```bash
cd backend
python reset_db.py
```

## ✅ Başarı Kontrolü

1. **Backend çalışıyor mu?**
   - Tarayıcıda açın: http://localhost:8000/docs
   - API dokümantasyonu görünmeli

2. **Frontend çalışıyor mu?**
   - Tarayıcıda açın: http://localhost:3000
   - Dashboard görünmeli

3. **Veriler yüklenmiş mi?**
   - Dashboard'da şirket sayısı 0'dan büyük olmalı
   - Şirket isimleri gerçek isimler olmalı (İstanbul Belediyesi, Koç Holding vs.)

## 🎯 Hızlı Komutlar

```bash
# Backend başlat
cd backend && source venv/bin/activate && python run.py

# Veritabanını sıfırla
cd backend && python reset_db.py

# Frontend başlat
npm run dev

# Her ikisini de başlat (script ile)
./start_backend.sh  # Terminal 1
npm run dev         # Terminal 2
```






