import asyncio
from playwright.async_api import async_playwright

async def test():
    async with async_playwright() as pw:
        browser = await pw.chromium.launch(headless=True)
        page = await browser.new_page()
        await page.goto("http://localhost:5173/login", wait_until="networkidle")
        content = await page.content()
        print(content)
        await browser.close()

asyncio.run(test())
