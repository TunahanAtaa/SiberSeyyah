"""Yalnızca yerel sayfalar tarama başlatabilmeli. Çalıştırma (backend/ içinde): python -m unittest tests.test_origin"""

import unittest

from fastapi.testclient import TestClient
from starlette.websockets import WebSocketDisconnect

from main import app

client = TestClient(app)


def connects(origin: str | None) -> bool:
    headers = {} if origin is None else {"origin": origin}
    try:
        with client.websocket_connect("/ws/scan", headers=headers) as ws:
            ws.send_text("{}")  # Eksik istek: bağlantı kurulur ama tarama başlamaz
            return ws.receive_json()["key"] == "invalid_request_format"
    except WebSocketDisconnect:
        return False


class OriginTest(unittest.TestCase):
    def test_local_pages_and_cli_connect(self):
        for origin in ("http://localhost:5180", "http://127.0.0.1:4173", "http://[::1]:5180", None):
            self.assertTrue(connects(origin), origin)

    def test_other_sites_are_rejected(self):
        for origin in ("https://siber-seyyah.vercel.app", "http://localhost.example.com", "http://localhost:5180.example.com", "https://example.com", "null", ""):
            self.assertFalse(connects(origin), origin)


if __name__ == "__main__":
    unittest.main()
