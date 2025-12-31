# 🎨 Frontend Başlatma Rehberi

## ⚠️ ÖNEMLİ: Frontend'i Başlatmadan Önce

1. **Backend çalışıyor olmalı** (http://localhost:8000)
2. **Node modules yüklü olmalı**

## 🚀 Frontend'i Başlatma

### Adım 1: Bağımlılıkları Yükle (İlk Kez İse)

```bash
npm install
```

Bu işlem birkaç dakika sürebilir.

### Adım 2: Frontend'i Başlat

```bash
npm run dev
```

### Adım 3: Tarayıcıda Aç

Frontend başladığında şu mesajı göreceksiniz:
```
✓ Ready in 2.5s
○ Local:        http://localhost:3000
```

**Tarayıcıda şu adresi açın:**
```
http://localhost:3000
```

## 🔍 Sorun Giderme

### "npm run dev" çalışmıyor

**Hata: "command not found: next"**
```bash
npm install
```

**Hata: "Port 3000 already in use"**
```bash
# Port 3000'i kullanan process'i bul ve durdur
lsof -ti:3000 | xargs kill -9
# Sonra tekrar dene
npm run dev
```

**Hata: "Module not found"**
```bash
# node_modules'ı sil ve tekrar yükle
rm -rf node_modules
npm install
npm run dev
```

### Localhost açılmıyor

1. **Terminal'de hata var mı kontrol et**
   - `npm run dev` çalıştırdığınız terminale bakın
   - Kırmızı hata mesajları var mı?

2. **Doğru adresi kullan**
   - `http://localhost:3000` (http:// ile başlamalı)
   - `localhost:3000` (http:// olmadan da çalışabilir)

3. **Backend çalışıyor mu kontrol et**
   - Yeni bir tab'da: http://localhost:8000/docs
   - Bu açılıyorsa backend çalışıyor

4. **Port kontrolü**
   ```bash
   # Port 3000 kullanımda mı?
   lsof -i :3000
   ```

### Frontend başladı ama sayfa boş

1. Browser console'u aç (F12)
2. Hataları kontrol et
3. Network tab'ında API çağrılarını kontrol et
4. Backend'in çalıştığından emin ol

## ✅ Başarı Kontrolü

Frontend başarıyla çalışıyorsa:
- ✅ Terminal'de "Ready" mesajı görünür
- ✅ http://localhost:3000 açılır
- ✅ Dashboard görünür
- ✅ Şirket listesi yüklenir

## 📝 Hızlı Komutlar

```bash
# Frontend başlat
npm run dev

# Bağımlılıkları yükle
npm install

# Port temizle ve başlat
lsof -ti:3000 | xargs kill -9 && npm run dev
```






