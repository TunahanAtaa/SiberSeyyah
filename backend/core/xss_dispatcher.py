"""
core/xss_dispatcher.py
------------------------
Faz 2 - XSS doğrulama modülü.

Test stratejileri:
1. Form tabanlı - Reflected: injection_targets'teki form alanlarına payload
   yazıp gönderip AYNI sayfa/oturumda DOM'da JS çalışıp çalışmadığını doğrular.
2. Form tabanlı - Stored: reflected'da tetiklenmeyen payload için, gönderim
   sonrası TEMİZ bir context'te sayfa yeniden yüklenir (gerekirse "yorum/
   comment/load/göster/yükle" butonlarına tıklanır) ve kalıcı XSS doğrulanır.
3. URL tabanlı (reflected / DOM XSS):
   (a) Genel fragment/query parametre isimleri (status, config, debug...)
   (b) YENİ: Keşfedilen her GET query parametresi (ör. arama "q"si) ve küçük
       bir yüksek-sinyal kelime listesi (q, search, query, id, redirect...),
       keşfedilen her SPA hash-route'u (#/..., ör. #/search) ÜZERİNDE denenir.
       Böylece "istemci tarafında route parametresini okuyup innerHTML'e basan"
       SPA DOM-XSS'leri (OWASP Juice Shop arama DOM-XSS'i gibi) genel biçimde
       yakalanabilir — hiçbir uygulamaya hardcode değil.

v4 NOTU (XSS güçlendirmesi):
  - Payload seti çeşitlendirildi: <img onerror>, <svg onload>,
    <iframe src="javascript:...">. Angular gibi framework'lerde sink'in
    innerHTML/bypassSecurityTrustHtml olmasına göre farklı vektörler tutar.
  - URL tabanlı test artık SPA hash-route'larını ve keşfedilen parametre
    adlarını hesaba katıyor (eski kod yalnızca sabit bir isim listesini ve
    yalnızca "#anahtar=deger" düz fragment biçimini deniyordu; "#/route?param="
    biçimini hiç denemiyordu).
  - Toplam URL-XSS navigasyonu bir bütçeyle (XSS_URL_NAV_BUDGET) sınırlanır
    ki tarama makul sürede bitsin.

Mimari not: Login burada tekrar yapılmaz; scanner.py'de yakalanan oturum
durumu (storage_state) buraya aktarılır.

NOT (canlı terminal): test fonksiyonları async generator'dır; en son yield
{"__result__": result}. run_xss_tests en sonda
{"type": "xss_results_internal", "data": [...]} yield eder. Doğrulanan her
bulgu ayrıca, beklenmeden {"type": "finding", ...} olarak gider.
"""

import json
import random
import string
from urllib.parse import quote, urlsplit, urlunsplit, parse_qs, urlencode
from playwright.async_api import async_playwright

from core.findings import record_result


def _log(message: str) -> str:
    return json.dumps({"type": "log", "message": message}, ensure_ascii=False)


def _rand_token(n=8):
    return ''.join(random.choices(string.ascii_lowercase + string.digits, k=n))


def _xss_payloads(token: str):
    m = f"window.__sbxss_{token}=true"
    return [
        f'<img src=x onerror="{m}">',
        f'<svg onload="{m}">',
        f'<iframe src="javascript:{m}"></iframe>',
        f'"><img src=x onerror="{m}">',
    ]


def _xss_js_expr(token: str):
    # >>> DÜZELTME (v2): setTimeout(string)/eval gibi KOD bağlamı sink'leri için
    # düz bir JS ifadesi (HTML DEĞİL). Bu sink'ler argümanı JavaScript kaynağı
    # olarak değerlendirir; bir HTML etiketi (<img ...>) verilince sözdizimi hatası
    # olur ve hiç çalışmaz. innerHTML sink'lerini ise HTML vektörü kapsıyor.
    return f"window.__sbxss_{token}=true"


# URL-XSS toplam navigasyon bütçesi (her navigasyon ~1.5 sn).
XSS_URL_NAV_BUDGET = 120

# Keşfedilen parametrelere EKLENEN yüksek-sinyal parametre adları.
# >>> DÜZELTME (v2): Yüksek değerli DOM-XSS parametreleri (status/config/msg…)
# listenin BAŞINA alındı. Path/root rotalarında ilk N parametre denendiği için,
# eskiden sonlarda kalan status/config dilimin dışında kalıp hiç denenmiyordu
# (ör. denek uygulamada /dashboard#status= ve /dashboard?config= sink'leri).
XSS_PARAM_WORDLIST = [
    "status", "config", "msg", "message", "q", "search", "query",
    "redirect", "to", "url", "returnUrl", "next", "callback",
    "debug", "error", "name", "title", "s", "keyword", "id",
]


