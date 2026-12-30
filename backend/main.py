"""
main.py
-------
SiberSeyyah — FastAPI uygulama giriş noktası.

Çalıştırmak için:
    uvicorn main:app --reload --host 0.0.0.0 --port 8000
"""

import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routers.ws_scan import router as ws_router

# --------------------------------------------------------------------------- #
# Logging yapılandırması
# --------------------------------------------------------------------------- #

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s  [%(levelname)-8s]  %(name)s — %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S",
)
logger = logging.getLogger("siberseyyah.main")


# --------------------------------------------------------------------------- #
# Uygulama yaşam döngüsü (lifespan)
# --------------------------------------------------------------------------- #

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Başlangıç ve kapanış kancaları."""
    logger.info("SiberSeyyah backend başlatıldı.")
    yield
    logger.info("SiberSeyyah backend kapatılıyor.")


# --------------------------------------------------------------------------- #
# FastAPI uygulaması
# --------------------------------------------------------------------------- #

app = FastAPI(
    title="SiberSeyyah API",
    description="Web uygulamalarında SQL Injection ve XSS arayan dinamik güvenlik analizi aracı",
    version="0.1.0",
    lifespan=lifespan,
)

# CORS — geliştirme ortamında tüm originsları izin ver;
# production'da origins listesini kısıtla.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --------------------------------------------------------------------------- #
# Router'ları kaydet
# --------------------------------------------------------------------------- #

app.include_router(ws_router, tags=["WebSocket"])


# --------------------------------------------------------------------------- #
# Sağlık kontrolü
# --------------------------------------------------------------------------- #

@app.get("/health", summary="Sağlık kontrolü")
async def health_check() -> dict:
    """Servisin ayakta olup olmadığını doğrular."""
    return {"status": "ok", "service": "SiberSeyyah API"}
