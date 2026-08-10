"""
core/xss_dispatcher.py
------------------------
Faz 2 - XSS doğrulama modülü.
Injection targets listesindeki form alanlarına XSS payload'ı yazıp
gerçekten DOM'da JavaScript olarak çalışıp çalışmadığını doğrular.
"""

import random
import string
from playwright.async_api import async_playwright


def _rand_token(n=8):
    return ''.join(random.choices(string.ascii_lowercase + string.digits, k=n))


async def _locate_field(page, target: dict):
    """Hedefteki alanı, isim/id veya pozisyon bilgisine göre bulur."""
    identified_by_position = target.get("identified_by_position", False)
    param_name = target.get("param_name")

    if not identified_by_position:
        selector = f"[name='{param_name}'], #{param_name}"
        locator = page.locator(selector).first
    else:
        form_idx = target.get("form_index", 0)
        field_idx = target.get("field_index", 0)
        form_tag = target.get("form_tag", True)
        if form_tag:
            form_el = page.locator("form").nth(form_idx)
            locator = form_el.locator("input, textarea").nth(field_idx)
        else:
            locator = page.locator(
                "input[type='text'], input[type='search'], input:not([type]), textarea"
            ).nth(field_idx)

    if await locator.count() == 0:
        return None
    return locator


async def _login_if_needed(page, auth_config: dict, base_url: str):
    """Verilen auth bilgisiyle login olur. Form yoksa/başarısızsa sessizce devam eder."""
    if not auth_config or not auth_config.get("enabled"):
        return

    login_path = auth_config.get("login_path") or "/"
    from urllib.parse import urljoin
    login_url = urljoin(base_url, login_path)

    try:
        await page.goto(login_url, wait_until="domcontentloaded", timeout=15000)
        await page.wait_for_selector("form", timeout=5000)

        pw_input = page.locator("input[type='password']").first
        if await pw_input.count() == 0:
            return

        form = pw_input.locator("xpath=ancestor::form[1]")
        un_input = form.locator("input[type='text'], input[type='email']").first
        if await un_input.count() == 0:
            return

        await un_input.fill(auth_config.get("username", ""))
        await pw_input.fill(auth_config.get("password", ""))

        submit_btn = form.locator("button[type='submit'], input[type='submit']").first
        if await submit_btn.count() > 0:
            await submit_btn.click()
        else:
            await form.evaluate("f => f.submit()")

        await page.wait_for_timeout(1500)
    except Exception:
        pass


async def test_xss_form_target(browser, target: dict, auth_config: dict = None) -> dict:
    result = {
        "target": target,
        "vulnerable": False,
        "detection_method": None,
        "evidence": None,
    }

    token = _rand_token()
    payload = f'<img src=x onerror="window.__sbxss_{token}=true">'

    context = await browser.new_context(ignore_https_errors=True)
    page = await context.new_page()

    try:
        await _login_if_needed(page, auth_config, target["url"])

        await page.goto(target["url"], wait_until="domcontentloaded", timeout=15000)

        try:
            await page.wait_for_selector("form, input", timeout=5000)
        except Exception:
            pass

        locator = await _locate_field(page, target)
        if locator is None:
            result["error"] = "Alan bulunamadı"
            return result

        await locator.fill(payload)

        submit_btn = page.locator("button[type='submit'], input[type='submit']").first
        if await submit_btn.count() > 0:
            await submit_btn.click()
        else:
            await locator.press("Enter")

        await page.wait_for_timeout(1500)

        triggered = await page.evaluate(f"() => window.__sbxss_{token} === true")

        if triggered:
            result["vulnerable"] = True
            result["detection_method"] = "dom_execution"
            result["evidence"] = (
                f"Payload alana yazılıp gönderildiğinde tarayıcıda JavaScript çalıştı "
                f"(marker: __sbxss_{token})."
            )
    except Exception as e:
        result["error"] = str(e)
    finally:
        await context.close()

    return result


async def run_xss_tests(injection_targets: list, auth_config: dict = None) -> list:
    """
    Sadece arama/metin alanı türündeki FORM hedeflerine XSS testi uygular
    (login formu gibi ilgisiz alanları hariç tutar).
    auth_config verilirse, her hedefe gitmeden önce login olunur (korumalı
    sayfalara erişebilmek için).
    """
    form_targets = [
        t for t in injection_targets
        if t.get("method") == "FORM"
        and t.get("param_source") == "form_field"
        and t.get("field_type") in ("text", "email", "search", "textarea")
    ]

    results = []
    async with async_playwright() as pw:
        browser = await pw.chromium.launch(
            headless=True,
            args=["--no-sandbox", "--disable-dev-shm-usage", "--disable-gpu"],
        )
        try:
            for target in form_targets:
                res = await test_xss_form_target(browser, target, auth_config=auth_config)
                results.append(res)
        finally:
            await browser.close()

    return results