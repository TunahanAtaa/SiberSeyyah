import asyncio
from core.scanner import run_scan

async def main():
    auth = {"enabled": True, "username": "admin", "password": "password123", "login_path": "/"}
    async for msg in run_scan("http://localhost:5174/", use_tor=False, auth_config=auth):
        if '"type": "injection_targets"' in msg or '"type": "error"' in msg:
            print(">>>", msg)

if __name__ == "__main__":
    asyncio.run(main())
