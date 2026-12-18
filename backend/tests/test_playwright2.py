import asyncio
from playwright.async_api import async_playwright

async def test():
    async with async_playwright() as pw:
        browser = await pw.chromium.launch(headless=True)
        page = await browser.new_page()
        await page.goto("http://localhost:5174/login")
        await page.wait_for_selector("form", timeout=5000)
        content = await page.content()
        print(content)
        await browser.close()

asyncio.run(test())
