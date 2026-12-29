"""
core/scanner.py
---------------
Asenkron tarama motoru — Playwright tabanlı gerçek tarayıcı entegrasyonu.

Tasarım:
  - Playwright işlemleri tek bir izole try-except Exception as e: bloğunda yer alır.
  - Hata oluşursa hemen {"type": "error", "message": f"Playwright Çöktü: {str(e)}"} gönderilir.
  - İşlem güvenli "1000" çıkışı için ws_scan'deki await websocket.close()'a iletilir.

NOT (bu dosya üzerinde yapılan değişiklik): Önceden "login_success" değişkeni,
form submit edildiği anda (backend'in gerçekten kabul edip etmediğine bakılmadan)
True yapılıyordu. Bu, yanlış/boş kimlik bilgisiyle girişte bile crawler'ın
login sayfasında "başarılı" sanıp kalmasına ve sadece login formunu
injection_targets'a eklemesine yol açıyordu (dispatcher da sadece onu test
edip SQLi auth-bypass'ı buluyor, diğer sayfalara hiç geçilmiyordu).
Şimdi: 1) gerçek başarı (token/success alanı veya URL değişimi) kontrol
ediliyor, 2) başarısızsa core/dispatcher.py'deki AUTH_BYPASS_PAYLOADS
doğrudan tarayıcı formunda deneniyor, başarırsa crawl authenticated
olarak devam ediyor.

NOT 2 (bu segmentte eklenen düzeltme): Crawler, hedef domain içindeki bir
"açık yönlendirme" (open redirect) endpoint'ine (örn. Juice Shop'taki
"/redirect?to=<harici-url>") rastladığında, link'in KENDİSİ aynı domainden
göründüğü için onu normal bir sayfa gibi kuyruğa alıyor; ancak o sayfaya
gidildiğinde sunucu tarayıcıyı GERÇEKTEN harici bir domaine (örn. GitHub)
yönlendiriyordu. Kod bunu hiç kontrol etmiyordu ve şu iki soruna yol
açıyordu: (a) link keşfi, yönlendirme SONRASI gerçek adres yerine
yönlendirme ÖNCESİ istenen adresi baz alarak urljoin() yapıyordu -> birbirine
karışmış/var olmayan URL'ler kuyruğa giriyordu, (b) ağ dinleyicisi hangi
domainden geldiğine bakmadan TÜM xhr/fetch isteklerini kaydediyordu -> harici
sitenin kendi arka plan istekleri bile "injection target" sayılıyordu.
Sonuç: sınırlı crawl bütçesinin (max_pages) büyük kısmı harici sitede
tükeniyor, hedef uygulamanın gerçek zafiyetli sayfalarına hiç ulaşılamıyordu.
Düzeltme: (1) base_domain artık page oluşturulduktan hemen sonra tanımlanıp
ağ dinleyicisi tarafından da kullanılıyor (domain dışı istekler filtreleniyor),
(2) her "goto" sonrası gerçekten hedef domainde kalınıp kalınmadığı kontrol
ediliyor; değilse hemen bilinen iyi bir sayfaya geri dönülüp bu sayfa hiç
işlenmeden bir sonraki kuyruk öğesine geçiliyor, (3) link keşfi her zaman
gerçek page.url'e göre yapılıyor (next_url'e göre değil).
"""

from __future__ import annotations

