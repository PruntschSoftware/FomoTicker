// Produktseite für den E-Paper-Ticker (Testlauf: Wie viele wollen einen?)
// Speichert keine personenbezogenen Daten: Der Klick auf "Will ich haben" erhöht nur einen Zähler.
// Produktname, Markenname und Social-Links kommen ausschließlich aus der Umgebung, nicht aus dem Repo.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export const TICKER_T = {
  en: {
    generic: 'E-Paper Stock Ticker',
    title: 'E-paper stock ticker for your desk',
    desc: 'A small e-ink display that shows your stocks and ETFs at a glance. No app, no notifications, no glowing screen. 2.9-inch e-paper, battery, USB-C. Planned price €44.99.',
    h1: 'The e-paper stock ticker for your desk.',
    lede: 'Your stocks at a glance, on a screen that reads like paper. No app to open, no notifications pulling you into your broker.',
    tryLabel: 'Try it with your stock',
    tryPh: 'Apple, SAP, MSCI World',
    live: 'Live price',
    noPrice: 'No price for this one right now. Try another stock.',
    noHits: 'Nothing found. Try the company name or the ticker.',
    searchDown: 'Search is not reachable right now. Try again in a moment.',
    price: 'Planned price',
    priceValue: '€44.99',
    want: 'I want one',
    counted: 'Counted. Thank you.',
    wantNote: 'No sign-up, no email. The click is only counted.',
    thanksText: 'If enough people want one, the first batch gets built. The launch is announced here:',
    follow: 'Follow on',
    realH: 'This is the device.',
    realP: 'Filmed on a desk. The screen is e-paper: it reflects light like a printed page, and it only changes when the price does.',
    videoLabel: 'The e-paper stock ticker on a desk while the Nvidia price updates',
    specsH: 'What you get',
    specs: [
      ['Display', '2.9-inch e-paper, black and white, easy to read in daylight'],
      ['Your list', 'Up to 10 stocks and ETFs of your choice'],
      ['Updates', 'Every minute'],
      ['Power', 'Built-in rechargeable battery, charges over USB-C'],
      ['Setup', 'In your phone’s browser. No app, no account'],
      ['Planned price', '€44.99'],
    ],
    stepsH: 'Set up in three steps',
    steps: [
      'Connect the ticker to your Wi-Fi.',
      'Open your list in the browser and add your stocks. Search by name, ticker, ISIN or WKN.',
      'Put it on your desk. It keeps itself up to date.',
    ],
    faqH: 'Questions',
    faq: [
      ['Can I buy it yet?', 'Not yet. If enough people click “I want one”, the first small batch gets built. The planned price is €44.99.'],
      ['Which stocks does it show?', 'US and European stocks and ETFs. You search by name, ticker, ISIN or WKN and build your own list of up to 10.'],
      ['Do I need an app?', 'No. You set it up once in your browser. After that the ticker runs on its own.'],
      ['Does the screen light up?', 'No. E-paper has no backlight. It reads like paper in daylight and stays dark at night, so nothing glows on your desk.'],
      ['How often do prices update?', 'Every minute.'],
    ],
    closeH: 'Want one on your desk?',
    photoAlt: 'E-paper stock ticker in a matte black case showing NVDA at 151.20, plus 1.26 percent',
    by: 'by',
    other: 'Deutsch',
    legal: 'Not financial advice.',
    imprint: 'Imprint',
    privacy: 'Privacy',
  },
  de: {
    generic: 'E-Paper-Aktienticker',
    title: 'E-Paper-Aktienticker für den Schreibtisch',
    desc: 'Ein kleines E-Ink-Display, das dir deine Aktien und ETFs auf einen Blick zeigt. Ohne App, ohne Push, ohne leuchtenden Bildschirm. 2,9 Zoll E-Paper, Akku, USB-C. Geplanter Preis 44,99 €.',
    h1: 'Der E-Paper-Aktienticker für deinen Schreibtisch.',
    lede: 'Deine Aktien auf einen Blick, auf einem Display, das sich liest wie Papier. Keine App zum Öffnen, kein Push, der dich in die Broker-App zieht.',
    tryLabel: 'Probier es mit deiner Aktie',
    tryPh: 'Apple, SAP, MSCI World',
    live: 'Live-Kurs',
    noPrice: 'Für diesen Wert gibt es gerade keinen Kurs. Probier einen anderen.',
    noHits: 'Nichts gefunden. Probier den Firmennamen oder das Kürzel.',
    searchDown: 'Die Suche ist gerade nicht erreichbar. Versuch es gleich noch einmal.',
    price: 'Geplanter Preis',
    priceValue: '44,99 €',
    want: 'Will ich haben',
    counted: 'Gezählt. Danke.',
    wantNote: 'Keine Anmeldung, keine E-Mail. Der Klick wird nur gezählt.',
    thanksText: 'Wenn genug Leute einen wollen, wird die erste Charge gebaut. Den Start gibt es hier:',
    follow: 'Folgen auf',
    realH: 'Das ist das Gerät.',
    realP: 'Gefilmt auf einem Schreibtisch. Das Display ist E-Paper: Es reflektiert Licht wie eine gedruckte Seite und ändert sich nur, wenn sich der Kurs ändert.',
    videoLabel: 'Der E-Paper-Aktienticker auf dem Schreibtisch, während sich der Nvidia-Kurs aktualisiert',
    specsH: 'Was du bekommst',
    specs: [
      ['Display', '2,9 Zoll E-Paper, schwarz-weiß, bei Tageslicht gut lesbar'],
      ['Deine Liste', 'Bis zu 10 Aktien und ETFs deiner Wahl'],
      ['Aktualisierung', 'Jede Minute'],
      ['Strom', 'Eingebauter Akku, Laden über USB-C'],
      ['Einrichtung', 'Im Browser am Handy. Ohne App, ohne Konto'],
      ['Geplanter Preis', '44,99 €'],
    ],
    stepsH: 'In drei Schritten eingerichtet',
    steps: [
      'Verbinde den Ticker mit deinem WLAN.',
      'Öffne deine Liste im Browser und füge deine Aktien hinzu. Suche nach Name, Kürzel, ISIN oder WKN.',
      'Stell ihn auf den Schreibtisch. Er hält sich selbst aktuell.',
    ],
    faqH: 'Fragen',
    faq: [
      ['Kann ich ihn schon kaufen?', 'Noch nicht. Wenn genug Leute auf „Will ich haben“ klicken, wird die erste kleine Charge gebaut. Der geplante Preis ist 44,99 €.'],
      ['Welche Aktien zeigt er?', 'Aktien und ETFs aus den USA und Europa. Du suchst nach Name, Kürzel, ISIN oder WKN und stellst dir deine eigene Liste mit bis zu 10 Werten zusammen.'],
      ['Brauche ich eine App?', 'Nein. Du richtest ihn einmal im Browser ein. Danach läuft der Ticker von allein.'],
      ['Leuchtet das Display?', 'Nein. E-Paper hat keine Hintergrundbeleuchtung. Bei Tageslicht liest es sich wie Papier, nachts bleibt es dunkel. Auf deinem Schreibtisch leuchtet nichts.'],
      ['Wie oft werden die Kurse aktualisiert?', 'Jede Minute.'],
    ],
    closeH: 'Willst du einen auf deinem Schreibtisch?',
    photoAlt: 'E-Paper-Aktienticker im mattschwarzen Gehäuse, zeigt NVDA bei 151,20 und plus 1,26 Prozent',
    by: 'von',
    other: 'English',
    legal: 'Keine Anlageberatung.',
    imprint: 'Impressum',
    privacy: 'Datenschutz',
  },
};

