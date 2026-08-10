import asyncio
import json
import logging
from core.scanner import run_scan

logging.basicConfig(level=logging.INFO)

async def test():
    # Test our crawling explicitly on a known page
    print("Testing crawling...")
    async for log in run_scan("https://example.com/"):
        if "crawling" in log or "endpoints" in log:
            print("YIELD:", log[:200])

if __name__ == "__main__":
    asyncio.run(test())