# ──────────────────────────────────────────────────────────────
# 1. Form tabanlı XSS (reflected + stored)
# ──────────────────────────────────────────────────────────────

async def _locate_field(page, target: dict):
    identified_by_position = target.get("identified_by_position", False)
    param_name = target.get("param_name")

    if not identified_by_position and param_name:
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

    try:
        if await locator.count() == 0:
            return None
    except Exception:
        return None
    return locator


STORED_TRIGGER_KEYWORDS = ["yorum", "comment", "load", "göster", "goster", "yükle", "yukle", "show"]


async def _check_stored_execution(browser, page_url: str, token: str, storage_state: dict = None):
    out = {"triggered": False, "trigger_button": None}

    context_kwargs = {"ignore_https_errors": True}
    if storage_state:
        context_kwargs["storage_state"] = storage_state

    context = await browser.new_context(**context_kwargs)
    page = await context.new_page()

    try:
        yield _log(f"[XSS] Kalıcılık (stored) kontrolü: '{page_url}' temiz bir oturumda yeniden yükleniyor...")
        await page.goto(page_url, wait_until="domcontentloaded", timeout=15000)
        await page.wait_for_timeout(1500)

        triggered = await page.evaluate(f"() => window.__sbxss_{token} === true")
        if triggered:
            out["triggered"] = True
            yield {"__result__": out}
            return

        try:
            buttons = await page.locator("button").all()
        except Exception:
            buttons = []

        for btn in buttons:
            try:
                btn_text = (await btn.inner_text() or "").strip()
                btn_text_lower = btn_text.lower()
                if not btn_text_lower or not any(k in btn_text_lower for k in STORED_TRIGGER_KEYWORDS):
                    continue

                yield _log(f"[XSS] Kalıcılık kontrolü: '{btn_text}' butonuna tıklanıp tekrar kontrol ediliyor...")
                await btn.click(timeout=3000)
                await page.wait_for_timeout(1500)

                triggered = await page.evaluate(f"() => window.__sbxss_{token} === true")
                if triggered:
                    out["triggered"] = True
                    out["trigger_button"] = btn_text
                    yield {"__result__": out}
                    return
            except Exception:
                continue
    except Exception as e:
        out["error"] = str(e)
    finally:
        await context.close()

    yield {"__result__": out}


