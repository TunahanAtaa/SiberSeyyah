"""
core/scanner.py
---------------
Asenkron tarama motoru — Playwright tabanlı gerçek tarayıcı entegrasyonu.

Tasarım:
  - Playwright işlemleri tek bir izole try-except Exception as e: bloğunda yer alır.
  - Hata oluşursa hemen {"type": "error", "message": f"Playwright Çöktü: {str(e)}"} gönderilir.
  - İşlem güvenli "1000" çıkışı için ws_scan'deki await websocket.close()'a iletilir.
"""

from __future__ import annotations

import json
import logging
import base64
from typing import AsyncGenerator
from core.dispatcher import run_sqli_tests
from core.xss_dispatcher import run_xss_tests

from playwright.async_api import async_playwright

logger = logging.getLogger(__name__)


def _log(key: str, **kwargs) -> str:
    payload = {"type": "log", "key": key}
    payload.update(kwargs)
    return json.dumps(payload, ensure_ascii=False)


def _status(key: str, **kwargs) -> str:
    payload = {"type": "status", "key": key}
    payload.update(kwargs)
    return json.dumps(payload, ensure_ascii=False)


async def run_scan(url: str, use_tor: bool = False, auth_config: dict = None) -> AsyncGenerator[str, None]:
    """
    Playwright ile hedef URL'yi çalıştırıp loglarını websocket üzerinden gönderen ana generator.
    """
    logger.info("Playwright tarama başlatılıyor → %s (Tor: %s)", url, use_tor)
    yield _log("scan_started")

    browser = None

    try:
        async with async_playwright() as pw:
            yield _log("headless_chromium_started")

            launch_args = {
                "headless": True,
                "args": [
                    "--no-sandbox",
                    "--disable-dev-shm-usage",
                    "--disable-gpu",
                ]
            }

            if use_tor:
                launch_args["proxy"] = {"server": "socks5://127.0.0.1:9050"}
                yield _log("tor_active")

            browser = await pw.chromium.launch(**launch_args)
            context = await browser.new_context(
                user_agent=(
                    "Mozilla/5.0 (X11; Linux x86_64) "
                    "AppleWebKit/537.36 (KHTML, like Gecko) "
                    "Chrome/124.0.0.0 Safari/537.36 EduScan/1.0"
                ),
                ignore_https_errors=True,
            )
            page = await context.new_page()

            endpoints = []
            seen_endpoints = set()
            injection_targets = []
            seen_targets = set()

            def filter_requests(req):
                if req.resource_type not in ["xhr", "fetch"]:
                    return

                url_lower = req.url.lower()
                from urllib.parse import urlparse
                path_lower = urlparse(req.url).path.lower()

                if path_lower.endswith((".js", ".css", ".svg", ".png", ".ico", ".map")):
                    return
                if any(p in url_lower for p in ["/@vite", "/@react-refresh", "/node_modules/.vite"]):
                    return

                key = (req.method, req.url)
                if key not in seen_endpoints:
                    seen_endpoints.add(key)
                    endpoints.append({"method": req.method, "url": req.url})

            page.on("request", filter_requests)

            auth_blocked = []
            seen_auth_blocked = set()

            def filter_responses(res):
                if res.status in (401, 403):
                    key = (res.request.method, res.url)
                    if key not in seen_auth_blocked:
                        seen_auth_blocked.add(key)
                        auth_blocked.append({
                            "method": res.request.method,
                            "url": res.url,
                            "status": res.status
                        })

            page.on("response", filter_responses)

            yield _log("target_rendering", target_url=url)

            # Takılı kalmayı önlemek adına timeout limitini yönet
            timeout_ms = 60_000 if use_tor else 15_000

            captured_auth_token = None

            if auth_config and auth_config.get("enabled"):
                yield json.dumps({"type": "log", "message": "[TARAYICI] Oturum açma denemesi yapılıyor..."}, ensure_ascii=False)
                try:
                    provided_login_path = auth_config.get("login_path")
                    if not provided_login_path:
                        # Boş string veya None durumunda sırayla denenecek path'ler
                        login_paths_to_try = ["/", "/login", "/signin", "/giris"]
                    else:
                        login_paths_to_try = [provided_login_path]

                    from urllib.parse import urljoin

                    login_success = False
                    last_error = None

                    for lp in login_paths_to_try:
                        login_url = urljoin(url, lp)
                        try:
                            await page.goto(login_url, wait_until="domcontentloaded", timeout=timeout_ms)

                            try:
                                await page.wait_for_selector("form", timeout=5000)
                            except:
                                pass  # Timeout, will check if forms exist below anyway

                            forms = await page.locator("form").all()
                            login_form = None
                            username_locator = None
                            password_locator = None

                            for form in forms:
                                pw_inputs = form.locator("input[type='password']")
                                pw_count = await pw_inputs.count()

                                if pw_count == 1:
                                    login_form = form
                                    password_locator = pw_inputs.first

                                    # 1. Autocomplete ile ara
                                    un_auto = form.locator("input[autocomplete='username']")
                                    if await un_auto.count() > 0:
                                        username_locator = un_auto.first
                                    else:
                                        # 2. Text veya Email tipindeki ilk input
                                        un_fallback = form.locator("input[type='text'], input[type='email']")
                                        if await un_fallback.count() > 0:
                                            username_locator = un_fallback.first

                                    break  # Doğru form bulundu

                            if login_form and username_locator and password_locator:
                                # Log attributes to verify structural detection
                                un_attrs = await username_locator.evaluate("el => el.getAttributeNames().reduce((acc, name) => { acc[name] = el.getAttribute(name); return acc; }, {})")
                                pw_attrs = await password_locator.evaluate("el => el.getAttributeNames().reduce((acc, name) => { acc[name] = el.getAttribute(name); return acc; }, {})")
                                logger.info("Login formu tespit edildi (%s). Username Attributes: %s | Password Attributes: %s", login_url, un_attrs, pw_attrs)

                                un_name = un_attrs.get("name") or un_attrs.get("id") or "__login_username"
                                pw_name = pw_attrs.get("name") or pw_attrs.get("id") or "__login_password"

                                for pname, ptype in [(un_name, "text"), (pw_name, "password")]:
                                    target_key = (login_url, "FORM", pname)
                                    if target_key not in seen_targets:
                                        seen_targets.add(target_key)
                                        injection_targets.append({
                                            "url": login_url,
                                            "method": "FORM",
                                            "param_name": pname,
                                            "param_source": "login_form",
                                            "field_type": ptype,
                                            "form_index": 0,
                                            "field_index": 0 if ptype == "text" else 1,
                                            "identified_by_position": False
                                        })

                                await username_locator.fill(auth_config.get("username", ""))
                                await password_locator.fill(auth_config.get("password", ""))

                                try:
                                    async with page.expect_response(
                                        lambda r: "/login" in r.url and r.request.method == "POST",
                                        timeout=5000
                                    ) as response_info:
                                        submit_btn = login_form.locator("button[type='submit'], input[type='submit']").first
                                        if await submit_btn.count() > 0:
                                            await submit_btn.click()
                                        else:
                                            await login_form.evaluate("f => f.submit()")

                                    login_response = await response_info.value
                                    try:
                                        login_json = await login_response.json()
                                        captured_auth_token = login_json.get("token")
                                        logger.info("Auth token yakalandı: %s...", (captured_auth_token or "")[:15])
                                    except Exception:
                                        pass

                                    # Login formunun GERÇEK backend endpoint'ini injection_targets'a ekle
                                    real_login_endpoint = login_response.url
                                    for it in injection_targets:
                                        if it.get("param_source") == "login_form" and it.get("url") == login_url:
                                            it["backend_url"] = real_login_endpoint
                                except Exception as e:
                                    logger.warning("Login response yakalanamadı: %s", str(e))
                                    submit_btn = login_form.locator("button[type='submit'], input[type='submit']").first
                                    if await submit_btn.count() > 0:
                                        await submit_btn.click()
                                    else:
                                        await login_form.evaluate("f => f.submit()")

                                await page.wait_for_timeout(2000)  # Give it a moment to navigate if it's SPA
                                await page.wait_for_load_state("domcontentloaded", timeout=timeout_ms)

                                yield json.dumps({"type": "log", "message": f"[TARAYICI] Oturum açma denemesi tamamlandı ({lp})."}, ensure_ascii=False)
                                logger.info("Login denemesi yapıldı -> %s", login_url)
                                login_success = True
                                break  # Form bulundu ve işlem yapıldı, diğer path'lere gerek yok
                            else:
                                logger.info("Login formu bulunamadı: %s", login_url)
                                # Form yoksa bir sonraki path'i denemeye devam et
                                continue

                        except Exception as e:
                            logger.warning("Path %s denerken hata: %s", lp, str(e))
                            last_error = e
                            continue

                    if not login_success:
                        if last_error:
                            yield json.dumps({"type": "error", "message": "Giriş başarısız, bilgileri kontrol edin."}, ensure_ascii=False)
                            logger.warning("Login denemesinde hata (parola loglanmıyor): %s", str(last_error))
                        else:
                            yield json.dumps({"type": "log", "message": "[HATA] Login formu otomatik tespit edilemedi."}, ensure_ascii=False)
                            logger.warning("Verilen path'lerde login formu tespit edilemedi.")
                finally:
                    if "password" in auth_config:
                        auth_config["password"] = ""  # Clean up password in memory

            response = None
            if not (auth_config and auth_config.get('enabled') and login_success):
                response = await page.goto(url, wait_until="domcontentloaded", timeout=timeout_ms)

            # Ekran görüntüsü al ve frontend'e base64 olarak ilet
            try:
                screenshot_bytes = await page.screenshot(type='jpeg', quality=60)
                b64_image = base64.b64encode(screenshot_bytes).decode('utf-8')
                yield json.dumps({"type": "screenshot", "data": b64_image}, ensure_ascii=False)
            except Exception as e:
                logger.warning("Ekran görüntüsü alınamadı: %s", str(e))

            status_code = response.status if response else "?"
            yield _log("http_response", status_code=status_code)

            def add_form_targets(form_inventory, page_url):
                for form_idx, form in enumerate(form_inventory):
                    for field_idx, field in enumerate(form["fields"]):
                        if field["type"] in ("text", "email", "search", "password", "textarea"):
                            identifier = field.get("name") or field.get("id")
                            using_fallback = False
                            if not identifier:
                                # İsim/id yoksa, sayfa+form+field indexine göre yedek kimlik üret
                                identifier = f"__field_{form_idx}_{field_idx}"
                                using_fallback = True

                            target_key = (page_url, "FORM", identifier)
                            if target_key not in seen_targets:
                                seen_targets.add(target_key)
                                injection_targets.append({
                                    "url": page_url,
                                    "method": "FORM",
                                    "param_name": identifier,
                                    "param_source": "form_field",
                                    "form_tag": form.get("form_tag", True),
                                    "field_type": field["type"],
                                    "form_index": form_idx,
                                    "field_index": field_idx,
                                    "identified_by_position": using_fallback
                                })

            # Form field envanterini çıkar ve gönder
            async def extract_page_stats():
                title = await page.title()

                form_inventory = await page.evaluate('''() => {
                    const inventory = [];

                    // 1. Önce mevcut mantıkla <form> etiketlerini say (varsa)
                    const forms = document.querySelectorAll('form');
                    forms.forEach(form => {
                        const inputs = form.querySelectorAll('input, textarea, select, button');
                        const fieldList = [];
                        inputs.forEach(i => {
                            const name = i.getAttribute('name');
                            const typeAttr = i.getAttribute('type') || i.tagName.toLowerCase();
                            const idAttr = i.getAttribute('id');
                            const placeholder = i.getAttribute('placeholder');
                            fieldList.push({"name": name, "type": typeAttr, "id": idAttr, "placeholder": placeholder});
                        });
                        if (fieldList.length > 0) {
                            inventory.push({"fields": fieldList, "form_tag": true});
                        }
                    });

                    // 2. Form etiketi olmasa bile tüm input/textarea'ları topla
                    const freeInputs = Array.from(document.querySelectorAll('input, textarea'));
                    const groups = new Map();

                    freeInputs.forEach(el => {
                        const container = el.closest('div') || document.body;
                        if (!groups.has(container)) {
                            groups.set(container, []);
                        }
                        const name = el.getAttribute('name');
                        const typeAttr = el.getAttribute('type') || el.tagName.toLowerCase();
                        const idAttr = el.getAttribute('id');
                        const placeholder = el.getAttribute('placeholder');
                        groups.get(container).push({"name": name, "type": typeAttr, "id": idAttr, "placeholder": placeholder});
                    });

                    // 3. Bunları "sözde form" (pseudo-form) olarak grupla
                    for (const fieldList of groups.values()) {
                        if (fieldList.length > 0) {
                            inventory.push({"fields": fieldList, "form_tag": false});
                        }
                    }

                    return inventory;
                }''')

                add_form_targets(form_inventory, page.url)
                return _log("page_stats", title=title, form_inventory=form_inventory, page_url=page.url)

            yield await extract_page_stats()

            # Dinlenen ağ isteklerini frontend'e "endpoints" tipinde ilet
            yield json.dumps({"type": "endpoints", "data": endpoints}, ensure_ascii=False)

            final_url = page.url
            if final_url != url:
                yield _log("redirect", final_url=final_url)

            # Crawl logic
            from urllib.parse import urlparse, urljoin
            base_domain = urlparse(url).netloc
            visited = {url, final_url}
            visited_buttons = set()
            queue = []

            # Helper to extract links and buttons on a given page
            async def discover_new_routes(current_url_str):
                # 1. Extract regular links
                try:
                    links = await page.locator("a").all()
                    for link in links:
                        try:
                            href = await link.get_attribute("href")
                            if href:
                                full_url = urljoin(current_url_str, href)
                                parsed = urlparse(full_url)
                                if parsed.netloc == base_domain and full_url not in visited and full_url not in queue:
                                    queue.append(full_url)
                        except:
                            pass
                except Exception as e:
                    logger.warning(f"Error extracting links on {current_url_str}: {e}")

            # Helper to extract and click buttons
            async def interact_with_buttons(current_url_str):
                try:
                    yield _log("buttons_found_on_page", page_url=current_url_str,
                                button_texts=[await b.inner_text() for b in await page.locator("button").all()])
                    buttons = await page.locator("button").all()
                    for idx in range(len(buttons)):
                        # Re-locate buttons because DOM might have changed after go_back
                        fresh_buttons = await page.locator("button").all()
                        yield _log("button_loop_iteration", idx=idx,
                                    total_buttons=len(fresh_buttons), page_url=current_url_str)
                        if idx >= len(fresh_buttons):
                            break
                        btn = fresh_buttons[idx]

                        try:
                            btn_text = await btn.inner_text()
                            btn_id = await btn.get_attribute("id")
                            btn_hash = f"{btn_id or ''}_{btn_text or ''}".strip()

                            if not btn_hash or btn_hash in visited_buttons:
                                yield _log("button_skipped", reason="empty_hash" if not btn_hash else "already_visited",
                                            button_text=btn_text, btn_hash=btn_hash, page_url=current_url_str)
                                continue

                            visited_buttons.add(btn_hash)

                            # Click the button
                            await btn.click(timeout=3000)
                            yield _log("button_clicked", button_text=btn_text, page_url=current_url_str)
                            await page.wait_for_timeout(1000)  # Give it a moment to navigate if it's SPA

                            new_url = page.url
                            if new_url != current_url_str:
                                parsed = urlparse(new_url)
                                if parsed.netloc == base_domain and new_url not in visited and new_url not in queue:
                                    queue.append(new_url)

                                # Go back to continue clicking other buttons on the original page
                                await page.go_back(wait_until="domcontentloaded", timeout=timeout_ms)
                                await page.wait_for_timeout(800)
                        except Exception as e:
                            safe_text = locals().get('btn_text', 'unknown')
                            yield _log("button_click_failed", button_text=safe_text,
                                        page_url=current_url_str, error=str(e))
                except Exception as e:
                    logger.warning(f"Error interacting with buttons on {current_url_str}: {e}")
                    yield _log("button_interaction_error", page_url=current_url_str, error=str(e))

            # Initial discovery
            await discover_new_routes(final_url)

            pages_crawled = 1
            max_pages = 15

            while pages_crawled < max_pages:
                # We are currently on page.url
                current_page_url = page.url

                # 1.5. Arama / Input Tetikleme (Search Trigger)
                try:
                    # Input ve submit butonu var mı kontrol et
                    search_input = page.locator("input[type='text'], input[type='search'], input:not([type])").first
                    if await search_input.count() > 0:
                        search_btn = page.locator("button[type='submit'], input[type='submit'], button:has-text('Ara'), button:has-text('Search'), button:has-text('Submit')").first
                        if await search_btn.count() > 0:
                            await search_input.fill("test")
                            await search_btn.click(timeout=3000)
                            yield _log("search_triggered", query="test", page_url=current_page_url)
                            await page.wait_for_timeout(1000)  # Sonuçların gelmesi için bekle

                            # Yeni ortaya çıkan <a> linklerini ve butonları kuyruğa ekle
                            await discover_new_routes(current_page_url)
                            async for msg in interact_with_buttons(current_page_url):
                                yield msg

                            # Arama sonucu tetiklenen API çağrılarını güncelle
                            yield json.dumps({"type": "endpoints", "data": endpoints}, ensure_ascii=False)
                except Exception as e:
                    logger.warning(f"Error triggering search on {current_page_url}: {e}")

                # 2. Extract and click buttons to find new routes
                async for msg in interact_with_buttons(current_page_url):
                    yield msg

                # Buton etkileşimleri sırasında yakalanan yeni endpoint'leri gönder
                yield json.dumps({"type": "endpoints", "data": endpoints}, ensure_ascii=False)

                # Now get the next URL from the queue
                if not queue:
                    break

                next_url = queue.pop(0)
                if next_url in visited:
                    continue

                visited.add(next_url)
                pages_crawled += 1
                yield _log("crawling", current_url=next_url, pages_crawled=pages_crawled)

                try:
                    await page.goto(next_url, wait_until="domcontentloaded", timeout=timeout_ms)
                    # Extract endpoints again implicitly via page.on("request")
                    yield json.dumps({"type": "endpoints", "data": endpoints}, ensure_ascii=False)

                    # Sayfa istatistiklerini form envanteri ile birlikte gönder
                    await page.wait_for_timeout(1000)
                    yield await extract_page_stats()

                    # Discover links on the new page
                    await discover_new_routes(next_url)

                except Exception as e:
                    logger.warning(f"Crawl hatasi {next_url}: {e}")

            if auth_blocked:
                yield json.dumps({"type": "auth_blocked", "data": auth_blocked}, ensure_ascii=False)
                if auth_config is None or not auth_config.get("enabled"):
                    yield _log("auth_hint_shown", blocked_count=len(auth_blocked))

            from urllib.parse import urlparse, parse_qs
            for ep in endpoints:
                if ep["method"] == "GET":
                    parsed = urlparse(ep["url"])
                    params = parse_qs(parsed.query)
                    base_url = f"{parsed.scheme}://{parsed.netloc}{parsed.path}"
                    for param_name in params:
                        target_key = (base_url, "GET", param_name)
                        if target_key not in seen_targets:
                            seen_targets.add(target_key)
                            injection_targets.append({
                                "url": base_url,
                                "method": "GET",
                                "param_name": param_name,
                                "param_source": "query",
                                "original_value": params[param_name][0] if params[param_name] else ""
                            })

            yield json.dumps({"type": "injection_targets", "data": injection_targets}, ensure_ascii=False)

            yield _log("dispatcher_started")
            try:
                sqli_results = await run_sqli_tests(injection_targets, auth_token=captured_auth_token)
                confirmed_vulns = [r for r in sqli_results if r.get("vulnerable")]
                yield json.dumps({
                    "type": "sqli_results",
                    "data": sqli_results,
                    "confirmed_count": len(confirmed_vulns)
                }, ensure_ascii=False)
                yield _log("dispatcher_completed",
                           tested=len(sqli_results),
                           confirmed=len(confirmed_vulns))
            except Exception as e:
                logger.warning(f"Dispatcher hatasi: {e}")
                yield _log("dispatcher_error", error=str(e))

            yield _log("xss_dispatcher_started")
            try:
                xss_results = await run_xss_tests(injection_targets, auth_config=auth_config)
                confirmed_xss = [r for r in xss_results if r.get("vulnerable")]
                yield json.dumps({
                    "type": "xss_results",
                    "data": xss_results,
                    "confirmed_count": len(confirmed_xss)
                }, ensure_ascii=False)
                yield _log("xss_dispatcher_completed",
                           tested=len(xss_results),
                           confirmed=len(confirmed_xss))
            except Exception as e:
                logger.warning(f"XSS Dispatcher hatasi: {e}")
                yield _log("xss_dispatcher_error", error=str(e))

            yield _log("analysis_completed", total_crawled=pages_crawled)

    except Exception as e:
        logger.exception("Playwright hata aldı: %s", str(e))
        # Hata fırlat (Kullanıcının talep ettiği tam format)
        yield json.dumps({"type": "error", "key": "playwright_crashed", "error_msg": str(e)}, ensure_ascii=False)

    finally:
        # Browser kaynaklarını bağlayıcı biçimde temizle.
        if browser and browser.is_connected():
            await browser.close()
            logger.info("Playwright tarayıcısı kapatıldı.")
            yield _log("chromium_closed")

    # Generator akışının (ws_scan döngüsünü bitirip 1000 ile kapatmasını sağlayacak) son durumu.
    yield _status("completed")
    logger.info("Tarama döngüsü tamamlandı → %s", url)