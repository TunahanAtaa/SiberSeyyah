import asyncio
import json
import logging
from core.scanner import run_scan

logging.basicConfig(level=logging.INFO)

async def test():
    # Use a real page with a login form to see the form_inventory output
    print("Testing scanner with form_inventory...")
    async for log in run_scan("http://localhost:5174/login"):
        if "crawling" in log or "endpoints" in log:
            print("YIELD:", log[:200])

if __name__ == "__main__":
    asyncio.run(test())
