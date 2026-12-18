import asyncio
import json
import logging
from core.scanner import run_scan

logging.basicConfig(level=logging.INFO)

async def test():
    auth_config = {
        "enabled": True,
        "login_path": "/",
        "username": "admin",
        "password": "admin123"
    }

    async for log in run_scan("http://localhost:5174/", auth_config=auth_config):
        data = json.loads(log)
        if data.get("type") == "endpoints":
            print(f"--- ENDPOINTS FOUND: {len(data['data'])} ---")
            for ep in data['data']:
                print(f"{ep['method']} {ep['url']}")
            print("---------------------------------")
        elif data.get("type") == "log":
            print(f"[LOG] {data}")

if __name__ == "__main__":
    asyncio.run(test())
