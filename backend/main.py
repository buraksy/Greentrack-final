"""
GreenTrack Backend API
FastAPI ile oluşturulmuş geri dönüşüm yönetim sistemi API'si
"""
from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session
from typing import List, Optional
import os
from dotenv import load_dotenv

from database import SessionLocal, engine, init_db
from models import Base, Company, EmissionRecord
from schemas import (
    CompanyResponse, CompanyCreate, EmissionRecordResponse,
    DashboardStats, AIQueryRequest, AIQueryResponse
)
from services import (
    get_companies, get_company_by_id, create_company,
    get_emission_records, create_emission_record,
    get_dashboard_stats, search_companies
)
from ai_service import get_ai_response

load_dotenv()

# Load Gemini API key at startup - always reload from file
import os
gemini_key_file = os.path.join(os.path.dirname(__file__), '..', '.gemini_key')
if os.path.exists(gemini_key_file):
    with open(gemini_key_file, 'r') as f:
        api_key = f.read().strip()
        if api_key and len(api_key) > 30:
            os.environ['GEMINI_API_KEY'] = api_key
            print(f"✅ Gemini API key dosyadan yüklendi: {api_key[:20]}...{api_key[-10:]}")
        else:
            print("⚠️ API key dosyası boş veya geçersiz")
else:
    # Fallback to hardcoded key - yeni API key
    os.environ['GEMINI_API_KEY'] = "AIzaSyDyPifdO8EyKSTGIdb98jzTwYG2oS5COtk"
    print("✅ Gemini API key (hardcoded fallback) yüklendi")

# Database initialization
Base.metadata.create_all(bind=engine)
init_db()

app = FastAPI(
    title="GreenTrack API",
    description="Geri Dönüşüm ve Sürdürülebilirlik Yönetim Sistemi",
    version="2.0.0"
)

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Dependency
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@app.get("/")
async def root():
    return {
        "message": "GreenTrack API v2.0",
        "status": "operational",
        "endpoints": {
            "dashboard": "/api/dashboard/stats",
            "companies": "/api/companies",
            "emissions": "/api/emissions",
            "ai": "/api/ai/query"
        }
    }


@app.get("/api/dashboard/stats", response_model=DashboardStats)
async def get_dashboard_statistics(
    sector: Optional[str] = None,
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """Dashboard için genel istatistikleri getir"""
    try:
        stats = get_dashboard_stats(db, sector, start_date, end_date)
        return stats
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/companies", response_model=List[CompanyResponse])
async def list_companies(
    skip: int = 0,
    limit: int = 100,
    sector: Optional[str] = None,
    search: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """Şirket listesini getir (filtreleme ve arama ile)"""
    try:
        companies = get_companies(db, skip=skip, limit=limit, sector=sector, search=search)
        return companies
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/companies/{company_id}", response_model=CompanyResponse)
async def get_company(company_id: int, db: Session = Depends(get_db)):
    """Belirli bir şirketin detaylarını getir"""
    company = get_company_by_id(db, company_id)
    if not company:
        raise HTTPException(status_code=404, detail="Şirket bulunamadı")
    return company


@app.post("/api/companies", response_model=CompanyResponse)
async def add_company(company: CompanyCreate, db: Session = Depends(get_db)):
    """Yeni şirket ekle"""
    try:
        new_company = create_company(db, company)
        return new_company
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.get("/api/emissions", response_model=List[EmissionRecordResponse])
async def list_emissions(
    skip: int = 0,
    limit: int = 100,
    company_id: Optional[int] = None,
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """Emission kayıtlarını getir"""
    try:
        records = get_emission_records(
            db, skip=skip, limit=limit,
            company_id=company_id,
            start_date=start_date,
            end_date=end_date
        )
        return records
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/emissions", response_model=EmissionRecordResponse)
async def add_emission_record(record_data: dict, db: Session = Depends(get_db)):
    """Yeni emission kaydı ekle"""
    try:
        record = create_emission_record(db, record_data)
        return record
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.post("/api/ai/query", response_model=AIQueryResponse)
async def query_ai(query: AIQueryRequest, db: Session = Depends(get_db)):
    """Gemini AI ile sorgu yap"""
    try:
        response = await get_ai_response(query.query, db)
        return AIQueryResponse(response=response)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI servisi hatası: {str(e)}")


@app.post("/api/settings/gemini-key")
async def save_gemini_key(data: dict, db: Session = Depends(get_db)):
    """Gemini API anahtarını kaydet"""
    import os
    api_key = data.get('api_key', '')
    if api_key:
        os.environ['GEMINI_API_KEY'] = api_key
        # Dosyaya da kaydet
        try:
            key_file = os.path.join(os.path.dirname(__file__), '..', '.gemini_key')
            with open(key_file, 'w') as f:
                f.write(api_key)
        except Exception as e:
            print(f"API key dosyaya yazılamadı: {e}")
        return {"status": "success", "message": "API anahtarı kaydedildi"}
    return {"status": "error", "message": "API anahtarı boş olamaz"}


@app.get("/api/analytics/trends")
async def get_trends(
    period: str = "month",  # day, week, month, year
    db: Session = Depends(get_db)
):
    """Zaman serisi trend verilerini getir"""
    try:
        from services import get_trend_data
        trends = get_trend_data(db, period)
        return trends
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/analytics/distribution")
async def get_distribution(
    by: str = "sector",  # sector, waste_type, location
    db: Session = Depends(get_db)
):
    """Dağılım analizi verilerini getir"""
    try:
        from services import get_distribution_data
        distribution = get_distribution_data(db, by)
        return distribution
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

