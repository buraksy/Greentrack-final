# 🔧 Frontend Başlatma Sorunu - Çözüm

## ❌ Sorun: Localhost açılmıyor

**Neden:** Port 3000 zaten kullanımda!

## ✅ Çözüm Adımları

### 1. Port'u Temizle

```bash
lsof -ti:3000 | xargs kill -9
```

### 2. Frontend'i Başlat

```bash
npm run dev
```

### 3. Tarayıcıda Aç

```
http://localhost:3000
```

## 🚀 Hızlı Çözüm (Tek Komut)

```bash
# Port'u temizle ve başlat
lsof -ti:3000 | xargs kill -9 && npm run dev
```

VEYA script kullan:

```bash
./start_frontend.sh
```

## 📋 Kontrol Listesi

- [ ] Backend çalışıyor mu? → http://localhost:8000/docs
- [ ] Port 3000 temizlendi mi?
- [ ] `npm run dev` çalıştırıldı mı?
- [ ] Terminal'de "Ready" mesajı görünüyor mu?
- [ ] Tarayıcıda http://localhost:3000 açıldı mı?

## ⚠️ Hala Çalışmıyorsa

1. **Terminal'deki hata mesajını kontrol et**
   - `npm run dev` çalıştırdığınız terminale bakın
   - Kırmızı hata var mı?

2. **Browser console'u aç (F12)**
   - Console tab'ında hata var mı?
   - Network tab'ında API çağrıları başarılı mı?

3. **Backend kontrolü**
   ```bash
   # Backend çalışıyor mu?
   curl http://localhost:8000/
   ```






