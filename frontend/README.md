# SiberSeyyah arayüzü

React 19, TypeScript, Vite ve Tailwind CSS. Tarama sunucusuyla tek bir WebSocket üzerinden konuşur.

```bash
npm install
npm run dev        # geliştirme sunucusu, http://localhost:5180
npm run build      # tip kontrolü ve üretim derlemesi
npm run lint
npm test           # node:test, ek bağımlılık yok
```

Sunucu adresi varsayılan olarak `ws://127.0.0.1:8000/ws/scan` adresidir. Değiştirmek için derlemeden önce `VITE_WS_URL` tanımlayın.

## Klasörler

| Klasör | İçerik |
| --- | --- |
| `src/app` | Yönlendirme, tema ve dil tercihi, hata sınırı |
| `src/scan` | Tarama çekirdeği: mesaj tipleri, soket, durum, bulgular, yüzey, rapor. Arayüzden bağımsızdır |
| `src/i18n` | `engine.*`: sunucunun gönderdiği anahtarlar. `ui.*`: arayüz metinleri |
| `src/ui` | Ortak bileşenler |
| `src/pages` | Tanıtım, belgeler ve panel |
| `src/styles` | Renk ve ölçü değişkenleri (`tokens.css`), temel stiller |

`src/scan/protocol.ts` sunucu sözleşmesidir. Buradaki alan adları `backend/routers/ws_scan.py` ile aynı kalmalıdır.

`src/pages/landing/recording.json`, bilerek açıklı yazılmış yerel test uygulamasında yapılan gerçek bir taramanın kaydıdır.
