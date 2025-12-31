"""
Database configuration and session management
"""
from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
import os

SQLALCHEMY_DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./greentrack.db")

engine = create_engine(
    SQLALCHEMY_DATABASE_URL,
    connect_args={"check_same_thread": False} if "sqlite" in SQLALCHEMY_DATABASE_URL else {}
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

def init_db():
    """Initialize database with CSV data if empty"""
    from models import Company, EmissionRecord
    from services import import_csv_data
    import os
    
    db = SessionLocal()
    try:
        # Check if data exists
        company_count = db.query(Company).count()
        if company_count == 0:
            print("Veritabanı boş, CSV verisi import ediliyor...")
            import_csv_data(db)
            print("CSV verisi başarıyla import edildi!")
        else:
            print(f"Veritabanında {company_count} şirket bulunuyor. Import atlanıyor.")
    except Exception as e:
        print(f"Veritabanı başlatma hatası: {e}")
        import traceback
        traceback.print_exc()
    finally:
        db.close()