import json
import logging
import base64
from typing import AsyncGenerator
from core.dispatcher import run_sqli_tests, AUTH_BYPASS_PAYLOADS  # >>> YENİ: AUTH_BYPASS_PAYLOADS eklendi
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
    scan_failed = False  # Tarama ya da test motorlarından biri patlarsa True olur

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

            # >>> YENİ: base_domain artık burada (herhangi bir navigasyondan ÖNCE)
            # tanımlanıyor ki filter_requests ağ dinleyicisi de aynı değeri
            # kullanabilsin (domain dışı istekleri filtrelemek için).
            from urllib.parse import urlparse as _urlparse_early
            base_domain = _urlparse_early(url).netloc          # host:port — goto (navigasyon) kontrolünde kullanılır
            base_host = _urlparse_early(url).hostname or base_domain  # yalnız host — XHR filtresinde kullanılır

            def _reg_domain(host):
                # Kayıtlı alan adı (son iki etiket): api.foo.com -> foo.com
                if not host:
                    return ""
                parts = host.split(".")
                return ".".join(parts[-2:]) if len(parts) >= 2 else host

            def _same_site(req_host):
                # >>> YENİ (regresyon fix 3): Uygulamanın kendi API'si çoğu zaman
                # FARKLI bir origin'dedir — en sık FARKLI PORT (SPA :5173 ↔ API
                # :3001) ya da api./www. gibi alt alan adı. Eski kod netloc'u
                # (host:port) birebir karşılaştırdığı için bu meşru API çağrılarını
                # "domain dışı" sayıp eliyordu -> SQLi GET endpoint'leri hiç
                # keşfedilemiyordu. Artık port yok sayılıp HOSTNAME (ve aynı
                # kayıtlı alan adı) karşılaştırılıyor: localhost:5173 ↔ localhost:3001
                # aynı site sayılır; github.com gibi gerçekten harici bir host
                # yine elenir (açık-yönlendirme koruması korunur).
                if not req_host:
                    return False
                if req_host == base_host:
                    return True
                return _reg_domain(req_host) == _reg_domain(base_host)

            endpoints = []
            seen_endpoints = set()
            injection_targets = []
            seen_targets = set()

            def filter_requests(req):
                if req.resource_type not in ["xhr", "fetch"]:
                    return

                url_lower = req.url.lower()
                from urllib.parse import urlparse
                parsed_req = urlparse(req.url)
                path_lower = parsed_req.path.lower()

                # >>> Aynı siteye ait değilse (örn. açık yönlendirmeyle ulaşılan
                # harici bir sitenin kendi arka plan istekleri) bu trafiği hiç
                # dahil etme. Port farkı (kendi API backend'imiz) aynı site sayılır.
                if not _same_site(parsed_req.hostname):
                    return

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
            captured_storage_state = None
            login_success = False  # >>> YENİ: artık varsayılan olarak False, aşağıda ancak doğrulanınca True olacak
            # >>> YENİ (regresyon fix 2): HTTP capture-replay ile bypass çalıştıysa
            # token yalnızca HTTP katmanında elde edilir; tarayıcı DOM'u hâlâ
            # anonimdir. Login-gate'li SPA'larda (ör. denek uygulama: ana sayfa =
            # login ekranı) bu, dashboard'un hiç render edilmemesine ve crawl'ın
            # hiçbir şey keşfedememesine yol açar. Kazanan bypass payload'unu
            # tutuyoruz ki crawl'dan ÖNCE bir de TARAYICI formunda oynatıp
            # uygulamanın kendi login akışını (ve token saklamasını/
            # yönlendirmesini) tetikleyelim.
            browser_login_payload = None

            if auth_config and auth_config.get("enabled"):
                yield json.dumps({"type": "log", "message": "[TARAYICI] Oturum açma denemesi yapılıyor..."}, ensure_ascii=False)
                try:
                    provided_login_path = auth_config.get("login_path")
                    if not provided_login_path:
                        # Boş string veya None durumunda sırayla denenecek path'ler.
                        # >>> YENİ: düz path'lerin yanı sıra hash-tabanlı yönlendirme
                        # kullanan SPA'lar için de (örn. Angular HashLocationStrategy,
                        # OWASP Juice Shop -> "/#/login") hash varyantları deneniyor;
                        # aksi halde bu tür uygulamalarda login formuna hiç ulaşılamıyordu.
                        login_paths_to_try = [
                            "/", "/login", "/signin", "/giris",
                            "/#/login", "/#/signin", "/#/giris", "/#/",
                        ]
                    else:
                        login_paths_to_try = [provided_login_path]

                    from urllib.parse import urljoin

                    last_error = None

                    # >>> YENİ (bu segment): Cookie-consent / "welcome" modalları
                    # (GDPR banner'ları, tanıtım pop-up'ları vb.) gerçek dünyadaki
                    # sitelerin BÜYÜK kısmında sayfa yüklendiğinde otomatik açılır
                    # ve altındaki formların üstüne bir overlay olarak biner. Input
                    # DOM'da mevcut olur (count>0) ama Playwright onu "tıklanabilir/
                    # doldurulabilir" kabul etmez (üstü kapalı) ve .fill()/.click()
                    # varsayılan 30s actionability timeout'unda donar. Bu HERHANGİ
                    # bir uygulamada (sadece Juice Shop'ta değil) karşılaşılabilecek
                    # genel bir desen olduğu için, forma dokunmadan önce bilinen
                    # genel "kapat/kabul et" örüntülerini (Escape tuşu + en yaygın
                    # buton metinleri/aria-label'ları) denemek genel bir iyileştirme.
                    # Hiçbir eşleşme bulunamazsa sessizce devam eder — zararsız.
                    async def _dismiss_overlays():
                        try:
                            await page.keyboard.press("Escape")
                        except Exception:
                            pass
                        dismiss_selectors = [
                            "button:has-text('Accept')", "button:has-text('Kabul')",
                            "button:has-text('Got it')", "button:has-text('OK')",
                            "button:has-text('Tamam')", "button:has-text('Close')",
                            "button:has-text('Kapat')", "button:has-text('Dismiss')",
                            "[aria-label='Close']", "[aria-label='close']",
                            "[aria-label='Kapat']",
                            "button.close", "button[class*='close']",
                            "#cookieconsent button",
                        ]
                        for sel in dismiss_selectors:
                            try:
                                btn = page.locator(sel).first
                                if await btn.count() > 0 and await btn.is_visible():
                                    await btn.click(timeout=1500)
                                    await page.wait_for_timeout(300)
                            except Exception:
                                pass

                    for lp in login_paths_to_try:
                        login_url = urljoin(url, lp)
                        try:
                            await page.goto(login_url, wait_until="domcontentloaded", timeout=timeout_ms)
                            await _dismiss_overlays()

                            try:
                                await page.wait_for_selector("form", timeout=5000)
                            except:
                                pass  # Timeout, will check if forms exist below anyway

                            # >>> YENİ (bu segment): Kullanıcı adı alanı artık
                            # input'un "type" özniteliğine GÜVENMEDEN aranıyor.
                            # Gerekçe (kaynaktan doğrulandı): OWASP Juice Shop'un
                            # login e-posta alanı <input id="email"> şeklinde,
                            # hiç "type" özniteliği YOK. Eski kod bunu
                            # input[type='text'], input[type='email'] ile aradığı
                            # için ASLA eşleşmiyordu. Ayrıca ":visible" filtresi,
                            # üst bardaki gizli arama kutusu gibi görünmez
                            # input'ların yanlışlıkla ".first" ile seçilip fill'in
                            # 4s donmasını (actionability timeout) engelliyor.
                            # Bu selector "görünür ve metin-girişi gibi davranan,
                            # şifre/checkbox/submit vb. OLMAYAN" tüm input'ları
                            # kapsar — hiçbir uygulamaya özel değil.
                            visible_textlike_sel = (
                                "input:visible:not([type='password']):not([type='hidden'])"
                                ":not([type='checkbox']):not([type='radio']):not([type='submit'])"
                                ":not([type='button']):not([type='file']):not([type='image'])"
                                ":not([type='reset']):not([type='range']):not([type='color'])"
                                ", textarea:visible"
                            )

                            forms = await page.locator("form").all()
                            login_form = None
                            username_locator = None
                            password_locator = None
                            login_form_is_real_tag = False

                            async def _find_username_in(scope):
                                # 1. autocomplete ipucu (varsa en güvenilir)
                                un_auto = scope.locator("input[autocomplete='username'], input[autocomplete='email']")
                                try:
                                    if await un_auto.count() > 0 and await un_auto.first.is_visible():
                                        return un_auto.first
                                except Exception:
                                    pass
                                # 2. görünür, type'tan bağımsız ilk metin-girişi
                                un_any = scope.locator(visible_textlike_sel)
                                try:
                                    if await un_any.count() > 0:
                                        return un_any.first
                                except Exception:
                                    pass
                                return None

                            for form in forms:
                                pw_inputs = form.locator("input[type='password']")
                                pw_count = await pw_inputs.count()

                                if pw_count >= 1:
                                    candidate_un = await _find_username_in(form)
                                    if candidate_un is not None:
                                        login_form = form
                                        login_form_is_real_tag = True
                                        password_locator = pw_inputs.first
                                        username_locator = candidate_un
                                        break  # Doğru form bulundu

                            # >>> Gerçek bir <form> etiketi içinde (kullanıcı adı + şifre)
                            # çifti bulunamadıysa — Angular Material login ekranları
                            # inputları çoğu zaman <form> içine SARMAZ (OWASP Juice Shop
                            # bunun gerçek bir örneği: login'de <form> yok, sadece
                            # mat-form-field div'leri var) — TÜM SAYFADA ara.
                            if login_form is None:
                                page_pw_inputs = page.locator("input[type='password']")
                                if await page_pw_inputs.count() >= 1:
                                    candidate_un = await _find_username_in(page)
                                    if candidate_un is not None:
                                        password_locator = page_pw_inputs.first
                                        login_form = page  # Page nesnesinde de .locator() var
                                        login_form_is_real_tag = False
                                        username_locator = candidate_un

                            if login_form is not None and username_locator and password_locator:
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

                                # >>> YENİ: login_json'ı önceden tanımlıyoruz ki her ihtimalde
                                # erişilebilir olsun (NameError riski olmasın).
                                login_json = {}
                                actual_login_success = False

                                # >>> YENİ: Kullanıcı adı/şifre boş verildiyse (sadece bypass
                                # test edilmek isteniyorsa), gerçek kimlik bilgisiyle giriş
                                # denemesini TAMAMEN ATLA ve doğrudan auth-bypass payload'larına
                                # geç. Eskiden boş alanlarla bile submit denemesi yapılıyordu;
                                # bu çoğu uygulamada (Angular form validasyonu disabled buton
                                # bırakır) submit'in patlamasına ve patlamanın (fallback submit
                                # denemesinin try/except'siz olması yüzünden) BYPASS kısmına HİÇ
                                # ulaşılamadan tüm login denemesinin sessizce iptal olmasına
                                # yol açıyordu.
                                real_username = auth_config.get("username", "")
                                real_password = auth_config.get("password", "")
                                attempt_real_credentials = bool(real_username or real_password)

                                # >>> YENİ (bu segment): login isteğinin GERÇEK HTTP şeklini
                                # (hedef URL, body alanlarının adları, content-type) yakalamak
                                # için kullanılan ortak yardımcı. Hem "gerçek kimlik bilgisi"
                                # hem "placeholder ile tetikleme" yolunda AYNI kod kullanılıyor
                                # ki davranış hiçbir uygulamaya özel olmasın. Yakalama DOM
                                # üzerinden (click/submit/Enter) yapılıyor çünkü ilk isteğin
                                # tetiklenmesi için zaten tarayıcıya ihtiyaç var; ama BUNDAN
                                # SONRAKİ hiçbir deneme (bypass payload'ları) DOM'a dokunmuyor.
                                async def _submit_and_capture(user_value, pass_value):
                                    # >>> YENİ: kısa timeout — bir overlay/modal (cookie banner
                                    # vb.) temizlenememişse input "doldurulabilir" olmaz; eski
                                    # varsayılan ~30s beklemek yerine 4s'te hızlı başarısız ol,
                                    # çağıran taraf except'e düşüp akışı sürdürsün.
                                    await username_locator.fill(user_value, timeout=4000)
                                    await password_locator.fill(pass_value, timeout=4000)
                                    async with page.expect_response(
                                        lambda r: "/login" in r.url.lower() and r.request.method == "POST",
                                        timeout=5000
                                    ) as resp_info:
                                        submit_btn = login_form.locator(
                                            "button[type='submit'], input[type='submit'], "
                                            "button:has-text('Log in'), button:has-text('Login'), "
                                            "button:has-text('Giriş'), button:has-text('Sign in')"
                                        ).first
                                        if await submit_btn.count() > 0:
                                            await submit_btn.click(timeout=3000)
                                        elif login_form_is_real_tag:
                                            await login_form.evaluate("f => f.submit()")
                                        else:
                                            await password_locator.press("Enter")
                                    return await resp_info.value

                                captured_login_request = None  # Request nesnesi (post_data/headers için)
                                captured_login_response_url = None
                                captured_login_response_status = None
                                captured_login_response_len = None

                                if attempt_real_credentials:
                                    try:
                                        login_response = await _submit_and_capture(real_username, real_password)
                                        captured_login_request = login_response.request
                                        captured_login_response_url = login_response.url
                                        try:
                                            login_json = await login_response.json()
                                            captured_auth_token = login_json.get("token")
                                        except Exception:
                                            try:
                                                _body_text = await login_response.text()
                                                captured_login_response_len = len(_body_text)
                                            except Exception:
                                                pass
                                        captured_login_response_status = login_response.status

                                        for it in injection_targets:
                                            if it.get("param_source") == "login_form" and it.get("url") == login_url:
                                                it["backend_url"] = captured_login_response_url
                                    except Exception as e:
                                        # Playwright'ın fill() hata metni yazılmaya çalışılan değeri
                                        # (yani şifreyi) içerir; bu yüzden str(e) LOGLANMAZ.
                                        logger.warning("Login response yakalanamadı (gerçek bilgiler): %s", type(e).__name__)

                                    await page.wait_for_timeout(2000)
                                    try:
                                        await page.wait_for_load_state("domcontentloaded", timeout=timeout_ms)
                                    except Exception:
                                        pass

                                    yield json.dumps({"type": "log", "message": f"[TARAYICI] Oturum açma denemesi tamamlandı ({lp})."}, ensure_ascii=False)
                                    logger.info("Login denemesi yapıldı -> %s", login_url)

                                    actual_login_success = bool(captured_auth_token) or bool(login_json.get("success")) or (page.url != login_url)
                                else:
                                    yield json.dumps({
                                        "type": "log",
                                        "message": "[TARAYICI] Kullanıcı adı/şifre verilmedi, önce gerçek bir login isteğinin şeklini yakalamak için jenerik bilgiler deneniyor..."
                                    }, ensure_ascii=False)

                                    # >>> YENİ: Hiçbir gerçek kimlik bilgisi verilmediyse, DOĞRUDAN
                                    # bypass payload'unu forma yazıp denemek yerine, önce HERHANGİ
                                    # bir uygulamanın client-side "e-posta/şifre formatı" doğrulamasını
                                    # geçecek jenerik, anlamsız ama biçim-olarak-geçerli bir bilgiyle
                                    # (sbxtest@sbxtest.com / SbxTest!2024) GERÇEK bir login isteği
                                    # tetikleniyor. Bu denemenin BAŞARILI olması beklenmiyor/gerekmiyor
                                    # — amaç sadece isteğin gerçek şeklini (hedef URL, body'deki alan
                                    # adları, content-type) tarayıcıdan öğrenmek. Bu, dispatcher.py'nin
                                    # GET-parametre SQLi testlerinde zaten kullandığı "doğrudan HTTP,
                                    # DOM'a dokunma" prensibinin login formuna uygulanmış hali.
                                    try:
                                        probe_response = await _submit_and_capture("sbxtest@sbxtest.com", "SbxTest!2024")
                                        captured_login_request = probe_response.request
                                        captured_login_response_url = probe_response.url
                                        captured_login_response_status = probe_response.status
                                        try:
                                            _probe_text = await probe_response.text()
                                            captured_login_response_len = len(_probe_text)
                                        except Exception:
                                            pass
                                        yield json.dumps({
                                            "type": "log",
                                            "message": f"[TARAYICI] Login isteğinin gerçek şekli yakalandı ({captured_login_response_url}), SQLi auth-bypass HTTP üzerinden deneniyor..."
                                        }, ensure_ascii=False)
                                    except Exception as e:
                                        logger.warning("Jenerik bilgilerle login isteği yakalanamadı: %s", str(e))
                                        yield json.dumps({
                                            "type": "log",
                                            "message": "[TARAYICI] Login isteğinin şekli yakalanamadı, DOM tabanlı denemeye geri dönülüyor..."
                                        }, ensure_ascii=False)

                                # >>> YENİ (bu segment): Gerçek login isteği yakalanabildiyse,
                                # TÜM bypass denemeleri artık DOM'a hiç dokunmadan, Playwright'ın
                                # kendi page.request.post() API'si ile (tarayıcının çerezlerini
                                # otomatik paylaşır) gönderiliyor. Bu şu sorunları ortadan kaldırıyor:
                                # (a) Angular/React form validator'larının [disabled] buton bırakması
                                #     (hiçbir DOM etkileşimi gerekmediği için önemsiz hale geliyor),
                                # (b) herhangi bir "e-posta formatına uydurma" (@x.com ekleme gibi)
                                #     hilesine gerek kalmaması (payload'lar HAM/orijinal haliyle
                                #     gönderilebiliyor, çünkü istemci tarafı JS hiç çalışmıyor).
                                # Kullanıcı adı/şifre alanlarının body'deki GERÇEK anahtarları,
                                # form'daki input'ların "name" özniteliğine değil, captured body
                                # içindeki DEĞERLERE (yakalamada gönderdiğimiz value'lara) bakılarak
                                # buluyor — bu da herhangi bir uygulamanın kendi alan adlandırma
                                # tercihinden (email/username/user/login vb.) bağımsız, genel bir yol.
                                if not actual_login_success:
                                    bypass_via_http = False
                                    baseline_status = captured_login_response_status
                                    baseline_len = captured_login_response_len

                                    if captured_login_request is not None:
                                        try:
                                            raw_post_data = captured_login_request.post_data
                                        except Exception:
                                            raw_post_data = None

                                        parsed_body = None
                                        body_is_json = False
                                        user_key = None
                                        pass_key = None

                                        if raw_post_data:
                                            try:
                                                parsed_body = json.loads(raw_post_data)
                                                body_is_json = True
                                            except Exception:
                                                try:
                                                    from urllib.parse import parse_qs as _parse_qs_body
                                                    flat = _parse_qs_body(raw_post_data)
                                                    parsed_body = {k: v[0] if v else "" for k, v in flat.items()}
                                                    body_is_json = False
                                                except Exception:
                                                    parsed_body = None

                                        if isinstance(parsed_body, dict):
                                            # DEĞERE göre eşleştir: gönderdiğimiz jenerik/gerçek
                                            # kullanıcı adı & şifre değerleri hangi anahtarın
                                            # altında geri geldiyse, bypass'ta o anahtarı kullan.
                                            sent_user = real_username if attempt_real_credentials else "sbxtest@sbxtest.com"
                                            sent_pass = real_password if attempt_real_credentials else "SbxTest!2024"
                                            for k, v in parsed_body.items():
                                                if v == sent_user and user_key is None:
                                                    user_key = k
                                                elif v == sent_pass and pass_key is None:
                                                    pass_key = k

                                        if user_key and pass_key:
                                            bypass_via_http = True
                                            yield json.dumps({
                                                "type": "log",
                                                "message": "[HTTP] Girilen bilgilerle giriş başarısız/denenmedi, SQLi auth-bypass HTTP üzerinden (DOM'suz) deneniyor..."
                                            }, ensure_ascii=False)

                                            extra_email_shaped_payloads = [
                                                p + "@x.com" if p.rstrip().endswith("--") else p
                                                for p in AUTH_BYPASS_PAYLOADS
                                            ]
                                            bypass_payloads_to_try = list(AUTH_BYPASS_PAYLOADS) + [
                                                p for p in extra_email_shaped_payloads if p not in AUTH_BYPASS_PAYLOADS
                                            ]

                                            for bypass_payload in bypass_payloads_to_try:
                                                try:
                                                    mutated = dict(parsed_body)
                                                    mutated[user_key] = bypass_payload
                                                    mutated[pass_key] = "x"

                                                    if body_is_json:
                                                        http_resp = await page.request.post(
                                                            captured_login_response_url,
                                                            data=json.dumps(mutated),
                                                            headers={"Content-Type": "application/json"},
                                                        )
                                                    else:
                                                        http_resp = await page.request.post(
                                                            captured_login_response_url,
                                                            form=mutated,
                                                        )

                                                    bypass_json = {}
                                                    try:
                                                        bypass_json = await http_resp.json()
                                                    except Exception:
                                                        bypass_json = {}

                                                    resp_len = None
                                                    if not bypass_json:
                                                        try:
                                                            resp_len = len(await http_resp.text())
                                                        except Exception:
                                                            resp_len = None

                                                    # Başarı kriteri: token/success alanı VEYA
                                                    # baseline'dan (jenerik/gerçek denemeden) belirgin
                                                    # sapma (status kodu farklı, veya body uzunluğu
                                                    # anlamlı ölçüde farklı).
                                                    status_differs = (baseline_status is not None and http_resp.status != baseline_status)
                                                    len_differs = (
                                                        baseline_len is not None and resp_len is not None
                                                        and abs(resp_len - baseline_len) > 5
                                                    )

                                                    if bypass_json.get("token") or bypass_json.get("success") or status_differs or len_differs:
                                                        captured_auth_token = bypass_json.get("token")
                                                        actual_login_success = True
                                                        browser_login_payload = bypass_payload  # >>> tarayıcıda da oynatmak için

                                                        yield json.dumps({
                                                            "type": "log",
                                                            "message": f"[HTTP] SQLi auth-bypass başarılı: '{bypass_payload}' ile (HTTP üzerinden, DOM'suz) giriş yapıldı."
                                                        }, ensure_ascii=False)

                                                        for it in injection_targets:
                                                            if it.get("param_source") == "login_form" and it.get("url") == login_url:
                                                                it["backend_url"] = captured_login_response_url
                                                                it["_confirmed_auth_bypass_payload"] = bypass_payload

                                                        break
                                                except Exception as e:
                                                    logger.warning("HTTP bypass denemesi '%s' sırasında hata: %s", bypass_payload, str(e))
                                                    continue
                                        else:
                                            logger.warning(
                                                "Login body'sinde kullanıcı adı/şifre anahtarları eşleştirilemedi "
                                                "(body_is_json=%s, parsed=%s) — HTTP bypass atlanıyor, DOM tabanlı yedek deneniyor.",
                                                body_is_json, bool(parsed_body)
                                            )

                                    if not bypass_via_http:
                                        # >>> YEDEK: login isteği hiç yakalanamadıysa ya da body
                                        # yapısı anlaşılamadıysa (örn. çok sıra dışı bir format),
                                        # son çare olarak DOM üzerinden deneme yapılıyor — eskisiyle
                                        # aynı mantık, sadece artık birincil yol değil.
                                        yield json.dumps({
                                            "type": "log",
                                            "message": "[TARAYICI] HTTP üzerinden bypass denenemedi, DOM tabanlı yedek deneme yapılıyor..."
                                        }, ensure_ascii=False)
                                        extra_email_shaped_payloads = [
                                            p + "@x.com" if p.rstrip().endswith("--") else p
                                            for p in AUTH_BYPASS_PAYLOADS
                                        ]
                                        bypass_payloads_to_try = list(AUTH_BYPASS_PAYLOADS) + [
                                            p for p in extra_email_shaped_payloads if p not in AUTH_BYPASS_PAYLOADS
                                        ]
                                        for bypass_payload in bypass_payloads_to_try:
                                            try:
                                                bypass_resp = await _submit_and_capture(bypass_payload, "x")
                                                bypass_json = {}
                                                try:
                                                    bypass_json = await bypass_resp.json()
                                                except Exception:
                                                    bypass_json = {}

                                                await page.wait_for_timeout(1000)

                                                if bypass_json.get("token") or bypass_json.get("success") or page.url != login_url:
                                                    captured_auth_token = bypass_json.get("token")
                                                    actual_login_success = True
                                                    browser_login_payload = bypass_payload  # >>> tarayıcıda da oynatmak için
                                                    yield json.dumps({
                                                        "type": "log",
                                                        "message": f"[TARAYICI] SQLi auth-bypass başarılı: '{bypass_payload}' ile giriş yapıldı."
                                                    }, ensure_ascii=False)
                                                    for it in injection_targets:
                                                        if it.get("param_source") == "login_form" and it.get("url") == login_url:
                                                            it["backend_url"] = bypass_resp.url
                                                            it["_confirmed_auth_bypass_payload"] = bypass_payload
                                                    break
                                            except Exception as e:
                                                logger.warning("DOM bypass denemesi '%s' sırasında hata: %s", bypass_payload, str(e))
                                                continue

                                    if not actual_login_success:
                                        yield json.dumps({
                                            "type": "log",
                                            "message": "[TARAYICI] SQLi auth-bypass da başarısız oldu, oturumsuz devam edilecek."
                                        }, ensure_ascii=False)

                                login_success = actual_login_success
                                # <<< YENİ bloğun sonu

                                # Oturum durumunu (çerez + localStorage) yakala — XSS testinde
                                # login formunu tekrar doldurmak yerine bu durumu kullanacağız.
                                # >>> YENİ: Sadece gerçekten başarılıysa storage_state yakalamanın
                                # bir anlamı var; başarısızsa boş/anlamsız bir oturum durumu taşımayalım.
                                if login_success:
                                    try:
                                        captured_storage_state = await context.storage_state()
                                        logger.info("Oturum durumu (storage_state) yakalandı.")
                                    except Exception as e:
                                        logger.warning("Storage state yakalanamadı: %s", str(e))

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
                            yield json.dumps({"type": "log", "message": "[HATA] Login formu otomatik tespit edilemedi veya giriş başarısız oldu."}, ensure_ascii=False)
                            logger.warning("Verilen path'lerde login formu tespit edilemedi veya giriş başarısız oldu.")
                finally:
                    if "password" in auth_config:
                        auth_config["password"] = ""  # Clean up password in memory

            # >>> YENİ (regresyon düzeltmesi): Crawl'a HER ZAMAN ana sayfaya
            # (url) giderek başla — login başarılı olsa bile. Eski kod
            # "login_success ise goto'yu atla" diyordu; gerekçesi oturumu
            # kaybetmemekti. Ancak:
            #   - Çerez tabanlı GERÇEK oturumda goto(url) çerezleri korur
            #     (çerezler context'te tutulur), oturum kaybolmaz.
            #   - HTTP capture-replay ile yapılan auth-bypass'ta token yalnızca
            #     HTTP katmanında elde edilir; tarayıcı DOM'una yazılmaz. Bu
            #     durumda goto atlanınca crawler, login akışının bıraktığı
            #     login ekranından başlıyordu. Login ekranında ürün/arama/yorum
            #     gibi hiçbir link olmayan uygulamalarda (denek uygulama böyle)
            #     crawler HİÇBİR ŞEY keşfedemiyor -> yalnızca login formu
            #     injection_target olarak kalıyordu (8/8 -> 1 regresyonu).
            # Çözüm: her zaman ana sayfaya git ve crawl'ı oradan, normal
            # (anonim veya çerezli) akışla yürüt.
            response = await page.goto(url, wait_until="domcontentloaded", timeout=timeout_ms)

            # >>> YENİ (regresyon fix 2): HTTP bypass ile doğrulanmış bir payload
            # varsa, crawl'dan ÖNCE onu TARAYICI login formunda da oynat. Amaç:
            # uygulamanın kendi login akışını tetikleyip (token'ını kendi
            # anahtarıyla localStorage/cookie'ye yazsın, dashboard'a yönlensin)
            # tarayıcıyı gerçekten oturum açmış hale getirmek. Böylece login-gate'li
            # SPA'larda (denek uygulama) dashboard render edilir ve crawler
            # ürün/arama/yorum sayfalarını keşfedebilir. Juice Shop gibi butonu
            # disabled kalan/anonim erişilebilen uygulamalarda bu adım sessizce
            # başarısız olur ve zarar vermez. Tamamen best-effort, kısa timeout'lu.
            if browser_login_payload:
                try:
                    pw_loc = page.locator("input[type='password']").first
                    if await pw_loc.count() > 0:
                        un_sel = (
                            "input:visible:not([type='password']):not([type='hidden'])"
                            ":not([type='checkbox']):not([type='radio']):not([type='submit'])"
                            ":not([type='button']):not([type='file']):not([type='image'])"
                            ":not([type='reset']):not([type='range']):not([type='color'])"
                        )
                        un_loc = page.locator(un_sel).first
                        if await un_loc.count() > 0:
                            await un_loc.fill(browser_login_payload, timeout=4000)
                            await pw_loc.fill("x", timeout=4000)
                            submit_btn = page.locator(
                                "button[type='submit'], input[type='submit'], "
                                "button:has-text('Log in'), button:has-text('Login'), "
                                "button:has-text('Giriş'), button:has-text('Sign in'), "
                                "button:has-text('Giris')"
                            ).first
                            if await submit_btn.count() > 0:
                                await submit_btn.click(timeout=3000)
                            else:
                                await pw_loc.press("Enter")
                            await page.wait_for_timeout(1500)
                            try:
                                await page.wait_for_load_state("networkidle", timeout=5000)
                            except Exception:
                                pass
                            yield json.dumps({
                                "type": "log",
                                "message": "[TARAYICI] Dashboard'a erişmek için kazanan bypass payload'u tarayıcıda oynatıldı (oturum açıldı)."
                            }, ensure_ascii=False)
                            # Oturum açıldıysa storage_state'i (token dahil) yakala;
                            # XSS dispatcher temiz context'inde bunu kullanır.
                            try:
                                captured_storage_state = await context.storage_state()
                            except Exception:
                                pass
                except Exception as e:
                    logger.warning("Tarayıcıda bypass oynatma best-effort başarısız: %s", str(e))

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
                    # >>> v3: Bu formun gönderim hedefi/yöntemi ve kardeş alan
                    # (name=value) çiftleri. Yalnız gerçek <form> (form_tag) ve
                    # bir action'ı olanlar SQLi için kullanılabilir; sözde-formların
                    # (React SPA onSubmit) gerçek bir HTTP action'ı yoktur.
                    form_tag = form.get("form_tag", True)
                    action_url = form.get("action") if form_tag else None
                    http_method = (form.get("method") or "get").upper() if form_tag else None
                    sibling_params = {}
                    for f in form["fields"]:
                        fn = f.get("name")
                        if fn:
                            sibling_params[fn] = f.get("value") or ""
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
                                    "form_tag": form_tag,
                                    "field_type": field["type"],
                                    "form_index": form_idx,
                                    "field_index": field_idx,
                                    "identified_by_position": using_fallback,
                                    # >>> v3: SQLi motorunun klasik formları test etmesi için.
                                    "action_url": action_url,
                                    "http_method": http_method,
                                    "sibling_params": sibling_params,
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
                            // >>> v3: kardeş alanların mevcut değeri (SQLi için geçerli bir
                            // temel istek kurabilmek adına; ör. DVWA'da "Submit=Submit"
                            // gönder butonu değeri de istek gövdesine dahil olmalı).
                            let val = null;
                            try { val = i.value; } catch (e) { val = null; }
                            fieldList.push({"name": name, "type": typeAttr, "id": idAttr, "placeholder": placeholder, "value": val});
                        });
                        if (fieldList.length > 0) {
                            // >>> v3: formun gerçek gönderim hedefi (action, çözülmüş mutlak
                            // URL) ve yöntemi (GET/POST). Bunlar form_field hedeflerine
                            // iliştirilip SQLi motorunun klasik HTML formlarını da test
                            // etmesini sağlar. action yoksa tarayıcı sayfa URL'sini verir.
                            inventory.push({
                                "fields": fieldList,
                                "form_tag": true,
                                "action": (form.action || null),
                                "method": ((form.getAttribute('method') || 'get').toLowerCase())
                            });
                        }
                    });

                    // 2. Form etiketi olmasa bile tüm input/textarea'ları topla
                    const freeInputs = Array.from(document.querySelectorAll('input, textarea')).filter(
                        el => !el.closest('form')
                    );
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
            # NOT: base_domain artık yukarıda (page oluşturulduktan hemen sonra)
            # tanımlanıyor; burada tekrar tanımlamıyoruz ki filter_requests ile
            # aynı değeri paylaşsın.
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

            # >>> YENİ (bu segment): Arama/input tetikleme mantığı, tekrar
            # kullanılabilir bir yardımcıya taşındı. Eskiden bu kontrol sadece
            # buton döngüsünden ÖNCE bir kez çalışıyordu; bu, bir ikonun (örn.
            # büyüteç) ARDINDAN açığa çıkan arama kutularını (OWASP Juice Shop'ta
            # olduğu gibi) hiç görememesine yol açıyordu, çünkü o input henüz
            # DOM'da yoktu. Ayrıca eskiden "submit butonu YOKSA hiç deneme"
            # kısıtı vardı; bu da hiçbir açık submit butonu olmadan sadece
            # input değiştikçe (debounce'lu) arama isteği atan "canlı arama"
            # (live/instant search) deseni olan uygulamalarda isteği hiç
            # tetikleyemiyordu. Artık: (1) submit butonu varsa ona tıklanıyor,
            # (2) yoksa input'ta Enter'a basılıp kısa bir bekleme ile olası
            # debounce'lu isteğin ağ dinleyicisi tarafından yakalanması
            # sağlanıyor. Bu davranış herhangi bir uygulamaya özel değil —
            # "bir metin girişi varsa, biçimine bakmaksızın onu tetiklemeyi
            # dene" genel kuralı.
            async def trigger_search_inputs(current_url_str):
                try:
                    # >>> YENİ (bu segment): Birçok uygulamada (OWASP Juice Shop
                    # dahil) arama kutusu başlangıçta GİZLİDİR ve bir büyüteç
                    # ikonuna tıklanınca açığa çıkar. Metin girişlerini aramadan
                    # ÖNCE, bilinen genel "arama aç" örüntülerini (aria-label,
                    # id, mat-icon metni) tıklayıp olası gizli arama kutusunu
                    # ortaya çıkarmayı deniyoruz. Hiçbiri yoksa sessizce geçer.
                    reveal_selectors = [
                        "[aria-label*='Search' i]", "[aria-label*='ara' i]",
                        "#searchButton", "#search-button",
                        "button:has-text('Search')", "button:has-text('Ara')",
                        "mat-icon:has-text('search')",
                        "button:has(mat-icon:has-text('search'))",
                    ]
                    for rsel in reveal_selectors:
                        try:
                            rbtn = page.locator(rsel).first
                            if await rbtn.count() > 0 and await rbtn.is_visible():
                                await rbtn.click(timeout=2000)
                                await page.wait_for_timeout(500)
                        except Exception:
                            pass

                    # >>> type'tan bağımsız + görünür metin girişleri (arama kutusu
                    # çoğu zaman type='text' olmadan render edilir).
                    search_inputs = await page.locator(
                        "input[type='text'], input[type='search'], input:not([type]), "
                        "input[type='email'], input[aria-label*='search' i], "
                        "input[placeholder*='search' i], input[placeholder*='ara' i]"
                    ).all()
                    for search_input in search_inputs:
                        try:
                            if not await search_input.is_visible():
                                continue

                            await search_input.fill("test", timeout=4000)

                            search_btn = page.locator(
                                "button[type='submit'], input[type='submit'], "
                                "button:has-text('Ara'), button:has-text('Search'), "
                                "button:has-text('Submit')"
                            ).first
                            if await search_btn.count() > 0:
                                await search_btn.click(timeout=3000)
                                yield _log("search_triggered", query="test", page_url=current_url_str, via="button")
                            else:
                                # Submit butonu yok -> Enter dene (çoğu arama
                                # kutusu bunu dinler) ve debounce'lu canlı
                                # arama isteğinin ağa çıkması için kısa bekle.
                                await search_input.press("Enter")
                                yield _log("search_triggered", query="test", page_url=current_url_str, via="enter_or_debounce")

                            await page.wait_for_timeout(1200)  # Sonuçların/isteğin gelmesi için bekle

                            # >>> YENİ (bu segment): Arama, çoğu SPA'da yeni bir
                            # route'a götürür (ör. OWASP Juice Shop -> #/search?q=test).
                            # Bu yeni route'u hem kuyruğa (crawl için) hem de
                            # visited'a ekliyoruz; böylece "visited" listesi XSS
                            # dispatcher'a page_urls olarak geçtiğinde, arama
                            # sonuç sayfasındaki DOM-XSS sink'i de (#/search?q=...)
                            # test edilebiliyor. Aksi halde arama route'u hiçbir
                            # <a> linkinde görünmediği için keşfedilemiyordu.
                            post_search_url = page.url
                            if post_search_url and post_search_url not in visited:
                                parsed_ps = urlparse(post_search_url)
                                if parsed_ps.netloc == base_domain:
                                    # >>> DÜZELTME (v2): Eskiden burada
                                    # visited.add(post_search_url) de yapılıyordu. Bu,
                                    # crawl döngüsündeki "if next_url in visited: continue"
                                    # kontrolünün bu rotayı ATLAMASINA yol açıyordu; sonuç
                                    # olarak arama sonuç sayfası hiç extract_page_stats ile
                                    # analiz edilmiyor, arama input'u injection_target
                                    # olmuyordu (ör. denek uygulamada /search'teki innerHTML
                                    # DOM-XSS'i -XSS-01- hiç test edilmiyordu). Artık rota
                                    # yalnızca kuyruğa ekleniyor; crawl döngüsü onu gerçekten
                                    # gezip formlarını/inputlarını çıkarıyor. (Rota zaten
                                    # döngüde işlenince visited'a ekleniyor, bu yüzden
                                    # XSS dispatcher'a page_urls olarak yine ulaşıyor.)
                                    if post_search_url not in queue:
                                        queue.append(post_search_url)
                                    yield _log("search_route_discovered", search_url=post_search_url, page_url=current_url_str)

                            await discover_new_routes(current_url_str)
                            async for msg in interact_with_buttons(current_url_str):
                                yield msg

                            yield json.dumps({"type": "endpoints", "data": endpoints}, ensure_ascii=False)
                        except Exception as e:
                            logger.warning(f"Error triggering one search input on {current_url_str}: {e}")
                            continue
                except Exception as e:
                    logger.warning(f"Error enumerating search inputs on {current_url_str}: {e}")

            pages_crawled = 1
            max_pages = 15

            while pages_crawled < max_pages:
                # We are currently on page.url
                current_page_url = page.url

                # 1.5. Arama / Input Tetikleme (Search Trigger) — buton
                # etkileşiminden ÖNCE, DOM'da zaten görünen inputlar için.
                async for msg in trigger_search_inputs(current_page_url):
                    yield msg

                # 2. Extract and click buttons to find new routes
                async for msg in interact_with_buttons(current_page_url):
                    yield msg

                # Buton etkileşimleri sırasında yakalanan yeni endpoint'leri gönder
                yield json.dumps({"type": "endpoints", "data": endpoints}, ensure_ascii=False)

                # >>> YENİ: Butonlara tıklandıktan SONRA tekrar dene — bir ikon
                # (örn. büyüteç) tıklanıp gizli bir arama kutusu açığa çıkmış
                # olabilir; bu kutu bir önceki adımda DOM'da yoktu.
                async for msg in trigger_search_inputs(current_page_url):
                    yield msg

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

                    # >>> YENİ: istenen URL aynı domaindeydi ama sunucu bizi
                    # (örn. bir açık yönlendirme endpoint'i üzerinden) BAŞKA bir
                    # domaine taşımış olabilir. Böyle bir durumda bu sayfada
                    # form/buton/endpoint keşfine devam etmek anlamsız ve
                    # crawl bütçesini harici siteyi gezerek tüketir. Tespit
                    # edip hemen bilinen iyi bir sayfaya (final_url) geri dönüyoruz.
                    landed_netloc = urlparse(page.url).netloc
                    if landed_netloc != base_domain:
                        yield _log("off_domain_redirect_skipped",
                                   requested_url=next_url, landed_url=page.url)
                        try:
                            await page.goto(final_url, wait_until="domcontentloaded", timeout=timeout_ms)
                        except Exception:
                            pass
                        continue

                    # Extract endpoints again implicitly via page.on("request")
                    yield json.dumps({"type": "endpoints", "data": endpoints}, ensure_ascii=False)

                    # Sayfa istatistiklerini form envanteri ile birlikte gönder
                    await page.wait_for_timeout(1000)
                    yield await extract_page_stats()

                    # Discover links on the new page.
                    # >>> YENİ: "next_url" yerine GERÇEK page.url kullanılıyor.
                    # next_url, yönlendirme ÖNCESİ istenen adresti; sayfa farklı
                    # bir adrese yönlendirilmiş olabilir. Yanlış base ile
                    # urljoin() yapmak, birbirine karışmış/bozuk (ve asla var
                    # olmayan) URL'lerin kuyruğa eklenmesine yol açıyordu.
                    await discover_new_routes(page.url)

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
                    # >>> YENİ: Socket.IO handshake endpoint'leri (EIO/transport/t/sid gibi
                    # parametreler) herhangi bir SQL sorgusuna gitmeyen, kütüphanenin kendi
                    # bağlantı protokolüne ait parametrelerdir — hangi uygulama olursa olsun
                    # (sadece Juice Shop'a özel değil) test etmek anlamsız ve zaman kaybı.
                    if parsed.path.rstrip("/").endswith("/socket.io"):
                        continue
                    # >>> YENİ: keep_blank_values=True — "?q=" gibi DEĞERİ BOŞ
                    # parametreler de hedef sayılsın. Arama kutuları sıklıkla
                    # sayfa yüklenirken boş değerle (q=) çağrılır; eski kod bu
                    # parametreyi tamamen düşürüyordu, dolayısıyla enjekte
                    # edilebilir arama endpoint'i hiç test edilmiyordu.
                    params = parse_qs(parsed.query, keep_blank_values=True)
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

            # >>> YENİ: dispatcher'lar artık async generator — işlem sırasında
            # canlı log mesajları yayınlıyorlar ("[SQLi] ... deneniyor..." vb.).
            # Son yield ettikleri özel "_internal" mesajından asıl sonuç
            # listesini çıkarıp, geri kalan her mesajı olduğu gibi dışarı
            # (websocket'e) iletiyoruz.
            yield _log("dispatcher_started")
            sqli_results = []
            try:
                async for msg in run_sqli_tests(injection_targets, auth_token=captured_auth_token, storage_state=captured_storage_state):
                    parsed = None
                    try:
                        parsed = json.loads(msg)
                    except Exception:
                        pass
                    if parsed and parsed.get("type") == "sqli_results_internal":
                        sqli_results = parsed.get("data", [])
                    else:
                        yield msg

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
                scan_failed = True
                logger.warning(f"Dispatcher hatasi: {e}")
                yield _log("dispatcher_error", error=str(e))

            yield _log("xss_dispatcher_started")
            xss_results = []
            try:
                async for msg in run_xss_tests(injection_targets, storage_state=captured_storage_state, page_urls=list(visited)):
                    parsed = None
                    try:
                        parsed = json.loads(msg)
                    except Exception:
                        pass
                    if parsed and parsed.get("type") == "xss_results_internal":
                        xss_results = parsed.get("data", [])
                    else:
                        yield msg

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
                scan_failed = True
                logger.warning(f"XSS Dispatcher hatasi: {e}")
                yield _log("xss_dispatcher_error", error=str(e))
            # <<< YENİ bloğun sonu

            yield _log("analysis_completed", total_crawled=pages_crawled)

    except Exception as e:
        scan_failed = True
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
    # Hata alan tarama ASLA "completed" bildirmez.
    yield _status("failed" if scan_failed else "completed")
    logger.info("Tarama döngüsü tamamlandı → %s", url)