import asyncio
import json
import logging
from core.scanner import run_scan

logging.basicConfig(level=logging.INFO)

async def test():
    # Test on the dummy DAST test app dashboard assuming it is running at localhost:5174
    # Note: Login requires admin/password so we'll pass auth config to reach Dashboard
    print("Testing crawling on localhost:5174 (which has button navigations)...")
    
    auth_config = {
        "enabled": True,
        "login_path": "/login",
        "username": "admin",
        "password": "password"
    }

    async for log in run_scan("http://localhost:5174/", auth_config=auth_config):
        if "crawling" in log or "endpoints" in log:
            print("YIELD:", log[:200])

if __name__ == "__main__":
    asyncio.run(test())