async def test_xss_form_target(browser, target: dict, storage_state: dict = None):
    result = {
        "target": target,
        "vulnerable": False,
        "detection_method": None,
        "evidence": None,
    }

    token = _rand_token()
    payloads = _xss_payloads(token)

    context_kwargs = {"ignore_https_errors": True}
    if storage_state:
        context_kwargs["storage_state"] = storage_state

    context = await browser.new_context(**context_kwargs)
    page = await context.new_page()

    submitted = False

    try:
        yield _log(f"[XSS] '{target['url']}' → '{target.get('param_name')}' alanına payload gönderiliyor...")
        await page.goto(target["url"], wait_until="domcontentloaded", timeout=15000)
        await page.wait_for_timeout(1000)

        try:
            await page.wait_for_selector("form, input, textarea", timeout=5000)
        except Exception:
            pass

        result["debug_current_url"] = page.url

        # Birden çok payload vektörü dene (ilk tetiklenen kazanır).
        for payload in payloads:
            locator = await _locate_field(page, target)
            if locator is None:
                result["error"] = "Alan bulunamadı"
                break

            # >>> v3: İstemci tarafı maxlength, payload'dan kısaysa DOM'da
            # kaldır/yükselt. Aksi halde tarayıcı girişi keser ve örn. DVWA
            # guestbook'unun (txtName maxlength=10, mtxMessage maxlength=50)
            # stored XSS'i hiç tetiklenmez. Bu yalnız girdi kapsamı düzeltmesidir;
            # tespit mantığı (marker yürütme kontrolü) aynıdır.
            try:
                await locator.evaluate(
                    "(el, n) => { if (el && typeof el.maxLength === 'number' "
                    "&& el.maxLength !== -1 && el.maxLength < n) { "
                    "el.removeAttribute('maxlength'); } }",
                    len(payload),
                )
            except Exception:
                pass

            try:
                await locator.fill(payload, timeout=4000)
            except Exception:
                continue

            # >>> v3: Bazı formlar istemci tarafı doğrulamayla (ör. DVWA
            # guestbook'unun onclick="return validateGuestbookForm(...)") DİĞER
            # zorunlu alanlar boşsa gönderimi engeller; tek alan dolduran stored
            # XSS testi bu yüzden hiç kaydetmez/tetiklenmezdi. Hedef DIŞINDAKİ
            # görünür metin alanlarını zararsız bir değerle doldur ki doğrulama
            # geçsin ve kayıt/gönderim gerçekleşsin. Yalnız girdi kapsamı; payload
            # yalnız hedef alandadır, tespit mantığı değişmez.
            try:
                await page.evaluate(
                    "(targetKey) => {"
                    "  const sel = \"input[type='text'], input[type='email'], input[type='search'], input:not([type]), textarea\";"
                    "  document.querySelectorAll(sel).forEach(el => {"
                    "    const key = el.getAttribute('name') || el.getAttribute('id') || '';"
                    "    if (key && key === targetKey) return;"
                    "    if (!el.value) {"
                    "      el.removeAttribute('maxlength');"
                    "      el.value = 'sbxfill';"
                    "      el.dispatchEvent(new Event('input', {bubbles:true}));"
                    "      el.dispatchEvent(new Event('change', {bubbles:true}));"
                    "    }"
                    "  });"
                    "}",
                    target.get("param_name"),
                )
            except Exception:
                pass

            submit_btn = page.locator("button[type='submit'], input[type='submit']").first
            try:
                if await submit_btn.count() > 0:
                    await submit_btn.click(timeout=3000)
                else:
                    await locator.press("Enter")
            except Exception:
                pass

            submitted = True
            await page.wait_for_timeout(1200)

            triggered = await page.evaluate(f"() => window.__sbxss_{token} === true")
            if triggered:
                result["vulnerable"] = True
                result["detection_method"] = "dom_execution_reflected"
                result["evidence"] = (
                    f"Payload ({payload}) alana yazılıp gönderildiğinde, aynı sayfa/oturumda "
                    f"tarayıcıda JavaScript çalıştı (marker: __sbxss_{token})."
                )
                yield _log(f"[XSS] '{target['url']}' → '{target.get('param_name')}' alanında ZAFİYET DOĞRULANDI (reflected).")
                break
    except Exception as e:
        result["error"] = str(e)
    finally:
        await context.close()

    # Payload hiç gönderilemediyse hedef test edilmiş sayılmaz ("güvenli" değildir).
    if not submitted and not result.get("error"):
        result["error"] = "Payload alana yazılamadı, test yapılamadı"

    if submitted and not result["vulnerable"]:
        yield _log(f"[XSS] '{target['url']}' hemen tetiklenmedi, kalıcılık (stored) kontrolü başlatılıyor...")
        stored = {"triggered": False}
        async for item in _check_stored_execution(browser, target["url"], token, storage_state=storage_state):
            if isinstance(item, dict) and "__result__" in item:
                stored = item["__result__"]
            else:
                yield item
        result["stored_check"] = stored

        if stored.get("triggered"):
            result["vulnerable"] = True
            result["detection_method"] = "dom_execution_stored"
            evidence = (
                f"Payload bir forma gönderildikten sonra hemen çalışmadı; ancak TEMİZ bir "
                f"tarayıcı oturumunda sayfa yeniden yüklendiğinde "
            )
            if stored.get("trigger_button"):
                evidence += f"ve '{stored['trigger_button']}' butonuna tıklandığında "
            evidence += f"kalıcı biçimde JavaScript çalıştı (marker: __sbxss_{token})."
            result["evidence"] = evidence
            yield _log(f"[XSS] '{target['url']}' → '{target.get('param_name')}' alanında ZAFİYET DOĞRULANDI (stored).")

    yield {"__result__": result}


# ──────────────────────────────────────────────────────────────
# 2. URL tabanlı XSS (SPA hash-route + query/fragment reflected / DOM)
# ──────────────────────────────────────────────────────────────

def _origin(u: str) -> str:
    p = urlsplit(u)
    return f"{p.scheme}://{p.netloc}"


def _extract_hash_route(u: str):
    """'http://h/#/search?q=x' -> '/search'. Hash yoksa None."""
    if "#" in u:
        frag = u.split("#", 1)[1]
        route = frag.split("?", 1)[0]
        if route:
            return route
    return None


def _extract_path_route(u: str):
    """
    >>> DÜZELTME (v2): Hash'siz, PATH-tabanlı rota: 'http://h/dashboard' -> '/dashboard'.
    Kök ('/') veya hash içeren URL'ler için None. Path-tabanlı routing kullanan
    SPA'larda (React Router gibi) fragment/query'yi doğru rotaya iliştirmek için gerekli;
    eskiden yalnız hash-route (#/...) tanınıyor, path-route'lar yok sayılıyordu.
    """
    s = urlsplit(u)
    if s.fragment:
        return None  # hash rotaları _extract_hash_route ile ayrı ele alınıyor
    path = (s.path or "/").rstrip("/")
    if not path or path == "":
        return None
    return path


