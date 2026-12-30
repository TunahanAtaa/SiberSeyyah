"""
routers/ws_scan.py
------------------
WebSocket router: /ws/scan

İstemci bağlanır, JSON ile {"action": "start_scan", "url": "..."} gönderir;
scanner motoru asenkron olarak sonuçları akışla geri iletir.
"""

import json
import logging
import re

from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from typing import Optional
from pydantic import BaseModel, HttpUrl, ValidationError

from core.scanner import run_scan

logger = logging.getLogger(__name__)

router = APIRouter()

# Paneli yalnızca bu bilgisayardan açılan sayfalar kullanabilir. WebSocket'e CORS
# uygulanmaz; bu denetim olmasa ziyaret edilen herhangi bir site tarama başlatabilirdi.
LOCAL_ORIGIN = r"https?://(localhost|127\.0\.0\.1|\[::1\])(:\d+)?"


# --------------------------------------------------------------------------- #
# İstek şeması (Pydantic ile doğrulama)
# --------------------------------------------------------------------------- #

class AuthConfig(BaseModel):
    enabled: bool = False
    login_path: str = ""
    username: str = ""
    password: str = ""


class ScanRequest(BaseModel):
    action: str
    url: HttpUrl  # Geçerli URL formatı zorunlu
    use_tor: bool = False
    auth: Optional[AuthConfig] = None


# --------------------------------------------------------------------------- #
# Yardımcı fonksiyonlar
# --------------------------------------------------------------------------- #

async def _send_error(ws: WebSocket, key: str, **kwargs) -> None:
    """İstemciye hata mesajı gönderir."""
    payload = {"type": "error", "key": key}
    payload.update(kwargs)
    await ws.send_text(json.dumps(payload, ensure_ascii=False))


# --------------------------------------------------------------------------- #
# WebSocket endpoint
# --------------------------------------------------------------------------- #

@router.websocket("/ws/scan")
async def ws_scan(websocket: WebSocket) -> None:
    """
    WebSocket tarama endpoint'i.

    Protokol:
      1. İstemci bağlanır.
      2. İstemci JSON gönderir: {"action": "start_scan", "url": "<hedef>"}
      3. Sunucu asenkron olarak log/durum mesajları akışlar.
      4. Tarama bitince {"type": "status", "key": "completed"}, hata aldıysa
         {"type": "status", "key": "failed"} gönderilir.
    """
    # Tarayıcı Origin başlığını her zaman gönderir; komut satırı araçlarında yoktur
    origin = websocket.headers.get("origin")
    if origin is not None and not re.fullmatch(LOCAL_ORIGIN, origin):
        logger.warning("Yerel olmayan sayfadan gelen bağlantı reddedildi: %r", origin)
        await websocket.close(code=1008)
        return

    await websocket.accept()
    logger.info("Yeni WebSocket bağlantısı kabul edildi.")

    try:
        # ------------------------------------------------------------------- #
        # 1. İstemciden başlangıç mesajını al
        # ------------------------------------------------------------------- #
        raw = await websocket.receive_text()

        try:
            data = json.loads(raw)
            request = ScanRequest(**data)
        except (json.JSONDecodeError, ValidationError) as exc:
            # str(ValidationError) gelen isteği (auth.password dahil) içerebilir;
            # yalnızca alan adı ve hata açıklaması kullanılır.
            if isinstance(exc, ValidationError):
                reason = "; ".join(
                    f"{'.'.join(str(part) for part in err['loc'])}: {err['msg']}"
                    for err in exc.errors(include_input=False, include_url=False, include_context=False)
                )
            else:
                reason = str(exc)
            logger.warning("Geçersiz istek: %s", reason)
            await _send_error(websocket, "invalid_request_format", exc_msg=reason)
            return

        if request.action != "start_scan":
            await _send_error(websocket, "unknown_action", action=request.action)
            return

        target_url = str(request.url)
        use_tor = request.use_tor
        auth_config = request.auth.model_dump() if request.auth else None
        logger.info("Tarama başlatıldı → %s (Tor: %s, Auth: %s)", target_url, use_tor, bool(auth_config and auth_config.get("enabled")))

        import asyncio

        # ------------------------------------------------------------------- #
        # 2. Tarama döngüsü — generator'dan gelen mesajları akışla ilet
        # ------------------------------------------------------------------- #
        async def consume_scan():
            try:
                async for message in run_scan(target_url, use_tor=use_tor, auth_config=auth_config):
                    await websocket.send_text(message)
                    logger.debug("Gönderildi: %s", message)
            except asyncio.CancelledError:
                logger.info("Tarama task iptal edildi.")

        scan_task = asyncio.create_task(consume_scan())
        
        # Dinleme döngüsü: İstemciden gelen mesajları ("stop_scan") kontrol et
        while not scan_task.done():
            try:
                # Kısa aralıklarla mesaj var mı diye kontrol et
                client_msg = await asyncio.wait_for(websocket.receive_text(), timeout=0.5)
                client_data = json.loads(client_msg)
                
                if client_data.get("action") == "stop_scan":
                    logger.info("Kullanıcı taramayı durdurdu, task iptal ediliyor...")
                    scan_task.cancel()
                    # Bilgi ver
                    await websocket.send_text(json.dumps({"type": "log", "key": "scan_stopped_by_user"}, ensure_ascii=False))
                    break
            except asyncio.TimeoutError:
                continue
            except Exception as e:
                logger.warning("Mesaj beklenirken kesinti: %s", e)
                break
                
        try:
            await scan_task
        except asyncio.CancelledError:
            pass

        # Döngü bitti — düzgün kapat (1006 yerine clean close)
        try:
            await websocket.close()
        except RuntimeError:
            pass
        logger.info("WebSocket bağlantısı düzgünce kapatıldı.")

    except WebSocketDisconnect:
        logger.info("İstemci bağlantıyı kapattı.")

    except Exception as exc:
        logger.exception("Beklenmedik hata: %s", exc)
        try:
            await _send_error(websocket, "unexpected_server_error")
        except Exception:
            pass  # Bağlantı zaten kapanmış olabilir

    finally:
        logger.info("WebSocket oturumu sonlandı.")
