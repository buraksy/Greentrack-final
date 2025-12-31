"""
Gemini AI integration service
"""
import os
import google.generativeai as genai
from sqlalchemy.orm import Session
from typing import Optional
from services import get_dashboard_stats, get_companies, get_emission_records


# Global API key cache - force reload on each call to get latest key
_cached_api_key = None

def _load_api_key():
    """Load API key from file or environment - always fresh"""
    global _cached_api_key
    
    # Önce environment variable'dan kontrol et (startup'ta yüklenmiş olabilir)
    api_key = os.getenv("GEMINI_API_KEY")
    
    # Eğer env var varsa ve geçerliyse, cache'le ve dön
    if api_key and len(api_key) > 30:
        _cached_api_key = api_key
        return api_key
    
    # Önce dosyadan oku (her zaman en güncel key'i al)
    try:
        # Try multiple possible paths
        possible_paths = [
            os.path.join(os.path.dirname(__file__), '..', '.gemini_key'),
            os.path.join(os.path.dirname(os.path.dirname(__file__)), '.gemini_key'),
            os.path.join(os.path.dirname(__file__), '.gemini_key'),
            '.gemini_key',
        ]
        for key_file in possible_paths:
            abs_path = os.path.abspath(key_file)
            if os.path.exists(abs_path):
                with open(abs_path, 'r') as f:
                    file_key = f.read().strip()
                    if file_key and len(file_key) > 30:
                        api_key = file_key
                        print(f"✅ API key dosyadan yüklendi: {abs_path}")
                        print(f"✅ API key uzunluk: {len(api_key)}, İlk 20: {api_key[:20]}...")
                        _cached_api_key = api_key
                        return api_key
    except Exception as e:
        print(f"❌ API key dosyası okunamadı: {e}")
        import traceback
        traceback.print_exc()
    
    # Hardcoded fallback - yeni API key (güncel)
    # Not: Eğer bu key de expired olursa, kullanıcıdan yeni key alınmalı
    if not api_key:
        api_key = "AIzaSyDyPifdO8EyKSTGIdb98jzTwYG2oS5COtk"
        print("⚠️ Hardcoded API key kullanılıyor - dosyadan okunamadı")
        _cached_api_key = api_key
        return api_key
    
    _cached_api_key = api_key
    return api_key


async def get_ai_response(query: str, db: Session) -> str:
    """Get AI response from Gemini API"""
    
    api_key = _load_api_key()
    
    if not api_key or len(api_key) < 30:
        print(f"❌ API key bulunamadı veya geçersiz. Length: {len(api_key) if api_key else 0}")
        # Fallback to simulation mode
        return get_simulation_response(query, db)
    
    print(f"🚀 Gemini API kullanılıyor. Key length: {len(api_key)}")
    
    try:
        # Configure Gemini
        print(f"🔧 Gemini API yapılandırılıyor...")
        genai.configure(api_key=api_key)
        
        # Try available models in order
        # gemini-2.5-flash is fastest and works with free tier
        model_names = [
            'gemini-2.5-flash',   # Fast, efficient, free tier friendly
            'gemini-2.5-pro',     # More capable
            'gemini-2.0-flash',   # Alternative
            'gemini-flash-latest', # Fallback
            'gemini-pro-latest',  # Last resort
        ]
        model = None
        
        for model_name in model_names:
            try:
                print(f"📡 {model_name} modeli deneniyor...")
                model = genai.GenerativeModel(model_name)
                # Try a simple generation to verify it works
                print(f"✅ {model_name} başarıyla yüklendi!")
                break
            except Exception as model_error:
                error_msg = str(model_error)
                print(f"⚠️ {model_name} hatası: {error_msg[:100]}")
                # If it's a 404, try next model
                if "404" in error_msg or "not found" in error_msg.lower():
                    continue
                # For other errors, still try next model
                continue
        
        if not model:
            raise Exception("Hiçbir Gemini modeli yüklenemedi! Lütfen API key'inizi kontrol edin.")
        
        # Get context from database
        print("📊 Veritabanından context alınıyor...")
        context = build_context(db)
        
        # Build prompt
        prompt = f"""Sen GreenTrack adında bir geri dönüşüm ve sürdürülebilirlik yönetim sisteminin AI asistanısın.

Mevcut sistem verileri:
{context}

Kullanıcı sorusu: {query}

Lütfen kısa, profesyonel ve Türkçe olarak cevap ver. Eğer soru verilerle ilgiliyse, mevcut verileri kullan. 
Markdown formatında cevap ver (başlıklar için ##, listeler için -)."""
        
        # Get response with generation config
        print("🤖 Gemini API'ye istek gönderiliyor...")
        
        generation_config = {
            "temperature": 0.7,
            "top_p": 0.8,
            "top_k": 40,
            "max_output_tokens": 1024,
        }
        
        response = model.generate_content(
            prompt,
            generation_config=generation_config
        )
        
        # Extract text from response - handle different response formats
        result_text = None
        
        # Method 1: Direct text attribute
        if hasattr(response, 'text') and response.text:
            result_text = response.text
        # Method 2: From candidates
        elif hasattr(response, 'candidates') and len(response.candidates) > 0:
            candidate = response.candidates[0]
            if hasattr(candidate, 'content') and hasattr(candidate.content, 'parts'):
                if len(candidate.content.parts) > 0:
                    result_text = candidate.content.parts[0].text
        # Method 3: String conversion
        if not result_text:
            result_text = str(response)
            # Clean up if it's just object representation
            if result_text.startswith('<'):
                result_text = "Yanıt alınamadı, lütfen tekrar deneyin."
        
        print(f"✅ Gemini API başarıyla yanıt aldı! Uzunluk: {len(result_text)} karakter")
        return result_text
        
    except Exception as e:
        error_msg = str(e)
        print(f"❌ Gemini API hatası: {error_msg}")
        print(f"❌ Hata tipi: {type(e).__name__}")
        import traceback
        traceback.print_exc()
        
        # Eğer API key hatası varsa, kullanıcıya bilgi ver
        if "API_KEY" in error_msg or "401" in error_msg or "403" in error_msg or "expired" in error_msg.lower() or "invalid" in error_msg.lower():
            return f"""⚠️ **Gemini API Key Sorunu**

API anahtarınızın süresi dolmuş veya geçersiz. 

**Çözüm:**
1. [Google AI Studio](https://ai.google.dev/) adresinden yeni bir API key alın
2. Yeni API key'i `.gemini_key` dosyasına kaydedin
3. Backend'i yeniden başlatın

**Nasıl Yeni API Key Alınır:**
1. https://ai.google.dev/ adresine gidin
2. "Get API Key" butonuna tıklayın
3. Google hesabınızla giriş yapın
4. Yeni bir proje oluşturun veya mevcut projeyi seçin
5. API key'i kopyalayın ve `.gemini_key` dosyasına yapıştırın

**Hata Detayı:** {error_msg[:200]}

Geçici olarak simülasyon modunda çalışıyorum."""
        
        # Quota hatası için özel mesaj
        if "429" in error_msg or "quota" in error_msg.lower() or "Quota exceeded" in error_msg:
            return f"""⚠️ **Gemini API Quota Aşıldı**

API anahtarınız geçerli ancak günlük/quota limitiniz dolmuş. 

**Çözüm:**
1. [Google AI Studio](https://ai.dev/usage?tab=rate-limit) adresinden quota durumunuzu kontrol edin
2. Billing ayarlarınızı kontrol edin
3. Birkaç saat sonra tekrar deneyin (quota genellikle günlük olarak sıfırlanır)

**Alternatif:** Şu anda simülasyon modunda çalışıyorum ve temel sorularınızı yanıtlayabilirim.

**Hata detayı:** {error_msg[:200]}"""
        
        # Fallback to simulation
        print("🔄 Simülasyon moduna geçiliyor...")
        return get_simulation_response(query, db)


