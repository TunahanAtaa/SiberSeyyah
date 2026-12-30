import type { Lang } from "../../i18n/index.ts";
import type { Method } from "../../scan/findings.ts";

/** "{ad}" yer tutucularını doldurur. */
export function fill(text: string, data: Record<string, string | number | undefined>): string {
  return text.replace(/\{(\w+)\}/g, (all, key: string) => String(data[key] ?? all));
}

const tr = {
  navHow: "Nasıl ilerler",
  navMethods: "Neyi dener",
  title: "Sitenizi bir saldırgan gibi gezer, bulduğunu kanıtıyla yazar.",
  lead: "SiberSeyyah web uygulamanızı gerçek bir tarayıcıyla dolaşır, formlarına ve adreslerine bir saldırganın yazacağı şeyleri yazar. İşe yarayan her denemeyi kanıtıyla önünüze koyar.",
  install: "Kurulumu gör",
  installNote: "Kendi bilgisayarınızda çalışır. Python ve Node.js gerekir.",
  formLabel: "Hedef adres",
  formNote: "Panel bu adresle açılır, tarama siz başlatana kadar beklemede kalır.",

  soundingTitle: "Gerçek bir taramadan: {time} içinde {n} bulgu. Hedef, bu proje için bilerek açıklı yazılmış test uygulaması.",
  soundingHint: "Çizgi ne kadar derinse açık o kadar önemli. Diğer bulgular için çizgilere basın.",
  tried: "Denenen",
  triedFallback: "Forma yazılıp kaydedilen küçük bir kod",
  got: "Sonuç",
  results: {
    auth_bypass: "Şifre yanlıştı, giriş yine de açıldı. Sunucu {before} yerine {after} döndürdü.",
    union_based: "Sorguya eklenen işaret cevapta geri geldi. Aynı yolla gerçek kayıtlar da okunabilir.",
    error_based: "Tek bir karakter sorguyu bozdu. Sunucu {before} yerine {after} döndürdü.",
    boolean_based: "Doğru ve yanlış koşul farklı cevap verdi.",
    dom_execution_stored: "Temiz bir oturumda sayfa açılınca kod yeniden çalıştı.",
    dom_execution_reflected: "Tarayıcı bunu yazı olarak göstermedi, kod olarak çalıştırdı.",
    dom_execution: "Bağlantı açılınca tarayıcı bunu kod olarak çalıştırdı.",
  } satisfies Record<Method, string>,

  labTitle: "Tarama sürerken bulgular önünüze düşer",
  labBody: "Panelde bulgunun ne olduğunu, kanıtını ve nasıl düzeltileceğini yan yana okursunuz. Bitince hepsini tek dosyalık bir rapor olarak indirirsiniz.",
  labAlt: "SiberSeyyah paneli: bulgu listesi ve seçili bulgunun kanıtı",

  howTitle: "Bir tarama dört adımda biter",
  howLead: "Örnekler yukarıdaki taramadan alındı.",
  steps: [
    {
      title: "Gezer",
      body: "Gerçek bir tarayıcı sayfaları açar, düğmelere basar, arama kutularını dener ve sayfaların yaptığı API isteklerini dinler. Bir taramada en fazla 15 sayfa gezilir.",
    },
    {
      title: "SQL Injection dener",
      body: "Veritabanı sorgusunu bozmaya çalışır: her alana özel karakterler, doğru/yanlış koşullar ve UNION sorguları gönderir. Cevabı dokunulmamış istekle karşılaştırır.",
    },
    {
      title: "XSS dener",
      body: "Alanlara ve adrese küçük bir kod bırakır. Kod tarayıcıda gerçekten çalışırsa bulgu sayılır. Kalıcı olup olmadığına temiz bir oturumda ayrıca bakılır.",
    },
    {
      title: "Yazar",
      body: "Bulguları önem sırasıyla, adresi ve kanıtıyla listeler. Test edilemeyen ya da atlanan yerleri gizlemez.",
    },
  ],
  reportHas: "Raporda ne var",
  reportItems: ["Her bulgunun kanıtı", "Anlamı ve nasıl düzeltileceği", "Test edilemeyen ve atlanan yerler", "Keşfedilen uç noktalar"],
  reportFormat: "Tek dosya HTML. İnternet bağlantısı olmadan açılır, yazdırılabilir.",
  pagesLabel: "Gezilen sayfalar",

  limitsTitle: "Yapmadıkları",
  limitsLead: "Temiz bir sonuç, uygulamanın güvenli olduğu anlamına gelmez.",
  limitsMore: "Yedi tespit yönteminin tamamı",
  limits: [
    "SQL Injection ve XSS dışındaki zafiyet türlerini aramaz.",
    "Zaman tabanlı kör SQL Injection denemez.",
    "Bir taramada 15 sayfadan fazlasını gezmez.",
    "Sonuçları saklamaz. Kalıcı kopya için raporu indirirsiniz.",
  ],

  ctaTitle: "Kendi uygulamanızda deneyin",
  footer: "Üniversite bitirme projesi olarak geliştirilen akademik bir DAST aracı.",
};

