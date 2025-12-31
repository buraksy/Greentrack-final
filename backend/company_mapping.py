"""
Gerçek şirket isimleri mapping'i
Company_1, Company_2 gibi isimleri gerçek şirket isimlerine çevirir
"""

# Türkiye'deki gerçek şirket ve kurum isimleri
COMPANY_NAMES = [
    # Belediyeler ve Kamu
    "İstanbul Büyükşehir Belediyesi",
    "Ankara Büyükşehir Belediyesi",
    "İzmir Büyükşehir Belediyesi",
    "Bursa Büyükşehir Belediyesi",
    "Antalya Büyükşehir Belediyesi",
    "Kocaeli Büyükşehir Belediyesi",
    "Adana Büyükşehir Belediyesi",
    
    # Holdingler
    "Koç Holding",
    "Sabancı Holding",
    "Anadolu Grubu",
    "Eczacıbaşı Holding",
    "Doğuş Holding",
    "Yıldız Holding",
    "Zorlu Holding",
    
    # Teknoloji
    "Turkcell",
    "Vodafone Türkiye",
    "Türk Telekom",
    "Trendyol",
    "Getir",
    "Hepsiburada",
    "Migros Teknoloji",
    
    # Enerji
    "Türkiye Petrolleri (TPAO)",
    "BOTAŞ",
    "Enerjisa",
    "Zorlu Enerji",
    "Akenerji",
    
    # Üretim
    "Arçelik",
    "Vestel",
    "Ford Otosan",
    "Tofaş",
    "Türk Traktör",
    "Eti Gıda",
    "Ülker",
    "Pınar",
    
    # Lojistik
    "THY (Türk Hava Yolları)",
    "Yurtiçi Kargo",
    "MNG Kargo",
    "Aras Kargo",
    "Sürat Kargo",
    "DHL Türkiye",
    
    # Perakende
    "Migros",
    "BİM",
    "A101",
    "Şok Marketler",
    "CarrefourSA",
    "Teknosa",
    
    # İnşaat
    "Enka İnşaat",
    "Limak İnşaat",
    "Yapı Merkezi",
    "GAMA Holding",
    
    # Sağlık
    "Acıbadem Sağlık Grubu",
    "Memorial Sağlık Grubu",
    "Liv Hospital",
    "Anadolu Sağlık",
    
    # Eğitim
    "Koç Üniversitesi",
    "Sabancı Üniversitesi",
    "Bilgi Üniversitesi",
    "ODTÜ",
    "Boğaziçi Üniversitesi",
    "İTÜ",
    
    # Finans
    "İş Bankası",
    "Garanti BBVA",
    "Akbank",
    "Yapı Kredi",
    "Ziraat Bankası",
    
    # Diğer
    "Türk Hava Yolları Teknik",
    "Türksat",
    "Türkcell Teknoloji",
    "Petkim",
    "Tüpraş",
    "Ereğli Demir Çelik",
    "Çimsa",
    "Akçansa",
]

# Sektör mapping'i
SECTOR_MAPPING = {
    "Logistics": ["THY (Türk Hava Yolları)", "Yurtiçi Kargo", "MNG Kargo", "Aras Kargo", "Sürat Kargo", "DHL Türkiye"],
    "Manufacturing": ["Arçelik", "Vestel", "Ford Otosan", "Tofaş", "Türk Traktör", "Eti Gıda", "Ülker", "Pınar", "Petkim", "Tüpraş", "Ereğli Demir Çelik", "Çimsa", "Akçansa"],
    "Technology": ["Turkcell", "Vodafone Türkiye", "Türk Telekom", "Trendyol", "Getir", "Hepsiburada", "Migros Teknoloji", "Türksat", "Türkcell Teknoloji"],
    "Retail": ["Migros", "BİM", "A101", "Şok Marketler", "CarrefourSA", "Teknosa"],
    "Energy": ["Türkiye Petrolleri (TPAO)", "BOTAŞ", "Enerjisa", "Zorlu Enerji", "Akenerji"],
}

def get_company_name_mapping() -> dict:
    """Company_1, Company_2 gibi isimleri gerçek şirket isimlerine map eder"""
    mapping = {}
    
    # Deterministik mapping - her Company_X için aynı şirket ismi
    # Company listesini döngüsel olarak kullan
    for i in range(1, 100):  # Company_1'den Company_99'a kadar
        company_key = f"Company_{i}"
        # Modulo ile döngüsel seçim
        selected_name = COMPANY_NAMES[(i - 1) % len(COMPANY_NAMES)]
        mapping[company_key] = selected_name
    
    return mapping

def get_sector_for_company(company_name: str) -> str:
    """Şirket ismine göre sektör belirle"""
    for sector, companies in SECTOR_MAPPING.items():
        if company_name in companies:
            return sector
    
    # Eğer belediyelerde ise Logistics (deterministik)
    if "Belediyesi" in company_name:
        # Belediye isminin hash'ine göre seç (deterministik)
        return "Logistics" if hash(company_name) % 2 == 0 else "Energy"
    
    # Eğer üniversite ise Technology
    if "Üniversitesi" in company_name or "Üniversite" in company_name:
        return "Technology"
    
    # Eğer banka ise Technology (finansal teknoloji)
    if "Bankası" in company_name or "Bank" in company_name:
        return "Technology"
    
    # Eğer holding ise Manufacturing
    if "Holding" in company_name:
        return "Manufacturing"
    
    # Eğer inşaat ise Manufacturing
    if "İnşaat" in company_name:
        return "Manufacturing"
    
    # Eğer sağlık ise Technology (sağlık teknolojisi)
    if "Sağlık" in company_name or "Hospital" in company_name:
        return "Technology"
    
    # Varsayılan olarak Manufacturing
    return "Manufacturing"

# Global mapping - her import'ta aynı mapping kullanılsın diye
_company_mapping = None

def get_mapping():
    """Singleton pattern ile mapping'i döndür"""
    global _company_mapping
    if _company_mapping is None:
        _company_mapping = get_company_name_mapping()
    return _company_mapping