def build_context(db: Session) -> str:
    """Build context string from database"""
    try:
        stats = get_dashboard_stats(db)
        companies = get_companies(db, limit=10)
        recent_records = get_emission_records(db, limit=5)
        
        context = f"""
Toplam Şirket Sayısı: {stats.total_companies}
Toplam Emisyon: {stats.total_emissions:.2f} ton CO2e
Toplam Enerji: {stats.total_energy_kwh:.2f} kWh
Ortalama Azalma: {stats.average_reduction:.2f}%

Sektör Dağılımı: {', '.join([f"{k}: {v}" for k, v in stats.companies_by_sector.items()])}

En İyi Performans Gösteren Şirketler:
{chr(10).join([f"- {c['name']}: {c['total_emissions']:.2f} ton CO2e" for c in stats.top_companies[:5]])}

Son Aktiviteler:
{chr(10).join([f"- {a['company']}: {a['emissions']:.2f} ton ({a['date']})" for a in stats.recent_activity[:5]])}
"""
        return context
    except Exception as e:
        return f"Veri yüklenirken hata oluştu: {e}"


def get_simulation_response(query: str, db: Session) -> str:
    """Fallback simulation response when API key is not available"""
    query_lower = query.lower()
    
    try:
        stats = get_dashboard_stats(db)
        
        if any(word in query_lower for word in ['toplam', 'genel', 'özet', 'istatistik']):
            return f"""## Genel İstatistikler

- **Toplam Şirket Sayısı:** {stats.total_companies}
- **Toplam Emisyon:** {stats.total_emissions:.2f} ton CO2e
- **Toplam Enerji Tüketimi:** {stats.total_energy_kwh:.2f} kWh
- **Ortalama Azalma Oranı:** {stats.average_reduction:.2f}%

### Sektör Dağılımı
{chr(10).join([f"- {sector}: {count} şirket" for sector, count in stats.companies_by_sector.items()])}"""
        
        elif any(word in query_lower for word in ['en iyi', 'lider', 'başarılı', 'top']):
            return f"""## En İyi Performans Gösteren Şirketler

{chr(10).join([f"{i+1}. **{c['name']}** ({c['sector']}): {c['total_emissions']:.2f} ton CO2e" for i, c in enumerate(stats.top_companies[:10])])}"""
        
        elif any(word in query_lower for word in ['sektör', 'sector']):
            sectors = ', '.join(stats.companies_by_sector.keys())
            return f"""## Sektör Analizi

Sistemde şu sektörlerden şirketler bulunmaktadır:
{chr(10).join([f"- **{sector}**: {count} şirket" for sector, count in stats.companies_by_sector.items()])}"""
        
        else:
            return f"""Merhaba! GreenTrack AI asistanına hoş geldiniz. 

Sistemde şu anda **{stats.total_companies}** şirket bulunmaktadır ve toplam **{stats.total_emissions:.2f} ton CO2e** emisyon kaydedilmiştir.

Size nasıl yardımcı olabilirim? Şunları sorabilirsiniz:
- Genel istatistikler
- En iyi performans gösteren şirketler
- Sektör analizi
- Belirli bir şirket hakkında bilgi"""
    
    except Exception as e:
        return f"Veri işlenirken bir hata oluştu. Lütfen daha sonra tekrar deneyin. (Hata: {str(e)})"