type Copy = typeof tr;

const en: Copy = {
  navHow: "How it runs",
  navMethods: "What it tries",
  title: "Travels your site like an attacker and writes down the proof.",
  lead: "SiberSeyyah moves through your web application in a real browser and types what an attacker would type into its forms and addresses. Every attempt that works is laid out with its evidence.",
  install: "See the setup",
  installNote: "Runs on your own computer. Needs Python and Node.js.",
  formLabel: "Target address",
  formNote: "The scanner opens with this address and waits until you start.",

  soundingTitle: "From a real scan: {n} findings in {time}. The target is a test application written with deliberate flaws for this project.",
  soundingHint: "The deeper the line, the more serious the flaw. Press the lines to see the other findings.",
  tried: "Attempt",
  triedFallback: "A small piece of code typed into a form and saved",
  got: "Result",
  results: {
    auth_bypass: "The password was wrong and login opened anyway. The server returned {after} instead of {before}.",
    union_based: "The marker added to the query came back in the response. Real records can be read the same way.",
    error_based: "A single character broke the query. The server returned {after} instead of {before}.",
    boolean_based: "A true and a false condition gave different answers.",
    dom_execution_stored: "The code ran again when the page was opened in a clean session.",
    dom_execution_reflected: "The browser did not show this as text; it ran it as code.",
    dom_execution: "The browser ran this as code when the link was opened.",
  },

  labTitle: "Findings land in front of you while the scan runs",
  labBody: "The scanner shows what a finding is, its evidence and how to fix it side by side. When it ends, you download everything as a single-file report.",
  labAlt: "The SiberSeyyah scanner: findings list and the evidence for the selected finding",

  howTitle: "A scan takes four steps",
  howLead: "The examples come from the scan above.",
  steps: [
    {
      title: "It explores",
      body: "A real browser opens pages, clicks buttons, tries search boxes and listens to the API requests the pages make. A scan visits at most 15 pages.",
    },
    {
      title: "It tries SQL injection",
      body: "It tries to break the database query: every field receives special characters, true and false conditions, and UNION queries. The response is compared with an untouched request.",
    },
    {
      title: "It tries XSS",
      body: "A small piece of code is left in fields and in the address. It counts only if it really runs in the browser. A clean session then checks whether it persists.",
    },
    {
      title: "It writes it down",
      body: "Findings are listed by severity with their address and evidence. Places that were skipped or could not be tested are not hidden.",
    },
  ],
  reportHas: "What the report contains",
  reportItems: ["Evidence for every finding", "What it means and how to fix it", "What was skipped or not tested", "Discovered endpoints"],
  reportFormat: "A single HTML file. Opens without an internet connection and can be printed.",
  pagesLabel: "Pages visited",

  limitsTitle: "What it does not do",
  limitsLead: "A clean result does not mean the application is safe.",
  limitsMore: "All seven detection methods",
  limits: [
    "It does not look for flaws other than SQL injection and XSS.",
    "It does not try time-based blind SQL injection.",
    "It does not visit more than 15 pages in one scan.",
    "It does not keep results. Download the report for a permanent copy.",
  ],

  ctaTitle: "Try it on your own application",
  footer: "An academic DAST tool developed as a university graduation project.",
};

export const COPY: Record<Lang, Copy> = { tr, en };