# >>> DÜZELTME (v2): Rota artık (kind, value) etiketli tuple'dır:
#   ("root", None) | ("hash", "/search") | ("path", "/dashboard")
# Builder'lar rotanın türüne göre doğru URL'yi kurar.
def _build_query_url(origin: str, route, param: str, payload: str):
    """Query-param biçimi: '...?param=payload'."""
    enc = quote(payload, safe="")
    kind, val = route
    if kind == "root":
        return f"{origin}/?{param}={enc}"
    if kind == "hash":
        return f"{origin}/#{val}?{param}={enc}"
    return f"{origin}{val}?{param}={enc}"  # path


def _build_fragment_url(origin: str, route, param: str, payload: str):
    """Fragment biçimi: '...#param=payload'."""
    enc = quote(payload, safe="")
    kind, val = route
    if kind == "root":
        return f"{origin}/#{param}={enc}"
    if kind == "hash":
        return f"{origin}/#{val}&{param}={enc}"
    return f"{origin}{val}#{param}={enc}"  # path


async def test_xss_url_reflected(browser, target_url: str, token: str, label: str,
                                 storage_state: dict = None):
    """
    Tek bir hazır URL'yi açıp DOM'da JS çalıştı mı kontrol eder.
    Async generator. En sonda {"__result__": triggered_bool}.
    """
    context_kwargs = {"ignore_https_errors": True}
    if storage_state:
        context_kwargs["storage_state"] = storage_state

    context = await browser.new_context(**context_kwargs)
    page = await context.new_page()
    triggered = False
    try:
        await page.goto(target_url, wait_until="domcontentloaded", timeout=15000)
        await page.wait_for_timeout(1300)
        triggered = await page.evaluate(f"() => window.__sbxss_{token} === true")
    except Exception:
        pass
    finally:
        await context.close()
    yield {"__result__": triggered}


# ──────────────────────────────────────────────────────────────
# Ana giriş noktası
# ──────────────────────────────────────────────────────────────

