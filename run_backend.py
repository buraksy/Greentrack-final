#!/usr/bin/env python3
"""
Backend başlatma scripti - Ana klasörden çalıştırılabilir
"""
import os
import sys

# Backend klasörüne geç
backend_dir = os.path.join(os.path.dirname(__file__), 'backend')
sys.path.insert(0, backend_dir)
os.chdir(backend_dir)

# Backend'i başlat
if __name__ == "__main__":
    print("🌿 GreenTrack Backend başlatılıyor...")
    print(f"📁 Çalışma dizini: {os.getcwd()}")
    print("📍 API: http://localhost:8000")
    print("📍 Docs: http://localhost:8000/docs")
    print("")
    
    try:
        import uvicorn
        uvicorn.run(
            "main:app",
            host="0.0.0.0",
            port=8000,
            reload=True
        )
    except ImportError as e:
        print(f"❌ Hata: {e}")
        print("")
        print("Lütfen bağımlılıkları yükleyin:")
        print("   cd backend")
        print("   source ../.venv/bin/activate")
        print("   pip install -r ../requirements.txt")
        sys.exit(1)
    except Exception as e:
        print(f"❌ Backend başlatılamadı: {e}")
        sys.exit(1)

