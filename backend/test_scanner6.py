import asyncio
import json
import logging
from core.scanner import run_scan

logging.basicConfig(level=logging.INFO)

async def test():
    # Example.com has a link to https://www.iana.org/domains/example but it's a different domain so it won't crawl it
    # We need to run it against a local app with internal links to actually see the crawler in action
    print("Testing crawling on localhost:5173 (which should have same-origin links if React is set up)...")
    async for log in run_scan("http://localhost:5173"):
        if "crawling" in log or "endpoints" in log:
            print("YIELD:", log[:200])

if __name__ == "__main__":
    asyncio.run(test())
