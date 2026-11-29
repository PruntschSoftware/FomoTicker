// Interessenten-Seite für den E-Paper-Ticker (Testlauf: Wie viele wollen einen?)
// Speichert keine personenbezogenen Daten: Der Klick auf "Will ich haben" erhöht nur einen Zähler.
// Markenname und Social-Links kommen wie auf der Watchlist-Seite ausschließlich aus der Umgebung.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export const TICKER_T = {
  en: {
    title: 'E-Paper Stock Ticker',
    kicker: 'Coming soon',
    by: 'by',
    h1: 'Your stocks on your desk. No app, no notifications.',
    lead: 'A small e-paper ticker that shows your stocks at a glance. Reads like paper, no glowing screen, no pings pulling you into your broker app.',
    feats: [
      '2.9″ e-paper display, sharp and glare-free',
      'Your own list of stocks and ETFs',
      'Updates every minute',
      'Built-in rechargeable battery, USB-C',
    ],
    price: 'Planned price',
    priceValue: '€44.99',
    want: 'I want one',
    wantNote: 'No sign-up, no email. We only count the click.',
    thanks: 'Thanks, you’re counted!',
    thanksText: 'If enough people want one, it gets built. The launch will be announced here:',
    follow: 'Follow',
    live: 'live price',
    sample: 'sample',
    legal: 'Not financial advice.',
    photoAlt: 'The e-paper stock ticker on a desk, showing NVDA',
  },
  de: {
    title: 'E-Paper-Aktienticker',
    kicker: 'Bald verfügbar',
    by: 'von',
    h1: 'Deine Aktien auf dem Schreibtisch. Ohne App, ohne Push.',
    lead: 'Ein kleiner E-Paper-Ticker, der dir deine Aktien auf einen Blick zeigt. Liest sich wie Papier, kein Leuchten, keine Benachrichtigung, die dich in die Broker-App zieht.',
    feats: [
      '2,9″-E-Paper-Display, scharf und blendfrei',
      'Deine eigene Liste mit Aktien und ETFs',
      'Aktualisiert jede Minute',
      'Eingebauter Akku, Laden über USB-C',
    ],
    price: 'Geplanter Preis',
    priceValue: '44,99 €',
    want: 'Will ich haben',
    wantNote: 'Keine Anmeldung, keine E-Mail. Wir zählen nur den Klick.',
    thanks: 'Danke, du bist gezählt!',
    thanksText: 'Wenn genug Leute einen wollen, wird er gebaut. Den Start gibt es hier:',
    follow: 'Folgen',
    live: 'Live-Kurs',
    sample: 'Beispiel',
    legal: 'Keine Anlageberatung.',
    photoAlt: 'Der E-Paper-Aktienticker auf dem Schreibtisch mit NVDA-Kurs',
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

// Werte, die das Display zeigt, solange (oder falls) keine Live-Kurse da sind
const SAMPLE = [
  { s: 'NVDA', p: 0, c: 0 },
  { s: 'AAPL', p: 0, c: 0 },
  { s: 'TSLA', p: 0, c: 0 },
];

const CSS = `
:root{--bg:#0b0e13;--panel:#141922;--line:#262e3b;--text:#eef2f6;--muted:#8a94a6;--accent:#2ee59d}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
html,body{margin:0;background:var(--bg);color:var(--text);font:16px/1.5 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
body{min-height:100vh;display:flex;justify-content:center;padding:28px 16px 40px;
  background:radial-gradient(80% 50% at 50% 0%,rgba(46,229,157,.10),transparent 70%),var(--bg)}
main{width:100%;max-width:460px}
.hero{display:block;width:100%;height:auto;border-radius:16px;margin:0 0 20px;background:#111;box-shadow:0 18px 44px rgba(0,0,0,.55)}
.kick{display:flex;align-items:center;gap:8px;font-size:12px;letter-spacing:.09em;text-transform:uppercase;color:var(--accent);font-weight:600}
.kick i{width:7px;height:7px;border-radius:50%;background:#ff2d6f;box-shadow:0 0 0 3px rgba(255,45,111,.22)}
.kick span{color:var(--muted);font-weight:500}
h1{margin:10px 0 10px;font-size:27px;line-height:1.2;letter-spacing:-.01em}
.lead{margin:0 0 22px;color:#b9c2d0}
/* Gerät */
.dev{position:relative;margin:6px auto 10px;width:100%;max-width:400px;aspect-ratio:2.35/1;border-radius:14px;padding:7.5% 7%;
  background:linear-gradient(160deg,#2a2c30,#18191c 60%,#121315);box-shadow:0 18px 40px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.06)}
.dev:after{content:"";position:absolute;inset:0;border-radius:14px;opacity:.35;pointer-events:none;
  background-image:radial-gradient(rgba(255,255,255,.05) 1px,transparent 1px);background-size:3px 3px}
.epd{position:relative;height:100%;border-radius:3px;background:#e6e6e0;display:flex;overflow:hidden;padding:2.2%;
  box-shadow:0 0 0 2px #0d0d0e,inset 0 2px 6px rgba(0,0,0,.18)}
.epd .sym{flex:0 0 30%;border-radius:2px;background:#141414;color:#f2f2ec;display:grid;place-items:center;font-weight:800;font-size:clamp(18px,6vw,27px);letter-spacing:.01em}
.epd .val{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#141414;padding-top:4%}
.epd .p{font-family:"Arial Narrow","Roboto Condensed",ui-sans-serif,system-ui,sans-serif;font-stretch:condensed;font-size:clamp(34px,12.5vw,56px);line-height:1;font-weight:500;letter-spacing:.02em}
.epd .c{font-weight:700;font-size:clamp(14px,4.4vw,20px);margin-top:4%}
.epd.flash .sym,.epd.flash .val{animation:fl .5s steps(2) 1}
@keyframes fl{0%{filter:invert(1)}100%{filter:none}}
.tag{text-align:center;font-size:12px;color:var(--muted);margin:0 0 22px}
ul{list-style:none;margin:0 0 18px;padding:0;display:grid;gap:8px}
li{display:flex;gap:10px;align-items:flex-start;color:#d7dde6}
li:before{content:"";flex:none;width:18px;height:18px;margin-top:2px;border-radius:50%;
  background:var(--accent) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%2306210f' stroke-width='3.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M5 12l5 5 9-10'/%3E%3C/svg%3E") center/12px no-repeat}
.price{display:flex;justify-content:space-between;align-items:baseline;padding:14px 16px;border:1px solid var(--line);border-radius:12px;background:var(--panel);margin-bottom:14px}
.price span{color:var(--muted)}
.price b{font-size:22px;color:var(--accent)}
button{display:block;width:100%;padding:16px;border:0;border-radius:12px;background:var(--accent);color:#06210f;font-weight:800;font-size:17px;cursor:pointer;
  box-shadow:0 8px 24px rgba(46,229,157,.25)}
button:disabled{opacity:.6;cursor:default}
.note{margin:10px 0 0;text-align:center;font-size:13px;color:var(--muted)}
.done{display:none;margin-top:16px;border-radius:16px;padding:1px;background:linear-gradient(135deg,#2ee59d,#2fb6ff 45%,#ff2d6f)}
.done .in{border-radius:15px;padding:16px;background:var(--panel)}
.done h2{margin:0 0 4px;font-size:19px}
.done p{margin:0 0 12px;color:#b9c2d0;font-size:14.5px}
.on .done{display:block}
.links{display:flex;gap:8px;flex-wrap:wrap}
.links a{flex:1 1 30%;display:flex;align-items:center;justify-content:center;gap:7px;padding:11px 8px;border-radius:10px;color:#fff;text-decoration:none;font-weight:600;font-size:14px}
.links svg{width:17px;height:17px;fill:currentColor}
.links a.tiktok{background:#000;box-shadow:inset 0 0 0 1px #2a2a2a,-2px 0 0 -1px #25f4ee,2px 0 0 -1px #fe2c55}
.links a.instagram{background:linear-gradient(45deg,#f9a825,#e1306c 45%,#833ab4)}
.links a.youtube{background:#ff0033}
footer{margin-top:26px;text-align:center;font-size:12px;color:var(--muted)}
footer a{color:var(--muted)}
`;

export function tickerPage(cfg, { lang = 'en' } = {}) {
  const L = TICKER_T[lang] || TICKER_T.en;
  const soc = cfg.social || {};
  const brand = soc.name || '';
  const nets = brand ? Object.keys(SOCIAL_LABEL).filter((n) => soc.links?.[n]) : [];
  const legal = [
    cfg.legal?.imprintUrl && `<a href="${esc(cfg.legal.imprintUrl)}">Impressum</a>`,
    cfg.legal?.privacyUrl && `<a href="${esc(cfg.legal.privacyUrl)}">Datenschutz</a>`,
  ].filter(Boolean).join(' · ');
  const data = JSON.stringify({ L, SAMPLE }).replace(/</g, '\\u003c');

  return `<!doctype html>
<html lang="${esc(lang)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#0b0e13">
<title>${esc(L.title)}${brand ? ' – ' + esc(brand) : ''}</title>
<meta name="description" content="${esc(L.lead)}">
<meta property="og:title" content="${esc(L.title)}${brand ? ' – ' + esc(brand) : ''}">
<meta property="og:description" content="${esc(L.h1)}">
<style>${CSS}</style>
</head>
<body>
<main id="m">
  <img class="hero" src="/ticker/photo.jpg" width="900" height="650" alt="${esc(L.photoAlt)}" fetchpriority="high">
  <div class="kick"><i></i>${esc(L.kicker)}${brand ? ` <span>· ${esc(L.by)} ${esc(brand)}</span>` : ''}</div>
  <h1>${esc(L.h1)}</h1>
  <p class="lead">${esc(L.lead)}</p>

  <div class="dev" aria-hidden="true"><div class="epd" id="epd">
    <div class="sym" id="sym">NVDA</div>
    <div class="val"><div class="p" id="p">—</div><div class="c" id="c">&nbsp;</div></div>
  </div></div>
  <p class="tag" id="tag">&nbsp;</p>

  <ul>${L.feats.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>
  <div class="price"><span>${esc(L.price)}</span><b>${esc(L.priceValue)}</b></div>

  <button id="want" type="button">${esc(L.want)}</button>
  <p class="note">${esc(L.wantNote)}</p>

  <section class="done" aria-live="polite"><div class="in">
    <h2>${esc(L.thanks)}</h2>
    <p>${esc(L.thanksText)}</p>
    ${nets.length ? `<div class="links">${nets.map((n) => `<a class="${n}" href="/go/${n}?src=ticker" target="_blank" rel="noopener nofollow" aria-label="${esc(L.follow + ' – ' + SOCIAL_LABEL[n])}">${icon(n)}<span>${SOCIAL_LABEL[n]}</span></a>`).join('')}</div>` : ''}
  </div></section>

  <footer>${esc(L.legal)}${legal ? ' · ' + legal : ''}</footer>
</main>
<script>
const { L, SAMPLE } = ${data};
const KEY = 'ticker-want-v1';
const m = document.getElementById('m'), btn = document.getElementById('want');
let marked = false;
try { marked = localStorage.getItem(KEY) === '1'; } catch { /* egal */ }
if (marked) { m.classList.add('on'); btn.disabled = true; }
btn.addEventListener('click', async () => {
  btn.disabled = true;
  try { await fetch('/ticker/want', { method: 'POST', headers: { 'X-Ticker': '1' } }); } catch { /* egal */ }
  try { localStorage.setItem(KEY, '1'); } catch { /* egal */ }
  m.classList.add('on');
  document.querySelector('.done').scrollIntoView({ behavior: 'smooth', block: 'center' });
});

// Display: drei bekannte Werte im Wechsel, mit echten Kursen, sobald sie da sind
const rows = SAMPLE.map((r) => ({ ...r }));
let live = false, i = 0;
const fmt = (n, d) => Number(n).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const epd = document.getElementById('epd');
function show() {
  const r = rows[i % rows.length];
  document.getElementById('sym').textContent = r.s;
  document.getElementById('p').textContent = r.p ? fmt(r.p, r.p >= 1000 ? 0 : 2) : '—';
  document.getElementById('c').textContent = r.p ? (r.c >= 0 ? '+' : '') + fmt(r.c, 2) + ' %' : '\\u00a0';
  document.getElementById('tag').textContent = live ? L.live : '\\u00a0';
  epd.classList.remove('flash'); void epd.offsetWidth; epd.classList.add('flash');
}
async function load() {
  try {
    const res = await fetch('/api/prices?k=' + rows.map((r) => r.s).join(','), { cache: 'no-store' });
    const q = (await res.json()).q || {};
    for (const r of rows) if (q[r.s] && q[r.s].p > 0) { r.p = q[r.s].p; r.c = q[r.s].c || 0; live = true; }
  } catch { /* Display bleibt bei — */ }
  show();
}
load();
setInterval(() => { i++; show(); }, 4000);
setInterval(load, 60000);
</script>
</body>
</html>`;
}
