import asyncio
import json
import logging
from core.scanner import run_scan

logging.basicConfig(level=logging.INFO)

async def test():
    # Login at localhost:5173 directly
    auth_config = {
        "enabled": True,
        "login_path": "/login",
        "username": "admin",
        "password": "password"
    }

    async for log in run_scan("http://localhost:5173/login", auth_config=auth_config):
        if "crawling" in log or "endpoints" in log:
            print("YIELD:", log[:200])

if __name__ == "__main__":
    asyncio.run(test())
