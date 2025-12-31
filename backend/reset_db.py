"""
Veritabanını sıfırla ve CSV'den tekrar import et
"""
import os
from database import SessionLocal, engine, Base
from services import import_csv_data

def reset_database():
    """Veritabanını sıfırla ve yeniden import et"""
    # Drop all tables
    print("Veritabanı tabloları siliniyor...")
    Base.metadata.drop_all(bind=engine)
    
    # Create tables
    print("Tablolar oluşturuluyor...")
    Base.metadata.create_all(bind=engine)
    
    # Import CSV data
    db = SessionLocal()
    try:
        print("CSV verisi import ediliyor...")
        import_csv_data(db)
        print("✅ Veritabanı başarıyla sıfırlandı ve veriler import edildi!")
    except Exception as e:
        print(f"❌ Hata: {e}")
        import traceback
        traceback.print_exc()
    finally:
        db.close()

if __name__ == "__main__":
    # Delete existing database file
    db_path = "./greentrack.db"
    if os.path.exists(db_path):
        os.remove(db_path)
        print(f"Eski veritabanı dosyası silindi: {db_path}")
    
    reset_database()






