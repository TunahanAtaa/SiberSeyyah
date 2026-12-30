import type { Lang } from "../../i18n/index.ts";
import type { Method } from "../../scan/findings.ts";
import type { Severity } from "../../scan/protocol.ts";

/** Seviyeler backend/core/findings.py içindeki eşlemeyle aynıdır. */
export const METHOD_ROWS: { method: Method; kind: "SQLi" | "XSS"; severity: Severity }[] = [
  { method: "auth_bypass", kind: "SQLi", severity: "critical" },
  { method: "union_based", kind: "SQLi", severity: "critical" },
  { method: "error_based", kind: "SQLi", severity: "high" },
  { method: "boolean_based", kind: "SQLi", severity: "high" },
  { method: "dom_execution_stored", kind: "XSS", severity: "critical" },
  { method: "dom_execution_reflected", kind: "XSS", severity: "medium" },
  { method: "dom_execution", kind: "XSS", severity: "medium" },
];

const tr = {
  navHow: "Nasıl ilerler",
  navMethods: "Neyi dener",
  title: "Sitenizi bir saldırgan gibi gezer, bulduğunu kanıtıyla yazar.",
  lead: "SiberSeyyah web uygulamanızı gerçek bir tarayıcıyla dolaşır, form alanlarında ve adres parametrelerinde SQL Injection ile XSS dener. Her bulgunun yanında adresi, parametresi ve kanıtı durur.",
  formLabel: "Taramak istediğiniz adres",
  formNote: "Laboratuvar bu adresle açılır, tarama siz başlatana kadar beklemede kalır.",

  replayTitle: "Gerçek bir taramanın kaydı",
  replayBody:
    "Hedef, bu proje için bilerek açıklı yazılmış yerel test uygulaması. {duration} süren tarama hızlandırılarak oynatılıyor. Çizgiyi sürükleyin ya da bir bulguya basın.",
  play: "Oynat",
  pause: "Duraklat",
  replay: "Baştan oynat",
  scrub: "Taramadaki konum",
  scrubValue: "{time}, {n} bulgu",
  noFinding: "Henüz bulgu yok. Motor sayfaları geziyor ve denenecek alanları topluyor.",
  evidence: "Kanıt",

  howTitle: "Bir tarama dört adımda biter",
  howLead: "Örnekler yukarıdaki kayıttan alındı.",
  steps: [
    {
      title: "Gezer",
      body: "Headless Chromium sayfaları açar, düğmelere basar, arama kutularını dener ve sayfaların yaptığı API isteklerini dinler. Bir taramada en fazla 15 sayfa gezilir.",
    },
    {
      title: "SQL Injection dener",
      body: "Bulunan her parametreye bozucu karakterler, doğru/yanlış koşullar ve UNION sorguları gönderilir. Cevap, dokunulmamış istekle karşılaştırılır.",
    },
    {
      title: "XSS dener",
      body: "Alanlara ve adrese küçük bir kod bırakılır. Tarayıcıda gerçekten çalışırsa bulgu sayılır. Kalıcı olup olmadığı temiz bir oturumda ayrıca kontrol edilir.",
    },
    {
      title: "Yazar",
      body: "Bulgular önem seviyesi, adres, parametre ve kanıtla listelenir. Test edilemeyen hedefler gizlenmez, ayrıca belirtilir.",
    },
  ],
  reportHas: "Raporda ne var",
  reportItems: ["Bulgular ve kanıtları", "Seviye dağılımı", "Test edilemeyen hedefler", "Keşfedilen uç noktalar"],
  reportFormat: "Tek dosya HTML. İnternet bağlantısı olmadan açılır, yazdırılabilir.",
  noMatchPages: "Gezilen sayfalar",

  methodsTitle: "Neyi dener, neyi kanıt sayar",
  methodsLead: "Seviye, tespit yöntemine göre belirlenir. Sayısal bir CVSS puanı üretilmez.",
  colMethod: "Yöntem",
  colProof: "Kanıt sayılan",
  colLevel: "Seviye",
  proofs: {
    auth_bypass: "Yanlış şifreyle, SQL ifadesi sayesinde giriş yapılabilmesi",
    union_based: "Sorguya eklenen rastgele işaretin cevapta aynen görünmesi",
    error_based: "Bozucu karakterin cevabı normalden sapan bir sunucu hatasına çevirmesi",
    boolean_based: "Doğru ve yanlış koşulun farklı cevap üretmesi",
    dom_execution_stored: "Kaydedilen kodun temiz bir oturumda da çalışması",
    dom_execution_reflected: "Forma yazılan kodun aynı oturumda çalışması",
    dom_execution: "Adresteki değerin sayfa yüklenirken kod olarak çalışması",
  } satisfies Record<Method, string>,

  labTitle: "Bulguyu okumak için kurulmuş bir çalışma alanı",
  labBody: "Liste, kanıt ve motorun günlüğü aynı ekranda durur. Tarama sürerken de çalışır: bulgular doğrulandıkça listeye düşer.",
  labAlt: "SiberSeyyah laboratuvarı: bulgu listesi, seçili bulgunun kanıtı ve motor günlüğü",
  labPoints: [
    { title: "Girişli tarama", body: "Verdiğiniz bilgilerle oturum açar, korumalı sayfaları da gezer. Bilgiler kaydedilmez." },
    { title: "Saldırı yüzeyi", body: "Bulunan sayfa ve API adreslerini ağaç olarak çizer, bulgu çıkanları işaretler." },
    { title: "Tor desteği", body: "Yerelde çalışan bir Tor servisi varsa tarayıcı trafiğini onun üzerinden gönderebilir." },
  ],

  limitsTitle: "Yapmadıkları",
  limitsLead: "Temiz bir sonuç, uygulamanın güvenli olduğu anlamına gelmez.",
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
  lead: "SiberSeyyah moves through your web application in a real browser and tries SQL injection and XSS in form fields and address parameters. Every finding comes with its address, parameter and evidence.",
  formLabel: "Address you want to scan",
  formNote: "The lab opens with this address and waits until you start the scan.",

  replayTitle: "A recording of a real scan",
  replayBody:
    "The target is a local test app written with deliberate flaws for this project. The scan took {duration} and is played back faster. Drag the line or press a finding.",
  play: "Play",
  pause: "Pause",
  replay: "Play again",
  scrub: "Position in the scan",
  scrubValue: "{time}, {n} findings",
  noFinding: "No findings yet. The engine is visiting pages and collecting fields to test.",
  evidence: "Evidence",

  howTitle: "A scan takes four steps",
  howLead: "The examples come from the recording above.",
  steps: [
    {
      title: "It explores",
      body: "Headless Chromium opens pages, clicks buttons, tries search boxes and listens to the API requests the pages make. A scan visits at most 15 pages.",
    },
    {
      title: "It tries SQL injection",
      body: "Each parameter receives breaking characters, true and false conditions, and UNION queries. The response is compared with an untouched request.",
    },
    {
      title: "It tries XSS",
      body: "A small piece of code is left in fields and in the address. It counts only if it really runs in the browser. A clean session then checks whether it persists.",
    },
    {
      title: "It writes it down",
      body: "Findings are listed with severity, address, parameter and evidence. Targets that could not be tested are not hidden; they are listed separately.",
    },
  ],
  reportHas: "What the report contains",
  reportItems: ["Findings with evidence", "Severity breakdown", "Targets that could not be tested", "Discovered endpoints"],
  reportFormat: "A single HTML file. Opens without an internet connection and can be printed.",
  noMatchPages: "Pages visited",

  methodsTitle: "What it tries and what counts as proof",
  methodsLead: "Severity follows from the detection method. No numeric CVSS score is produced.",
  colMethod: "Method",
  colProof: "What counts as proof",
  colLevel: "Severity",
  proofs: {
    auth_bypass: "A SQL expression allows login with a wrong password",
    union_based: "A random marker added to the query appears in the response",
    error_based: "A breaking character turns a normal response into a server error",
    boolean_based: "A true and a false condition produce different responses",
    dom_execution_stored: "Saved code also runs in a clean session",
    dom_execution_reflected: "Code typed into a form runs in the same session",
    dom_execution: "A value in the address runs as code while the page loads",
  },

  labTitle: "A workspace built for reading findings",
  labBody: "The list, the evidence and the engine log share one screen. It works during a scan too: findings drop into the list as they are confirmed.",
  labAlt: "The SiberSeyyah lab: findings list, evidence for the selected finding and the engine log",
  labPoints: [
    { title: "Scans behind a login", body: "Logs in with the details you provide and visits protected pages too. The details are not stored." },
    { title: "Attack surface", body: "Draws the pages and API addresses it found as a tree and marks the ones with findings." },
    { title: "Tor support", body: "If a Tor service runs locally, browser traffic can go through it." },
  ],

  limitsTitle: "What it does not do",
  limitsLead: "A clean result does not mean the application is safe.",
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