export function tickerLang(acceptLanguage) {
  for (const part of String(acceptLanguage || '').split(',')) {
    const l = part.trim().slice(0, 2).toLowerCase();
    if (TICKER_T[l]) return l;
  }
  return 'en';
}

const SOCIAL_LABEL = { tiktok: 'TikTok', instagram: 'Instagram', youtube: 'YouTube' };
const requireIcon = createRequire(import.meta.url);
function loadIcon(name) {
  try {
    const svg = readFileSync(requireIcon.resolve(`simple-icons/icons/${name}.svg`), 'utf8');
    const d = svg.match(/<path d="([^"]+)"/)?.[1] || '';
    return /^[\dA-Za-z .,\-]+$/.test(d) ? d : '';
  } catch {
    return '';
  }
}
const ICON = Object.fromEntries(Object.keys(SOCIAL_LABEL).map((n) => [n, loadIcon(n)]));
const icon = (n) => (ICON[n] ? `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${ICON[n]}"/></svg>` : '');

// Werte, die das Display im Wechsel zeigt, bis jemand eine eigene Aktie eingibt
const SAMPLE = ['NVDA', 'AAPL', 'TSLA'];

// Farben aus dem Gerät selbst: Papierweiß des Displays, Tinte, mattschwarzes Gehäuse
const CSS = `
@font-face{font-family:"Barlow Condensed";font-weight:500;font-display:swap;src:url(/ticker/a/bc-500.woff2) format("woff2")}
@font-face{font-family:"Barlow Condensed";font-weight:700;font-display:swap;src:url(/ticker/a/bc-700.woff2) format("woff2")}
@font-face{font-family:"Barlow";font-weight:400;font-display:swap;src:url(/ticker/a/b-400.woff2) format("woff2")}
@font-face{font-family:"Barlow";font-weight:600;font-display:swap;src:url(/ticker/a/b-600.woff2) format("woff2")}
:root{--paper:#e9eae4;--ink:#101211;--case:#1b1c1f;--graphite:#5a5e58;--rule:#c9cbc2;--field:#f5f6f1;
  --cond:"Barlow Condensed","Arial Narrow",ui-sans-serif,sans-serif;--body:"Barlow",ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif}
*,*:before,*:after{box-sizing:border-box}
html{-webkit-text-size-adjust:100%;scroll-behavior:smooth}
body{margin:0;background:var(--paper);color:var(--ink);font:400 18px/1.55 var(--body);-webkit-font-smoothing:antialiased}
img,video{display:block;max-width:100%;height:auto}
a{color:inherit}
:focus-visible{outline:3px solid var(--ink);outline-offset:3px}
.wrap{width:100%;max-width:1180px;margin:0 auto;padding:0 clamp(20px,5vw,48px)}
h1,h2{font-family:var(--cond);font-weight:700;margin:0;letter-spacing:-.012em}
h1{font-size:clamp(3.3rem,12.6vw,8.6rem);line-height:.86;max-width:11.5ch;text-wrap:balance}
h2{font-size:clamp(2.3rem,6.4vw,4.4rem);line-height:.95}
p{margin:0}

.top{display:flex;justify-content:space-between;align-items:baseline;gap:16px;padding-top:22px;padding-bottom:22px}
.mark{font:700 1.45rem/1 var(--cond);text-decoration:none;letter-spacing:.005em}
.lang{font-size:.95rem;text-underline-offset:4px}

.hero{padding-top:clamp(18px,4vw,44px);padding-bottom:clamp(56px,9vw,120px)}
.heroGrid{display:grid;gap:clamp(34px,6vw,72px);margin-top:clamp(30px,5vw,60px)}
@media(min-width:900px){.heroGrid{grid-template-columns:minmax(0,5fr) minmax(0,6fr);align-items:start}.stage{order:2}}
.lede{font-size:clamp(1.2rem,2.3vw,1.5rem);line-height:1.4;max-width:30ch}
.buy{margin-top:clamp(26px,4vw,40px)}
.price{display:flex;align-items:baseline;gap:14px;font-size:1rem;color:var(--graphite)}
.price b{font:700 clamp(2.4rem,6vw,3.4rem)/1 var(--cond);color:var(--ink);font-variant-numeric:tabular-nums}
.want{display:inline-block;margin-top:16px;padding:18px 34px 19px;border:0;border-radius:6px;background:var(--ink);color:var(--paper);
  font:600 1.55rem/1 var(--cond);letter-spacing:.01em;cursor:pointer;min-width:min(100%,280px)}
.want:hover{background:#2b2e2c}
.want:active{animation:ink .28s steps(2) 1}
.want:disabled{background:transparent;color:var(--ink);box-shadow:inset 0 0 0 2px var(--ink);cursor:default}
.note{margin-top:12px;font-size:.92rem;color:var(--graphite);max-width:34ch}
.done{display:none;margin-top:22px;padding-top:18px;border-top:2px solid var(--ink);max-width:38ch}
.counted .done{display:block}
.done p{font-size:1rem}
.links{display:flex;flex-wrap:wrap;gap:10px;margin-top:14px}
.links a{display:inline-flex;align-items:center;gap:8px;padding:10px 14px;border-radius:6px;box-shadow:inset 0 0 0 2px var(--ink);text-decoration:none;font-weight:600;font-size:.95rem}
.links a:hover{background:var(--ink);color:var(--paper)}
.links svg{width:17px;height:17px;fill:currentColor}

/* Das Gerät: Gehäuse und Display im echten Seitenverhältnis (Fenster 296 x 128) */
.dev{position:relative;width:100%;max-width:620px;aspect-ratio:2.28/1;border-radius:2.2% / 5%;padding:8.6% 14.2% 9% 14.2%;background:var(--case);
  box-shadow:0 1px 0 rgba(255,255,255,.07) inset,0 34px 38px -22px rgba(16,18,17,.5),0 12px 14px -10px rgba(16,18,17,.45)}
.dev:after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;opacity:.5;
  background-image:repeating-linear-gradient(0deg,rgba(255,255,255,.035) 0 1px,transparent 1px 3px)}
.epd{position:relative;z-index:1;height:100%;display:flex;background:#e4e5df;box-shadow:0 0 0 2px #0b0b0c,inset 0 2px 5px rgba(0,0,0,.2);overflow:hidden;container-type:inline-size}
.sym{flex:0 0 32.4%;display:grid;place-items:center;background:#161716;color:#eceee8;font:600 9.2cqw/1 var(--body);letter-spacing:.01em}
.val{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#161716;padding-top:3%}
.p{font:500 21.5cqw/.9 var(--cond);letter-spacing:.035em;font-variant-numeric:tabular-nums}
.c{font:400 7.4cqw/1 var(--body);margin-top:5%;font-variant-numeric:tabular-nums}
.epd.part .val,.epd.sympart .sym,.epd.sympart .val{animation:ink .42s steps(2) 1}
.epd.full{animation:ink .7s steps(3) 1}
@keyframes ink{0%{filter:invert(1)}100%{filter:none}}

.try{position:relative;max-width:620px;margin-top:18px}
.try label{display:block;font-weight:600;margin-bottom:8px}
.try input{width:100%;padding:15px 16px;border:2px solid var(--ink);border-radius:6px;background:var(--field);color:var(--ink);font:400 1.1rem/1.2 var(--body)}
.try input::placeholder{color:#8b8f88}
.hits{list-style:none;margin:6px 0 0;padding:0;border:2px solid var(--ink);border-radius:6px;background:var(--field);overflow:hidden}
.hits:empty{display:none}
.hits button{display:flex;justify-content:space-between;gap:14px;width:100%;padding:12px 16px;border:0;background:none;color:inherit;font:inherit;text-align:left;cursor:pointer}
.hits button:hover,.hits button:focus-visible{background:var(--ink);color:var(--paper);outline:0}
.hits b{font:600 1.05rem/1.4 var(--cond);letter-spacing:.03em;white-space:nowrap}
.hits span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.tag{min-height:1.5em;margin-top:16px;font-size:.92rem;color:var(--graphite);max-width:620px}
.msg{min-height:1.5em;margin-top:10px;font-size:.92rem}
.bar{position:fixed;left:0;right:0;bottom:0;z-index:5;display:flex;align-items:center;justify-content:space-between;gap:14px;padding:10px clamp(20px,5vw,48px) calc(10px + env(safe-area-inset-bottom));background:var(--paper);border-top:2px solid var(--ink)}
.bar[hidden]{display:none}
.bar .price{flex-direction:column;align-items:flex-start;gap:2px;font-size:.78rem;line-height:1.1}
.bar .price b{font-size:1.75rem;white-space:nowrap}
.bar .want{margin:0;min-width:0;padding:13px 22px 14px;font-size:1.3rem;white-space:nowrap}
@media(min-width:900px){.bar{display:none}}

.real{background:var(--case);color:var(--paper);padding:clamp(48px,8vw,104px) 0}
.real video,.real img{width:100%;border-radius:8px;background:#0c0c0d}
.realText{display:grid;gap:14px;margin-top:clamp(26px,4vw,44px)}
@media(min-width:900px){.realText{grid-template-columns:minmax(0,5fr) minmax(0,6fr);gap:clamp(34px,6vw,72px);align-items:start}}
.realText p{max-width:44ch;color:#d3d5cd}

.specs,.steps,.faq{padding-top:clamp(60px,9vw,120px)}
.specGrid{display:grid;gap:clamp(30px,5vw,64px);margin-top:clamp(26px,4vw,44px)}
@media(min-width:900px){.specGrid{grid-template-columns:minmax(0,5fr) minmax(0,6fr);align-items:start}}
.specGrid img{border-radius:8px}
dl{margin:0;border-top:2px solid var(--ink)}
dl div{display:grid;grid-template-columns:minmax(7.5rem,1fr) 2.1fr;gap:16px;padding:16px 0;border-bottom:1px solid var(--rule)}
dt{font:500 1.3rem/1.25 var(--cond);color:var(--graphite)}
dd{margin:0}

ol{list-style:none;counter-reset:s;margin:clamp(26px,4vw,44px) 0 0;padding:0;display:grid;gap:26px}
@media(min-width:900px){ol{grid-template-columns:repeat(3,1fr);gap:clamp(30px,5vw,64px)}}
ol li{counter-increment:s;border-top:2px solid var(--ink);padding-top:12px;max-width:34ch}
ol li:before{content:counter(s);display:block;font:700 4.6rem/1 var(--cond);margin-bottom:8px}

.faqList{margin-top:clamp(26px,4vw,44px);border-top:2px solid var(--ink);max-width:820px}
details{border-bottom:1px solid var(--rule)}
summary{display:flex;justify-content:space-between;gap:20px;padding:18px 0;cursor:pointer;list-style:none;font:500 1.55rem/1.2 var(--cond)}
summary::-webkit-details-marker{display:none}
summary:after{content:"+";font:400 1.7rem/1 var(--body);transition:transform .15s}
details[open] summary:after{transform:rotate(45deg)}
details p{padding:0 0 20px;max-width:62ch}

.close{padding-top:clamp(70px,11vw,150px);padding-bottom:clamp(60px,9vw,110px)}
.close h2{max-width:14ch}
footer{border-top:1px solid var(--rule);padding:22px 0 96px;font-size:.92rem;color:var(--graphite)}
@media(min-width:900px){footer{padding-bottom:34px}}
footer .wrap{display:flex;flex-wrap:wrap;gap:8px 22px;justify-content:space-between}
footer a{text-underline-offset:4px}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}.epd,.epd *,.want{animation:none!important}summary:after{transition:none}}
`;

