# 🚀 Backend Başlatma - Hızlı Çözüm

## ❌ Sorun: `run.py` bulunamadı

**Neden:** `run.py` dosyası `backend` klasöründe, ama siz ana klasörde çalıştırmaya çalışıyorsunuz.

## ✅ Çözüm (3 Yöntem)

### Yöntem 1: Script ile (EN KOLAY) ⭐

```bash
cd backend
./baslat.sh
```

### Yöntem 2: Manuel Adımlar

```bash
# 1. Backend klasörüne git
cd backend

# 2. Virtual environment aktifleştir (ana klasördeki .venv'yi kullan)
source ../.venv/bin/activate

# 3. Backend'i başlat
python run.py
```

### Yöntem 3: Tek Komut

```bash
cd backend && source ../.venv/bin/activate && python run.py
```

## 📋 Adım Adım

1. **Terminal'de şunu yazın:**
   ```bash
   cd backend
   ```

2. **Virtual environment aktifleştirin:**
   ```bash
   source ../.venv/bin/activate
   ```
   Terminal'de `(.venv)` görünmeli.

3. **Backend'i başlatın:**
   ```bash
   python run.py
   ```

4. **Başarılı oldu mu kontrol edin:**
   - Terminal'de şunu görmelisiniz:
     ```
     INFO:     Uvicorn running on http://0.0.0.0:8000
     ```
   - Tarayıcıda açın: http://localhost:8000/docs

## ⚠️ Hala Çalışmıyorsa

### Virtual environment aktif değil
```bash
# Kontrol et
which python
# Backend klasöründeyken şunu görmeli:
# /Users/burakss/Desktop/Greentrack final/.venv/bin/python
```

### Bağımlılıklar eksik
```bash
cd backend
source ../.venv/bin/activate
pip install -r ../requirements.txt
python run.py
```

### Port 8000 kullanımda
```bash
lsof -ti:8000 | xargs kill -9
cd backend
source ../.venv/bin/activate
python run.py
```

## 🎯 Özet

**Backend klasörüne git → Virtual environment aktifleştir → python run.py**

```bash
cd backend
source ../.venv/bin/activate
python run.py
```

Bu kadar! 🚀






