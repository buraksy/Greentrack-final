# ✅ Backend Başlatma - KESIN ÇÖZÜM

## 🎯 Ana Klasörden Çalıştırma (KOLAY YOL)

Ana klasördeyken şunu çalıştırın:

```bash
python run_backend.py
```

VEYA

```bash
python3 run_backend.py
```

Bu script otomatik olarak:
- ✅ Backend klasörüne geçer
- ✅ Backend'i başlatır
- ✅ http://localhost:8000 adresinde çalışır

---

## 🔧 Manuel Yöntem (Eğer script çalışmazsa)

### Adım 1: Backend klasörüne git
```bash
cd backend
```

### Adım 2: Virtual environment aktifleştir
```bash
source ../.venv/bin/activate
```

Terminal'de `(.venv)` görünmeli.

### Adım 3: Backend'i başlat
```bash
python run.py
```

VEYA

```bash
python3 run.py
```

---

## ✅ Başarı Kontrolü

Backend başladığında terminal'de şunu göreceksiniz:

```
INFO:     Uvicorn running on http://0.0.0.0:8000
INFO:     Application startup complete.
```

Sonra tarayıcıda açın:
- **API Docs:** http://localhost:8000/docs
- **API:** http://localhost:8000

---

## ⚠️ Sorun Giderme

### "ModuleNotFoundError: No module named 'uvicorn'"
```bash
cd backend
source ../.venv/bin/activate
pip install -r ../requirements.txt
python run.py
```

### "Port 8000 already in use"
```bash
lsof -ti:8000 | xargs kill -9
python run_backend.py
```

### Virtual environment aktif değil
Terminal'de `(.venv)` görünmüyorsa:
```bash
source ../.venv/bin/activate
```

---

## 🚀 Hızlı Başlatma (Tek Komut)

```bash
cd backend && source ../.venv/bin/activate && python run.py
```

VEYA ana klasörden:

```bash
python run_backend.py
```

---

## 📝 Özet

**EN KOLAY YOL:**
```bash
python run_backend.py
```

Bu kadar! 🎉