const FONT_PRELOAD = ['bc-700', 'b-400'].map((f) => `<link rel="preload" href="/ticker/a/${f}.woff2" as="font" type="font/woff2" crossorigin>`).join('\n');

/**
 * urls: { self, en, de } absolute Adressen dieser Seite (für canonical und hreflang),
 *       base: absolute Basis für Bilder, home: Verweis des Schriftzugs
 */
export function tickerPage(cfg, { lang = 'en', urls = {} } = {}) {
  const L = TICKER_T[lang] || TICKER_T.en;
  const soc = cfg.social || {};
  const brand = soc.name || '';
  const name = cfg.ticker?.name || L.generic;
  const nets = brand ? Object.keys(SOCIAL_LABEL).filter((n) => soc.links?.[n]) : [];
  const base = (urls.base || '').replace(/\/+$/, '');
  const abs = (p) => `${base}${p}`;
  const title = cfg.ticker?.name ? `${name}: ${L.title}` : L.title;
  const legal = [
    cfg.legal?.imprintUrl && `<a href="${esc(cfg.legal.imprintUrl)}">${esc(L.imprint)}</a>`,
    cfg.legal?.privacyUrl && `<a href="${esc(cfg.legal.privacyUrl)}">${esc(L.privacy)}</a>`,
  ].filter(Boolean).join(' ');
  const other = lang === 'de' ? 'en' : 'de';
  const links = nets.length
    ? `<div class="links">${nets.map((n) => `<a href="/go/${n}?src=ticker" target="_blank" rel="noopener nofollow" aria-label="${esc(L.follow + ' ' + SOCIAL_LABEL[n])}">${icon(n)}<span>${SOCIAL_LABEL[n]}</span></a>`).join('')}</div>`
    : '';
  const done = `<div class="done" aria-live="polite"><p>${esc(L.thanksText)}</p>${links}</div>`;
  const ld = [
    {
      '@context': 'https://schema.org', '@type': 'Product', name, description: L.desc, category: L.generic,
      image: [abs('/ticker/a/desk-1600.jpg'), abs('/ticker/a/device-1400.jpg')],
      ...(brand ? { brand: { '@type': 'Brand', name: brand } } : {}),
      ...(urls.self ? { url: urls.self } : {}),
    },
    {
      '@context': 'https://schema.org', '@type': 'FAQPage',
      mainEntity: L.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
    },
  ];
  const json = (o) => JSON.stringify(o).replace(/</g, '\\u003c');
  const data = json({ T: { live: L.live, noPrice: L.noPrice, noHits: L.noHits, searchDown: L.searchDown, counted: L.counted }, SAMPLE });

  return `<!doctype html>
<html lang="${esc(lang)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#e9eae4">
<title>${esc(title)}</title>
<meta name="description" content="${esc(L.desc)}">
${urls.self ? `<link rel="canonical" href="${esc(urls.self)}">` : ''}
${urls.en && urls.de ? `<link rel="alternate" hreflang="en" href="${esc(urls.en)}">\n<link rel="alternate" hreflang="de" href="${esc(urls.de)}">\n<link rel="alternate" hreflang="x-default" href="${esc(urls.en)}">` : ''}
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(L.lede)}">
<meta property="og:image" content="${esc(abs('/ticker/a/og.jpg'))}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
${urls.self ? `<meta property="og:url" content="${esc(urls.self)}">` : ''}
<meta name="twitter:card" content="summary_large_image">
${cfg.ticker?.googleVerification ? `<meta name="google-site-verification" content="${esc(cfg.ticker.googleVerification)}">` : ''}
<link rel="icon" href="/ticker/a/icon.svg" type="image/svg+xml">
${FONT_PRELOAD}
<style>${CSS}</style>
<script type="application/ld+json">${json(ld)}</script>
</head>
<body>
<header class="wrap top">
  <a class="mark" href="${esc(urls.self || '#')}">${esc(name)}</a>
  ${urls[other] ? `<a class="lang" href="${esc(urls[other])}" hreflang="${other}" lang="${other}">${esc(L.other)}</a>` : ''}
</header>
<main id="m">
<section class="wrap hero">
  <h1>${esc(L.h1)}</h1>
  <div class="heroGrid">
    <div class="stage">
      <div class="dev" role="img" aria-label="${esc(L.photoAlt)}"><div class="epd full" id="epd">
        <div class="sym" id="sym">NVDA</div>
        <div class="val"><div class="p" id="p">151.20</div><div class="c" id="c">+1.26 %</div></div>
      </div></div>
      <p class="tag" id="tag" aria-live="polite"></p>
      <form class="try" id="try" role="search" autocomplete="off">
        <label for="q">${esc(L.tryLabel)}</label>
        <input id="q" type="search" inputmode="search" enterkeyhint="search" maxlength="40" placeholder="${esc(L.tryPh)}" aria-controls="hits">
        <ul class="hits" id="hits"></ul>
        <p class="msg" id="msg" aria-live="polite"></p>
      </form>
    </div>
    <div class="pitch">
      <p class="lede">${esc(L.lede)}</p>
      <div class="buy">
        <p class="price"><span>${esc(L.price)}</span> <b>${esc(L.priceValue)}</b></p>
        <button class="want" type="button" data-want>${esc(L.want)}</button>
        <p class="note">${esc(L.wantNote)}</p>
        ${done}
      </div>
    </div>
  </div>
</section>

<section class="real">
  <div class="wrap">
    <video id="loop" muted loop playsinline preload="none" poster="/ticker/a/poster.jpg" width="1280" height="720" aria-label="${esc(L.videoLabel)}">
      <source src="/ticker/a/loop.mp4" type="video/mp4">
    </video>
    <div class="realText"><h2>${esc(L.realH)}</h2><p>${esc(L.realP)}</p></div>
  </div>
</section>

<section class="wrap specs">
  <h2>${esc(L.specsH)}</h2>
  <div class="specGrid">
    <picture>
      <source type="image/webp" srcset="/ticker/a/device-700.webp 700w, /ticker/a/device-1400.webp 1400w" sizes="(min-width:900px) 520px, 92vw">
      <img src="/ticker/a/device-1400.jpg" srcset="/ticker/a/device-700.jpg 700w, /ticker/a/device-1400.jpg 1400w" sizes="(min-width:900px) 520px, 92vw" width="1400" height="611" loading="lazy" alt="${esc(L.photoAlt)}">
    </picture>
    <dl>${L.specs.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
  </div>
</section>

<section class="wrap steps">
  <h2>${esc(L.stepsH)}</h2>
  <ol>${L.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
</section>

<section class="wrap faq">
  <h2>${esc(L.faqH)}</h2>
  <div class="faqList">${L.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>
</section>

<section class="wrap close">
  <h2>${esc(L.closeH)}</h2>
  <div class="buy">
    <p class="price"><span>${esc(L.price)}</span> <b>${esc(L.priceValue)}</b></p>
    <button class="want" type="button" data-want>${esc(L.want)}</button>
    <p class="note">${esc(L.wantNote)}</p>
    ${done}
  </div>
</section>
</main>
<div class="bar" id="bar" hidden>
  <p class="price"><span>${esc(L.price)}</span> <b>${esc(L.priceValue)}</b></p>
  <button class="want" type="button" data-want>${esc(L.want)}</button>
</div>
<footer><div class="wrap">
  <span>${esc(name)}${brand ? ` ${esc(L.by)} ${esc(brand)}` : ''}</span>
  <span>${esc(L.legal)}${legal ? ' ' + legal : ''}</span>
</div></footer>
<script>
const { T, SAMPLE } = ${data};
const $ = (id) => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// "Will ich haben": nur zählen, im Browser merken
const KEY = 'ticker-want-v1', m = $('m'), wants = [...document.querySelectorAll('[data-want]')];
function counted() { m.classList.add('counted'); for (const b of wants) { b.disabled = true; b.textContent = T.counted; } $('bar').hidden = true; }
let marked = false;
try { marked = localStorage.getItem(KEY) === '1'; } catch { /* egal */ }
if (marked) counted();
for (const b of wants) b.addEventListener('click', async () => {
  counted();
  try { await fetch('/ticker/want', { method: 'POST', headers: { 'X-Ticker': '1' } }); } catch { /* egal */ }
  try { localStorage.setItem(KEY, '1'); } catch { /* egal */ }
});

// Display: schaltet wie das echte Gerät um (nur der Kurs, bei neuem Kürzel auch das Feld links)
const epd = $('epd'), fmt = (n, d) => Number(n).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
let shown = { s: 'NVDA', p: '151.20', c: '+1.26 %' };
function draw(s, price, chg) {
  const next = { s, p: fmt(price, price >= 10000 ? 0 : 2), c: (chg >= 0 ? '+' : '') + fmt(chg, 2) + ' %' };
  if (next.s === shown.s && next.p === shown.p && next.c === shown.c) return;
  const cls = next.s === shown.s ? 'part' : 'sympart';
  $('sym').textContent = next.s; $('p').textContent = next.p; $('c').textContent = next.c;
  $('sym').style.fontSize = next.s.length > 4 ? (36 / next.s.length) + 'cqw' : '';
  shown = next;
  epd.classList.remove('full', 'part', 'sympart'); void epd.offsetWidth; epd.classList.add(cls);
}
async function prices(keys) {
  const res = await fetch('/api/prices?k=' + keys.map(encodeURIComponent).join(','), { cache: 'no-store' });
  return (await res.json()).q || {};
}
let own = null, i = 0, book = {};
async function refresh() {
  try {
    if (own) { const q = (await prices([own.key]))[own.key]; if (q && q.p > 0) draw(own.symbol, q.p, q.c || 0); return; }
    book = await prices(SAMPLE);
  } catch { /* Display behält den letzten Stand */ }
}
function cycle() {
  if (own) return;
  const s = SAMPLE[i % SAMPLE.length], q = book[s];
  if (q && q.p > 0) { draw(s, q.p, q.c || 0); $('tag').textContent = T.live; }
  i++;
}
refresh().then(cycle);
setInterval(cycle, 4500);
setInterval(refresh, 60000);

// Eigene Aktie suchen und aufs Display legen
const q = $('q'), hits = $('hits'), tag = $('tag'), msg = $('msg');
let timer = 0, seq = 0;
function clearHits() { hits.textContent = ''; }
async function pick(r) {
  clearHits(); q.value = r.name;
  try {
    const p = (await prices([r.key]))[r.key];
    if (!p || !(p.p > 0)) { msg.textContent = T.noPrice; return; }
    own = { key: r.key, symbol: String(r.symbol || '').slice(0, 6) };
    draw(own.symbol, p.p, p.c || 0);
    tag.textContent = T.live + (p.cur ? ' (' + p.cur + ')' : ''); msg.textContent = '';
  } catch { msg.textContent = T.searchDown; }
}
async function search() {
  const term = q.value.trim(), my = ++seq;
  if (term.length < 2) { clearHits(); return; }
  try {
    const res = await fetch('/api/search?q=' + encodeURIComponent(term));
    const list = ((await res.json()).results || []).slice(0, 5);
    if (my !== seq) return;
    clearHits();
    if (!list.length) { msg.textContent = T.noHits; return; }
    msg.textContent = '';
    for (const r of list) {
      const li = document.createElement('li'), b = document.createElement('button'), n = document.createElement('span'), s = document.createElement('b');
      b.type = 'button'; n.textContent = r.name; s.textContent = r.symbol; b.append(n, s);
      b.addEventListener('click', () => pick(r)); li.append(b); hits.append(li);
    }
  } catch { if (my === seq) { clearHits(); msg.textContent = T.searchDown; } }
}
q.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(search, 260); });
$('try').addEventListener('submit', (e) => { e.preventDefault(); const first = hits.querySelector('button'); if (first) first.click(); else search(); });

// Handy: Leiste mit dem Knopf unten, solange keiner der Knöpfe im Bild ist
const bar = $('bar'), seen = new Set();
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((es) => {
    for (const e of es) { if (e.isIntersecting) seen.add(e.target); else seen.delete(e.target); }
    bar.hidden = seen.size > 0 || m.classList.contains('counted');
  });
  for (const b of wants) if (!bar.contains(b)) io.observe(b);
}

// Video läuft nur, solange es zu sehen ist
const v = $('loop');
if (calm) v.controls = true;
else if ('IntersectionObserver' in window) new IntersectionObserver((es) => { for (const e of es) { if (e.isIntersecting) v.play().catch(() => { v.controls = true; }); else v.pause(); } }, { threshold: 0.35 }).observe(v);
</script>
</body>
</html>`;
}
