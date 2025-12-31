# GreenTrack PRO - AI Driven Eco-Management System

Modern, kapsamlı ve çalışan bir geri dönüşüm ve sürdürülebilirlik yönetim sistemi.

## 🚀 Özellikler

- **Modern Dashboard**: Gerçek zamanlı istatistikler, interaktif grafikler ve KPI kartları
- **Kurumsal CRM**: Şirket yönetimi, filtreleme, arama ve veri girişi
- **Gemini AI Asistanı**: Veri analizi, soru-cevap ve akıllı öneriler
- **RESTful API**: FastAPI ile güçlü backend API
- **SQLite Veritabanı**: CSV verisini otomatik import eden veritabanı sistemi
- **Responsive Tasarım**: Modern, dark mode destekli UI

## 📋 Gereksinimler

- Python 3.9+
- Node.js 18+
- npm veya yarn

## 🛠️ Kurulum

### ⚠️ ÖNEMLİ: İlk Kurulum Adımları

### 1. Backend Kurulumu

```bash
# Backend klasörüne git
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

# VERİTABANINI SIFIRLA VE CSV'DEN İMPORT ET (İLK ÇALIŞTIRMADA ZORUNLU!)
python reset_db.py

# Backend'i başlat
python run.py
```

**ÖNEMLİ:** İlk çalıştırmada mutlaka `python reset_db.py` çalıştırın! Bu komut:
- Eski veritabanını siler
- Yeni veritabanı oluşturur  
- CSV'deki "Company_1", "Company_2" gibi isimleri gerçek şirket isimlerine (İstanbul Belediyesi, Koç Holding vs.) çevirir
- Tüm verileri import eder

### 2. Frontend Kurulumu

```bash
# Ana klasöre dön
cd ..

# Bağımlılıkları yükle
npm install
# veya
yarn install
```

## 🏃 Çalıştırma

### Backend'i Başlat (Terminal 1)

```bash
cd backend
source venv/bin/activate  # Virtual environment aktif
python run.py
```

Backend `http://localhost:8000` adresinde çalışacak.

API dokümantasyonu: `http://localhost:8000/docs`

### Frontend'i Başlat (Terminal 2)

```bash
# Ana klasörde
npm run dev
# veya
yarn dev
```

Frontend `http://localhost:3000` adresinde çalışacak.

## 🔄 Veritabanını Sıfırlama

Eğer şirket isimleri hala "Company_1" gibi görünüyorsa veya veriler yanlışsa:

```bash
cd backend
python reset_db.py
```

Bu komut veritabanını sıfırlar ve CSV'den gerçek şirket isimleriyle tekrar import eder.

## 📁 Proje Yapısı

```
Greentrack final/
├── backend/                 # FastAPI backend
│   ├── main.py            # Ana API dosyası
│   ├── database.py        # Veritabanı konfigürasyonu
│   ├── models.py          # SQLAlchemy modelleri
│   ├── schemas.py         # Pydantic şemaları
│   ├── services.py        # İş mantığı
│   ├── ai_service.py      # Gemini AI entegrasyonu
│   └── run.py             # Development server
├── app/                    # Next.js app directory
│   ├── layout.tsx         # Root layout
│   ├── page.tsx           # Ana sayfa
│   └── globals.css         # Global stiller
├── components/            # React komponentleri
│   ├── Dashboard.tsx      # Dashboard sayfası
│   ├── CRM.tsx            # CRM modülü
│   ├── AIPanel.tsx        # AI asistan paneli
│   ├── Sidebar.tsx        # Yan menü
│   └── Header.tsx         # Üst başlık
├── lib/                   # Yardımcı fonksiyonlar
│   └── api.ts             # API client
├── greentrack_data.csv    # Veri dosyası
└── requirements.txt      # Python bağımlılıkları
```

## 🔧 Yapılandırma

### Gemini AI Key (Opsiyonel)

AI asistanını kullanmak için `.env` dosyasına Gemini API key ekleyin:

```env
GEMINI_API_KEY=your_api_key_here
```

API key olmadan sistem simülasyon modunda çalışır.

### API URL

Frontend'de API URL'ini değiştirmek için `.env.local` dosyası oluşturun:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

## 📊 Veri Yapısı

Sistem CSV dosyasından otomatik olarak veri import eder:
- Şirket bilgileri
- Emisyon kayıtları
- Enerji tüketimi
- Azalma hedefleri ve gerçekleşmeleri

## 🎨 Özellikler

### Dashboard
- Toplam şirket sayısı
- Toplam emisyon (CO2e)
- Enerji tüketimi
- Ortalama azalma oranı
- Zaman serisi grafikleri
- Sektör dağılımı
- En iyi performans gösteren şirketler

### CRM
- Şirket listesi
- Arama ve filtreleme
- Yeni şirket ekleme
- Detaylı görüntüleme

### AI Asistan
- Doğal dil sorguları
- Veri analizi
- Öneriler ve raporlar
- Gemini AI entegrasyonu

## 🐛 Sorun Giderme

### Şirket İsimleri "Company_1" Gibi Görünüyor
**Çözüm:** Veritabanını sıfırlayın:
```bash
cd backend
python reset_db.py
```

### Backend çalışmıyor
- Python versiyonunu kontrol edin (3.9+): `python3 --version`
- Virtual environment'ın aktif olduğundan emin olun
- Port 8000'in kullanılabilir olduğunu kontrol edin
- Hata mesajlarını dikkatlice okuyun

### Frontend çalışmıyor
- Node.js versiyonunu kontrol edin (18+): `node --version`
- `node_modules` klasörünü silip `npm install` tekrar çalıştırın
- Port 3000'in kullanılabilir olduğunu kontrol edin

### Veri görünmüyor / Grafikler boş
- Backend'in çalıştığından emin olun: http://localhost:8000/docs
- Veritabanını sıfırlayın: `cd backend && python reset_db.py`
- Browser console'u açın (F12) ve hataları kontrol edin

### AI Chat Mesajları Görünmüyor
- Backend'in çalıştığından emin olun
- Browser console'u açın (F12) ve Network tab'ında API çağrılarını kontrol edin
- API URL'in doğru olduğundan emin olun (varsayılan: http://localhost:8000)

## 📝 Lisans

Bu proje eğitim amaçlıdır.

## 👨‍💻 Geliştirme

Geliştirme için:
1. Backend'i `python backend/run.py` ile başlatın
2. Frontend'i `npm run dev` ile başlatın
3. Tarayıcıda `http://localhost:3000` adresine gidin

## 🔮 Gelecek Özellikler

- [ ] Kullanıcı kimlik doğrulama
- [ ] Raporlar modülü
- [ ] Email bildirimleri
- [ ] Export/Import özellikleri
- [ ] Gelişmiş analitikler

