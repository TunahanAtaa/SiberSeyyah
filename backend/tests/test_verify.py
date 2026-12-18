import asyncio
import json
from core.scanner import run_scan

async def test():
    auth_config = {
        "enabled": True,
        "login_path": "/login",
        "username": "admin",
        "password": "password"
    }

    async for log in run_scan("http://localhost:5174/", auth_config=auth_config):
        try:
            data = json.loads(log)
            if data.get("type") == "injection_targets":
                url = data.get("url", "")
                if "/search" in url or "/safe-search" in url:
                    print(f"URL: {url}")
                    for target in data.get("targets", []):
                        print(f" - {target.get('field_name')} (form_tag: {target.get('form_tag')})")
                    print("-" * 40)
        except Exception as e:
            pass

if __name__ == "__main__":
    asyncio.run(test())
