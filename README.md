# SiberSeyyah

Tek sayfalı web uygulamalarında **SQL enjeksiyonu** ve **XSS** arayan dinamik uygulama güvenlik testi (DAST) aracı. Isparta Uygulamalı Bilimler Üniversitesi Bilgisayar Mühendisliği Bölümü'nde lisans tezi olarak geliştirildi.

![SiberSeyyah paneli: yerel test uygulamasında tamamlanmış bir tarama](frontend/src/assets/lab-dark.webp)

> **Yalnızca kendinize ait ya da test etmek için açık izin aldığınız sistemlerde kullanın.** İzinsiz tarama suç oluşturabilir. Sunucuda kullanıcı girişi yoktur; internete açmayın, kendi bilgisayarınızda çalıştırın.

## Nasıl çalışır?

1. **Keşif:** Uygulamayı görünmez bir Chromium penceresinde açar, bağlantı ve düğmeleri izler, sayfanın arka planda çağırdığı API adreslerini yakalar.
2. **SQL enjeksiyonu:** Hata, boolean ve UNION tabanlı testlerle giriş atlatmayı dener.
3. **XSS:** Yansıyan, kalıcı ve DOM tabanlı türleri dener. Bir bulguyu ancak gönderilen kod tarayıcıda gerçekten çalışırsa bildirir.
4. **Sonuç:** Bulgular tarama sürerken panelde görünür. Kanıt ve çözüm önerisiyle birlikte HTML raporu indirilebilir.

## Kurulum

Gerekenler: Python 3.10 veya üstü (3.14 ile denendi) ve Node.js 22.12 veya üstü.

**Sunucu** (`http://127.0.0.1:8000`)

```bash
cd backend
python3 -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
playwright install chromium
python -m uvicorn main:app --host 127.0.0.1 --port 8000
```

**Arayüz** (ikinci bir terminalde, `http://localhost:5180`)

```bash
cd frontend
npm ci
npm run dev
```

Denemek için bilerek açıklı yazılmış test uygulaması: [dast-test-app](https://github.com/TunahanAtaa/dast-test-app). Onu çalıştırıp panelde hedef olarak `http://localhost:5173/` yazın.

## Ölçüm sonuçları

Test uygulamasında 8 zafiyet ve 8 güvenli kontrol noktası var. Her satır üç çalıştırmaya dayanır; süre ortancadır.

| Araç | Bulunan zafiyet | Yanlış pozitif | Süre |
| --- | --- | --- | --- |
| SiberSeyyah v1 | 5/8 | 0 | 107 sn |
| SiberSeyyah v2 | 8/8 | 0 | 259 sn |
| OWASP ZAP 2.17.0, varsayılan | 0/8 | 0 | 30 sn |
| OWASP ZAP 2.17.0, en çok bulgu veren ayar* | 4/8 | 3–4 | 222 sn |

\* AJAX spider, API'nin portu kapsama elle eklenmiş, oturum açık.

Test uygulaması geliştirme sırasında da kullanıldı. Bu yüzden 8/8 sonucu bağımsız bir doğrulama sayılmaz.

## Sınırlar

- Yalnızca SQL enjeksiyonu ve XSS arar. CSRF, SSRF ve IDOR gibi açıkları aramaz.
- Bir taramada en fazla 15 sayfa gezer ve yalnızca bağlantı ile düğmelere tıklar.
- CAPTCHA ve çok adımlı doğrulamayı geçemez.
- Klasik uygulamalarda bazı açıkları kaçırır (örneğin DVWA'nın `sqli` ve `sqli_blind` sayfaları).
- Bulgu çıkmaması, uygulamanın güvenli olduğu anlamına gelmez.

## Sürümler ve klasörler

| Etiket | İçerik |
| --- | --- |
| `v1` | İlk ölçümlerde kullanılan sürüm |
| `v2` | Keşif ve XSS hatalarının düzeltildiği, tezdeki temel sürüm |
| `v3` | Klasik form tabanlı uygulamaların da kapsandığı sürüm |

`main` dalı, v3'ün üzerine yenilenen arayüzü de içerir.

- `backend/`: FastAPI sunucusu ve tarama motoru
- `frontend/`: React ve TypeScript arayüzü ([ayrıntılar](frontend/README.md))
- `docs/screenshots/`: geliştirme sürecinden ekran görüntüleri
