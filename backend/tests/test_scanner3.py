import asyncio
import json
import logging
from core.scanner import run_scan

logging.basicConfig(level=logging.INFO)

async def test():
    # Use localhost:5173 which has some internal links to test crawling
    print("Testing scanner with crawling...")
    async for log in run_scan("http://localhost:5173/"):
        if "crawling" in log or "endpoints" in log:
            print("YIELD:", log[:200])

if __name__ == "__main__":
    asyncio.run(test())