async def run_xss_tests(injection_targets: list, storage_state: dict = None,
                         page_urls: list = None):
    form_targets = [
        t for t in injection_targets
        if t.get("method") == "FORM"
        and t.get("param_source") == "form_field"
        and t.get("field_type") in ("text", "email", "search", "textarea")
    ]

    # Keşfedilen GET query parametre adları (ör. arama 'q').
    discovered_params = [
        t.get("param_name") for t in injection_targets
        if t.get("method") == "GET" and t.get("param_source") == "query" and t.get("param_name")
    ]

    results = []
    async with async_playwright() as pw:
        browser = await pw.chromium.launch(
            headless=True,
            args=["--no-sandbox", "--disable-dev-shm-usage", "--disable-gpu"],
        )
        try:
            # --- 1. Form alanları (reflected + stored) ---
            for target in form_targets:
                async for item in test_xss_form_target(browser, target, storage_state=storage_state):
                    if isinstance(item, dict) and "__result__" in item:
                        for msg in record_result(results, item["__result__"], "xss"):
                            yield msg
                    else:
                        yield item

            # --- 2. URL tabanlı (SPA hash-route + PATH-route + query/fragment) ---
            if page_urls:
                origin = _origin(page_urls[0])

                # >>> DÜZELTME (v2): Rotalar artık (kind, value) etiketli:
                # hash (#/...), PATH (/...), ve kök. Eskiden yalnız hash-route'lar
                # toplanıyordu; path-tabanlı routing kullanan SPA'larda (denek
                # uygulama) fragment/query hep köke iliştiriliyor, /dashboard gibi
                # gerçek rotalara hiç uygulanmıyordu (XSS-03/XSS-05 kaçıyordu).
                routes = []
                seen_routes = set()

                def _add_route(kind, val):
                    key = (kind, val)
                    if key not in seen_routes:
                        seen_routes.add(key)
                        routes.append(key)

                for u in page_urls:
                    hr = _extract_hash_route(u)
                    if hr:
                        _add_route("hash", hr)
                    else:
                        pr = _extract_path_route(u)
                        if pr:
                            _add_route("path", pr)
                _add_route("root", None)

                # Route önceliklendirme (genel sezgi, URL hardcode değil):
                # arama-benzeri rotalar önce; sonra path, sonra kök, en son diğer
                # hash rotaları (bütçeyi arama/DOM-ağırlıklı yerlere ayır).
                SEARCHY = ("search", "find", "result", "query", "ara", "sonuc", "sonuç", "q=")

                def _route_rank(route):
                    kind, val = route
                    if val and any(k in val.lower() for k in SEARCHY):
                        return 0
                    if kind == "path":
                        return 1
                    if kind == "root":
                        return 2
                    return 3  # searchy olmayan hash rotaları
                routes.sort(key=_route_rank)

                # Parametre adları: keşfedilenler + kelime listesi (tekilleştir).
                full_params = []
                seen_params = set()
                for p in discovered_params + XSS_PARAM_WORDLIST:
                    if p and p not in seen_params:
                        seen_params.add(p)
                        full_params.append(p)
                # Arama-benzeri rotalar için küçük, arama-odaklı set.
                search_params = []
                for p in (discovered_params + ["q", "search", "query", "s", "keyword", "id"]):
                    if p and p not in search_params:
                        search_params.append(p)

                nav_count = 0
                budget_hit = False

                for route in routes:
                    if budget_hit:
                        break
                    rank = _route_rank(route)
                    # arama-benzeri: küçük arama seti · path/kök: tam liste
                    # (status/config dahil) · diğer hash rotaları: sadece keşfedilenler.
                    if rank == 0:
                        param_names = search_params[:10]
                    elif rank in (1, 2):
                        param_names = full_params[:14]
                    else:
                        param_names = (discovered_params or [])[:4]
                    if not param_names:
                        continue

                    kind, val = route
                    loc_label = (
                        "kök URL" if kind == "root"
                        else (f"SPA hash-route '{val}'" if kind == "hash" else f"path-route '{val}'")
                    )

                    for param in param_names:
                        if nav_count >= XSS_URL_NAV_BUDGET:
                            budget_hit = True
                            break

                        token = _rand_token()
                        # >>> DÜZELTME (v2): iki vektör birlikte deneniyor:
                        #  - HTML (<img onerror>): hem query hem fragment → innerHTML sink'leri.
                        #  - JS ifadesi: yalnız query → setTimeout(string)/eval gibi KOD sink'leri
                        #    (ör. "?config=<js>"). İlk tetikleyen kombinasyon kazanır.
                        html_payload = _xss_payloads(token)[0]
                        js_payload = _xss_js_expr(token)
                        combos = [
                            ("html", _build_query_url, html_payload),
                            ("html", _build_fragment_url, html_payload),
                            ("js", _build_query_url, js_payload),
                        ]
                        yield _log(f"[XSS] '{origin}' → '{param}' parametresi {loc_label} üzerinde (URL tabanlı) deneniyor...")

                        hit = False
                        hit_url = None
                        hit_vec = None
                        for vec, builder, payload in combos:
                            if nav_count >= XSS_URL_NAV_BUDGET:
                                budget_hit = True
                                break
                            target_url = builder(origin, route, param, payload)
                            nav_count += 1
                            async for item in test_xss_url_reflected(
                                browser, target_url, token, loc_label, storage_state=storage_state
                            ):
                                if isinstance(item, dict) and "__result__" in item:
                                    if item["__result__"]:
                                        hit = True
                                        hit_url = target_url
                                        hit_vec = vec
                                else:
                                    yield item
                            if hit:
                                break

                        if hit:
                            finding = {
                                "target": {
                                    "url": hit_url,
                                    "method": "GET",
                                    "param_name": param,
                                    "param_source": "url_dom_xss",
                                },
                                "vulnerable": True,
                                "detection_method": "dom_execution",
                                "evidence": (
                                    f"'{param}' parametresi {loc_label} üzerinden ({hit_vec} vektörü) "
                                    f"gönderilen payload, sayfa yüklenirken tarayıcıda JavaScript olarak "
                                    f"çalıştı (DOM-based/reflected XSS). Tetikleyen URL: {hit_url}"
                                ),
                            }
                            for msg in record_result(results, finding, "xss"):
                                yield msg
                            yield _log(f"[XSS] '{param}' ({loc_label}) üzerinde ZAFİYET DOĞRULANDI (URL tabanlı DOM-XSS, {hit_vec}).")

                # Döngüden nerede çıkılırsa çıkılsın kapsam eksiği bir kez bildirilir
                if budget_hit:
                    yield json.dumps({"type": "log", "key": "xss_budget_reached", "limit": XSS_URL_NAV_BUDGET})
        finally:
            await browser.close()

    yield json.dumps({"type": "xss_results_internal", "data": results}, ensure_ascii=False)