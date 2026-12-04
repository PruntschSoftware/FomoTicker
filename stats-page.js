// Live-Dashboard für die Nutzungsstatistik (nur Summen). Lädt /api/stats jede Minute neu.
// Der Schlüssel kommt aus dem Link (?k=…) und wird nur an /api/stats weitergereicht.

import { NONCE } from './security.js';

export function statsPage({ appName = 'StockTicker' } = {}) {
  return `<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>${appName} Statistik</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap">
<style>
/* Layout: Kopfzeile mit Live-Status, Kennzahlen-Leiste, Verlauf, dann Verteilungen im Raster */
:root {
  --bg: #f4f6f5; --panel: #ffffff; --line: #dfe5e2; --fg: #16201c; --muted: #5d6b65;
  --up: #11895a; --up-soft: rgba(17,137,90,.14); --down: #c8434f; --accent: #11895a;
  --sans: "IBM Plex Sans", system-ui, -apple-system, "Segoe UI", sans-serif;
  --mono: "IBM Plex Mono", ui-monospace, "SFMono-Regular", Menlo, monospace;
  color-scheme: light;
}
@media (prefers-color-scheme: dark) {
  :root { --bg: #0b0f0d; --panel: #121815; --line: #223029; --fg: #e8efeb; --muted: #8fa39a;
    --up: #2ee59d; --up-soft: rgba(46,229,157,.14); --down: #ff5f6d; --accent: #2ee59d; color-scheme: dark; }
}
* { box-sizing: border-box; }
body { margin: 0; background: var(--bg); color: var(--fg); font: 15px/1.5 var(--sans); }
.wrap { max-width: 1120px; margin: 0 auto; padding-block: 28px 48px; padding-left: max(16px, env(safe-area-inset-left, 0px)); padding-right: max(16px, env(safe-area-inset-right, 0px)); display: grid; gap: 20px; }
header { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 8px 16px; }
h1 { margin: 0; font-size: 22px; font-weight: 600; letter-spacing: -.01em; }
.live { font: 13px var(--mono); color: var(--muted); display: flex; align-items: center; gap: 8px; }
.dot { width: 8px; height: 8px; border-radius: 50%; background: var(--up); box-shadow: 0 0 0 4px var(--up-soft); }
.dot.err { background: var(--down); box-shadow: none; }
.kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 1px; background: var(--line); border: 1px solid var(--line); border-radius: 10px; overflow: hidden; }
.kpi { background: var(--panel); padding: 14px 16px; display: grid; gap: 2px; }
.kpi .v { font: 500 28px/1.1 var(--mono); font-variant-numeric: tabular-nums; }
.kpi .l { font-size: 12px; color: var(--muted); text-transform: uppercase; letter-spacing: .06em; }
.kpi .s { font: 12px var(--mono); color: var(--muted); }
section { background: var(--panel); border: 1px solid var(--line); border-radius: 10px; padding: 16px; min-width: 0; }
h2 { margin: 0 0 12px; font-size: 13px; font-weight: 600; text-transform: uppercase; letter-spacing: .07em; color: var(--muted); }
.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 20px; }
.chart { width: 100%; height: 220px; display: block; }
.chart text { fill: var(--muted); font: 11px var(--mono); }
.bars { display: grid; gap: 8px; }
.bar { display: grid; grid-template-columns: minmax(0, 1fr) 46px; gap: 10px; align-items: center; }
.bar .name { display: flex; justify-content: space-between; gap: 8px; font-size: 14px; min-width: 0; }
.bar .name span:first-child { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.bar .track { grid-column: 1 / -1; height: 6px; background: var(--line); border-radius: 3px; overflow: hidden; margin-top: -4px; }
.bar .fill { height: 100%; background: var(--accent); border-radius: 3px; }
.bar .n { font: 13px var(--mono); text-align: right; font-variant-numeric: tabular-nums; }
.note { font-size: 13px; color: var(--muted); margin: 10px 0 0; }
.note a, .lnk { color: inherit; text-decoration: underline; cursor: pointer; }
.lnk { background: none; border: 0; padding: 0; font: inherit; }
.empty { color: var(--muted); font-size: 14px; }
.head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: baseline; gap: 8px 12px; margin-bottom: 12px; }
.head h2 { margin: 0; }
.pills { display: flex; gap: 4px; flex-wrap: wrap; }
.pills button { font: 12px var(--mono); color: var(--muted); background: transparent; border: 1px solid var(--line); border-radius: 999px; padding: 4px 10px; cursor: pointer; }
.pills button[aria-pressed="true"] { color: var(--fg); border-color: var(--accent); background: var(--up-soft); }
.pills button:focus-visible, select:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.bars-svg rect.b { fill: var(--accent); opacity: .55; cursor: pointer; }
.bars-svg rect.b.a { opacity: 1; }
.bars-svg rect.b.bb { fill: var(--muted); opacity: 1; }
.bars-svg text { fill: var(--muted); font: 11px var(--mono); }
.cmp { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 12px; margin-top: 14px; }
.cmp .box { border: 1px solid var(--line); border-radius: 8px; padding: 10px 12px; display: grid; gap: 4px; min-width: 0; }
.cmp label { font-size: 12px; color: var(--muted); text-transform: uppercase; letter-spacing: .06em; }
.cmp select { font: 13px var(--mono); color: var(--fg); background: var(--panel); border: 1px solid var(--line); border-radius: 6px; padding: 4px 6px; max-width: 100%; }
.cmp .big { font: 500 26px/1.1 var(--mono); font-variant-numeric: tabular-nums; }
.cmp .sub { font: 12px var(--mono); color: var(--muted); }
.delta.up { color: var(--up); } .delta.down { color: var(--down); }
.plot { position: relative; }
.plot svg { touch-action: pan-y; -webkit-user-select: none; user-select: none; -webkit-tap-highlight-color: transparent; cursor: crosshair; }
.xh { position: absolute; top: 12px; bottom: 26px; width: 1px; margin-left: -.5px; background: var(--fg); opacity: .35; pointer-events: none; }
.xd { position: absolute; width: 12px; height: 12px; margin: -6px 0 0 -6px; border-radius: 50%; background: var(--up); border: 2px solid var(--panel); pointer-events: none; }
.tip { position: absolute; top: -6px; background: var(--fg); color: var(--bg); font: 12px/1.4 var(--mono); padding: 5px 9px; border-radius: 6px; white-space: nowrap; pointer-events: none; box-shadow: 0 2px 8px rgba(0,0,0,.18); font-variant-numeric: tabular-nums; }
.tip b { font-weight: 500; }
dl { margin: 0; display: grid; grid-template-columns: auto 1fr; gap: 6px 16px; font-size: 14px; }
dt { color: var(--muted); } dd { margin: 0; font-family: var(--mono); text-align: right; }
</style>
</head>
<body>
<div class="wrap">
  <header>
    <h1>${appName} · Nutzung</h1>
    <div class="live"><span class="dot" id="dot"></span><span id="status">lädt …</span></div>
  </header>

  <div class="kpis" id="kpis"></div>
  <p class="note" id="ttools" hidden>Ticker-Seite: <a id="town" target="_blank" rel="noopener">dieses Gerät nicht mitzählen</a> · <button type="button" class="lnk" id="treset">Zähler auf 0 setzen</button> · <a id="twait" rel="noopener">Warteliste (CSV)</a></p>

  <section>
    <div class="head">
      <h2>Neue Uhren pro Tag</h2>
      <div class="pills" id="range" role="group" aria-label="Zeitraum">
        <button type="button" data-d="14">14 Tage</button>
        <button type="button" data-d="30" aria-pressed="true">30 Tage</button>
        <button type="button" data-d="90">90 Tage</button>
        <button type="button" data-d="0">Alle</button>
      </div>
    </div>
    <div class="plot"><svg class="chart bars-svg" id="inst" viewBox="0 0 800 220" role="img" aria-label="Neue Uhren pro Tag"></svg></div>
    <div class="cmp">
      <div class="box"><label for="dayA">Tag A</label><select id="dayA"></select><span class="big" id="valA">–</span><span class="sub" id="subA"></span></div>
      <div class="box"><label for="dayB">Tag B</label><select id="dayB"></select><span class="big" id="valB">–</span><span class="sub" id="subB"></span></div>
      <div class="box"><label>Ø im Zeitraum</label><span class="big" id="avg">–</span><span class="sub" id="avgSub"></span></div>
      <div class="box"><label>Bester Tag</label><span class="big" id="best">–</span><span class="sub" id="bestSub"></span></div>
    </div>
    <p class="note">Gezählt werden neu angemeldete echte Uhren nach Wiener Kalendertag. Mit dem Finger oder der Maus über das Diagramm fahren zeigt die Werte, Tippen auf einen Balken wählt ihn als Tag A. Neuinstallationen auf derselben Uhr zählen nicht doppelt, deshalb liegt Garmins Download-Zahl etwas höher.</p>
  </section>

  <section>
    <h2>Aktive echte Uhren pro Tag (UTC)</h2>
    <div class="plot"><svg class="chart" id="chart" viewBox="0 0 800 220" role="img" aria-label="Aktive Uhren pro Tag"></svg></div>
    <p class="note" id="chartNote"></p>
  </section>

  <div class="grid">
    <section><h2>Uhrmodelle (aktiv 7 Tage)</h2><div class="bars" id="models"></div></section>
    <section><h2>Sprache (aktiv 30 Tage)</h2><div class="bars" id="langs"></div></section>
    <section><h2>Aktienauswahl (aktiv 30 Tage)</h2><div class="bars" id="lists"></div><p class="note">Standardliste = AAPL, MSFT, NVDA, AMZN, TSLA, nie geändert. Ab App 1.8 führt die Kachel „+ Aktien wählen“ am Listenende zur Web-Watchlist.</p></section>
    <section><h2>Beliebteste Aktien (selbst gewählt)</h2><div class="bars" id="syms"></div><p class="note" id="symNote"></p></section>
    <section><h2>App-Version (aktiv 30 Tage)</h2><div class="bars" id="vers"></div></section>
    <section><h2>Zusammensetzung</h2><dl id="mix"></dl></section>
  </div>
</div>
<script nonce="${NONCE}">
const key = new URLSearchParams(location.search).get('k') || '';
const LANG = { en: 'Englisch', de: 'Deutsch', fr: 'Französisch', es: 'Spanisch', it: 'Italienisch', nl: 'Niederländisch',
  pl: 'Polnisch', pt: 'Portugiesisch', sv: 'Schwedisch', da: 'Dänisch', nb: 'Norwegisch', fi: 'Finnisch', cs: 'Tschechisch',
  hu: 'Ungarisch', ru: 'Russisch', ja: 'Japanisch', zh: 'Chinesisch', ko: 'Koreanisch', tr: 'Türkisch', el: 'Griechisch',
  hr: 'Kroatisch', sk: 'Slowakisch', sl: 'Slowenisch', ro: 'Rumänisch', uk: 'Ukrainisch', '?': 'unbekannt (App < 1.7)' };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function bars(el, rows, label = (k) => k) {
  if (!rows.length) { el.innerHTML = '<p class="empty">Noch keine Daten.</p>'; return; }
  const max = Math.max(...rows.map((r) => r.n));
  const total = rows.reduce((a, r) => a + r.n, 0);
  el.innerHTML = rows.map((r) => '<div class="bar"><div class="name"><span>' + esc(label(r.k)) + '</span><span>'
    + Math.round((r.n / total) * 100) + ' %</span></div><div class="n">' + r.n + '</div>'
    + '<div class="track"><div class="fill" style="width:' + (r.n / max) * 100 + '%"></div></div></div>').join('');
}

let inst = [], range = 30, dayA = null, dayB = null;
const WD = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
const fmtDay = (d) => { const t = new Date(d + 'T12:00:00Z'); return WD[t.getUTCDay()] + ' ' + d.slice(8) + '.' + d.slice(5, 7) + '.'; };
const shift = (d, n) => { const t = new Date(d + 'T12:00:00Z'); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); };
const valOf = (d) => { const r = inst.find((x) => x.day === d); return r ? r.n : null; };

function delta(a, b) {
  if (a == null || b == null) return '';
  const diff = a - b;
  const pct = b > 0 ? Math.round((diff / b) * 100) : null;
  const cls = diff > 0 ? 'up' : diff < 0 ? 'down' : '';
  return '<span class="delta ' + cls + '">' + (diff > 0 ? '+' : '') + diff + (pct != null ? ' (' + (pct > 0 ? '+' : '') + pct + ' %)' : '') + '</span>';
}

function visible() { return range > 0 ? inst.slice(-range) : inst; }

function renderInstalls() {
  const rows = visible();
  const svg = document.getElementById('inst');
  const W = Math.max(280, Math.round(svg.clientWidth || 800)), H = 220, L = 30, R = 8, T = 12, B = 26;
  svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
  if (!rows.length) { svg.innerHTML = ''; return; }
  const max = Math.max(1, ...rows.map((r) => r.n));
  const step = Math.max(1, Math.ceil(max / 4)); const top = step * 4;
  const bw = (W - L - R) / rows.length; const gap = Math.min(4, bw * 0.25);
  const y = (v) => T + (H - T - B) * (1 - v / top);
  let g = '';
  for (let v = 0; v <= top; v += step) g += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="var(--line)"/>'
    + '<text x="' + (L - 6) + '" y="' + (y(v) + 4) + '" text-anchor="end">' + v + '</text>';
  const every = Math.max(1, Math.ceil(rows.length / Math.max(3, Math.floor(W / 70))));
  rows.forEach((r, i) => {
    const x = L + i * bw + gap / 2; const h = Math.max(r.n > 0 ? 2 : 0, y(0) - y(r.n));
    const cls = 'b' + (r.day === dayA ? ' a' : '') + (r.day === dayB ? ' bb' : '');
    g += '<rect class="' + cls + '" data-day="' + r.day + '" x="' + x + '" y="' + (y(0) - h) + '" width="' + Math.max(1, bw - gap) + '" height="' + h + '"><title>' + fmtDay(r.day) + ': ' + r.n + ' neu</title></rect>';
    const lastI = rows.length - 1;
    if ((i % every === 0 && lastI - i >= Math.ceil(every * 0.7)) || i === lastI) g += '<text x="' + (x + (bw - gap) / 2) + '" y="' + (H - 6) + '" text-anchor="middle">' + r.day.slice(8) + '.' + r.day.slice(5, 7) + '</text>';
  });
  svg.innerHTML = g;
  GEO.inst = { n: rows.length, W, idx: (px) => Math.floor((px - L) / bw), x: (i) => L + i * bw + bw / 2, y: (i) => y(rows[i].n),
    html: (i) => '<b>' + fmtDay(rows[i].day) + '</b> · ' + rows[i].n + ' neu' + (valOf(shift(rows[i].day, -7)) != null ? '<br>Vorwoche ' + valOf(shift(rows[i].day, -7)) : '') };
  refreshScrub('inst');

  // Auswahl-Listen (neueste zuerst)
  const opts = inst.slice().reverse().map((r) => '<option value="' + r.day + '">' + fmtDay(r.day) + ' · ' + r.n + '</option>').join('');
  const sa = document.getElementById('dayA'), sb = document.getElementById('dayB');
  if (sa.dataset.len !== String(inst.length)) { sa.innerHTML = opts; sb.innerHTML = opts; sa.dataset.len = String(inst.length); }
  sa.value = dayA; sb.value = dayB;
  const a = valOf(dayA), b = valOf(dayB);
  document.getElementById('valA').textContent = a ?? '–';
  document.getElementById('subA').innerHTML = 'Vortag ' + (valOf(shift(dayA, -1)) ?? '–') + ' · Vorwoche ' + (valOf(shift(dayA, -7)) ?? '–');
  document.getElementById('valB').innerHTML = (b ?? '–');
  document.getElementById('subB').innerHTML = 'A gegenüber B: ' + (delta(a, b) || '–');
  const sum = rows.reduce((t, r) => t + r.n, 0);
  document.getElementById('avg').textContent = (sum / rows.length).toFixed(1).replace('.', ',');
  document.getElementById('avgSub').textContent = sum + ' neu in ' + rows.length + ' Tagen';
  const best = rows.reduce((m, r) => (r.n > m.n ? r : m), rows[0]);
  document.getElementById('best').textContent = best.n;
  document.getElementById('bestSub').textContent = fmtDay(best.day);
}

document.getElementById('range').addEventListener('click', (e) => {
  const btn = e.target.closest('button'); if (!btn) return;
  range = Number(btn.dataset.d);
  document.querySelectorAll('#range button').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
  try { localStorage.setItem('range', String(range)); } catch (err) { /* egal */ }
  renderInstalls();
});
document.getElementById('inst').addEventListener('click', (e) => {
  const r = e.target.closest('rect[data-day]'); if (!r) return;
  dayA = r.dataset.day; renderInstalls();
});
document.getElementById('dayA').addEventListener('change', (e) => { dayA = e.target.value; renderInstalls(); });
document.getElementById('dayB').addEventListener('change', (e) => { dayB = e.target.value; renderInstalls(); });
try { const r = Number(localStorage.getItem('range')); if ([0, 14, 30, 90].includes(r) && localStorage.getItem('range') !== null) {
  range = r; document.querySelectorAll('#range button').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.d) === r))); } } catch (err) { /* egal */ }

// Finger/Maus über ein Diagramm ziehen: Linie, Punkt und Werte zum Zeitpunkt
const GEO = {}, SCRUB = {};
function scrubAt(id, i) {
  const g = GEO[id], st = SCRUB[id];
  if (!g || !g.n) return hideScrub(id);
  i = Math.max(0, Math.min(g.n - 1, i)); st.i = i;
  const k = st.svg.getBoundingClientRect().width / g.W || 1; // viewBox -> Pixel
  const px = g.x(i) * k;
  st.line.hidden = st.dot.hidden = st.tip.hidden = false;
  st.line.style.left = px + 'px';
  st.dot.style.left = px + 'px'; st.dot.style.top = g.y(i) * k + 'px';
  st.tip.innerHTML = g.html(i);
  const w = st.tip.offsetWidth, max = st.svg.getBoundingClientRect().width;
  st.tip.style.left = Math.max(0, Math.min(max - w, px - w / 2)) + 'px';
  st.tip.style.transform = 'translateY(-100%)';
}
function hideScrub(id) { const st = SCRUB[id]; if (!st) return; st.i = null; st.line.hidden = st.dot.hidden = st.tip.hidden = true; }
function refreshScrub(id) { const st = SCRUB[id]; if (st && st.i != null) scrubAt(id, st.i); }
function setupScrub(id) {
  const svg = document.getElementById(id), box = svg.parentElement;
  const mk = (c) => { const d = document.createElement('div'); d.className = c; d.hidden = true; box.appendChild(d); return d; };
  const st = SCRUB[id] = { svg, line: mk('xh'), dot: mk('xd'), tip: mk('tip'), i: null, down: false };
  const at = (e) => { const r = svg.getBoundingClientRect(); const g = GEO[id]; if (!g) return;
    scrubAt(id, g.idx((e.clientX - r.left) * (g.W / r.width))); };
  svg.addEventListener('pointerdown', (e) => { st.down = true; at(e); });
  svg.addEventListener('pointermove', (e) => { if (st.down || e.pointerType === 'mouse') at(e); });
  const up = () => { st.down = false; };
  svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
  svg.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') hideScrub(id); });
  document.addEventListener('pointerdown', (e) => { if (!box.contains(e.target)) hideScrub(id); });
}
setupScrub('inst'); setupScrub('chart');

function chart(rows) {
  const svg = document.getElementById('chart');
  const W = Math.max(280, Math.round(svg.clientWidth || 800)), H = 220, L = 34, R = 10, T = 12, B = 26;
  svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
  if (!rows.length) { svg.innerHTML = ''; return; }
  const max = Math.max(1, ...rows.map((r) => r.active_real));
  const step = Math.max(1, Math.ceil(max / 4));
  const top = step * 4;
  const x = (i) => L + (rows.length === 1 ? (W - L - R) / 2 : (i * (W - L - R)) / (rows.length - 1));
  const y = (v) => T + (H - T - B) * (1 - v / top);
  let g = '';
  for (let v = 0; v <= top; v += step) {
    g += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="var(--line)" stroke-width="1"/>'
      + '<text x="' + (L - 6) + '" y="' + (y(v) + 4) + '" text-anchor="end">' + v + '</text>';
  }
  const pts = rows.map((r, i) => x(i) + ',' + y(r.active_real)).join(' ');
  const area = x(0) + ',' + y(0) + ' ' + pts + ' ' + x(rows.length - 1) + ',' + y(0);
  const every = Math.max(1, Math.ceil(rows.length / Math.max(3, Math.floor(W / 90))));
  const labels = rows.map((r, i) => (i % every === 0 || i === rows.length - 1)
    ? '<text x="' + x(i) + '" y="' + (H - 6) + '" text-anchor="middle">' + r.day.slice(5).split('-').reverse().join('.') + '</text>' : '').join('');
  const last = rows[rows.length - 1];
  svg.innerHTML = g + '<polygon points="' + area + '" fill="var(--up-soft)"/>'
    + '<polyline points="' + pts + '" fill="none" stroke="var(--up)" stroke-width="2.5" vector-effect="non-scaling-stroke"/>'
    + '<circle cx="' + x(rows.length - 1) + '" cy="' + y(last.active_real) + '" r="4" fill="var(--up)"/>' + labels;
  GEO.chart = { n: rows.length, W, idx: (px) => rows.length === 1 ? 0 : Math.round(((px - L) / (W - L - R)) * (rows.length - 1)), x, y: (i) => y(rows[i].active_real),
    html: (i) => '<b>' + fmtDay(rows[i].day) + '</b><br>' + rows[i].active_real + ' aktiv · ' + rows[i].new_real + ' neu' };
  refreshScrub('chart');
  document.getElementById('chartNote').textContent = rows.length < 2
    ? 'Der Verlauf startet heute und füllt sich ab jetzt Tag für Tag.'
    : 'Heute bisher: ' + last.active_real + ' aktive Uhren, ' + last.new_real + ' neu.';
}

async function load() {
  const dot = document.getElementById('dot'), status = document.getElementById('status');
  try {
    const r = await fetch('/api/stats?k=' + encodeURIComponent(key), { cache: 'no-store' });
    if (!r.ok) throw new Error(r.status === 404 ? 'Schlüssel ungültig' : 'HTTP ' + r.status);
    const s = await r.json();
    const d = s.devices;
    if (s.ticker) {
      document.getElementById('ttools').hidden = false;
      const own = document.getElementById('town');
      if (s.ticker.site) own.href = s.ticker.site + '/?own=1'; else own.hidden = true;
      document.getElementById('twait').href = '/api/stats/waitlist.csv?k=' + encodeURIComponent(key);
    }
    document.getElementById('kpis').innerHTML = [
      ['Gerade aktiv', d.active_1h, 'in der letzten Stunde'],
      ['Aktiv 24 h', d.active_1d, 'echte Uhren'],
      ['Aktiv 7 Tage', d.active_7d, '30 Tage ' + d.active_30d],
      ['Echte Uhren', d.real, 'registriert gesamt'],
      ['Neu', d.new_7d, 'in 7 Tagen · heute ' + d.new_1d],
      ['Web-Watchlist', d.with_watchlist, 'Uhren nutzen sie'],
      ...(s.social ? (() => { const c = (s.social.tiktok || 0) + (s.social.instagram || 0) + (s.social.youtube || 0); return [
        ['Social-Karte gesehen', s.social.cards || 0, 'im Bild · Seitenaufrufe ' + (s.social.pages || 0)],
        ['Social-Klicks', c, (s.social.cards ? Math.round((c / s.social.cards) * 100) + ' % Klickrate · ' : '') + 'TikTok ' + (s.social.tiktok || 0) + ' · Insta ' + (s.social.instagram || 0) + ' · YT ' + (s.social.youtube || 0)]]; })() : []),
      ...(s.ticker ? (() => { const t = s.ticker, c = t.clicks.tiktok + t.clicks.instagram + t.clicks.youtube; return [
        ['Ticker-Seite: Aufrufe', t.views, 'Suche ' + (t.fromSearch || 0) + ' · Social ' + (t.fromSocial || 0) + ' · Watchlist ' + ((t.fromPopup || 0) + (t.fromBar || 0)) + ' · direkt ' + Math.max(0, t.views - (t.fromSearch || 0) - (t.fromSocial || 0) - (t.fromPopup || 0) - (t.fromBar || 0))],
        ['Ticker: E-Mail-Warteliste', t.waitlist || 0, 'Adressen für die Startankündigung · CSV unten'],
        ['Ticker: Unterseiten', (t.pages ? t.pages.how + t.pages.desk + t.pages.gift : 0), t.pages ? 'So funktioniert er ' + t.pages.how + ' · Ratgeber ' + t.pages.desk + ' · Geschenk ' + t.pages.gift + ' · Startseite ' + t.pages.home : ''],
        ['Ticker: Aktie ausprobiert', t.tries || 0, (t.views ? Math.round(((t.tries || 0) / t.views) * 100) + ' % der Aufrufe' : 'noch keine Aufrufe') + ' · deutsche Seite ' + (t.german || 0)],
        ['Ticker: will ich haben', t.wants, 'Ziel 50 · ' + (t.views ? Math.round((t.wants / t.views) * 100) + ' % von ' + t.views + ' Aufrufen' : 'noch keine Aufrufe') + ' · Social-Klicks ' + c]]; })() : []),
    ].map(([l, v, sub]) => '<div class="kpi"><span class="l">' + l + '</span><span class="v">' + v + '</span><span class="s">' + esc(sub) + '</span></div>').join('');
    last = s.daily || [];
    chart(last);
    inst = s.installs || [];
    if (inst.length) {
      const today = inst[inst.length - 1].day;
      if (!dayA || !valOf(dayA) && valOf(dayA) !== 0) dayA = today;
      if (!dayB || !valOf(dayB) && valOf(dayB) !== 0) dayB = inst.length > 1 ? inst[inst.length - 2].day : today;
    }
    renderInstalls();
    bars(document.getElementById('models'), s.models);
    bars(document.getElementById('langs'), s.languages, (k) => LANG[k] || k);
    const LISTS = { web: 'Web-Watchlist', settings: 'Eigene Kürzel (Einstellungen)', default: 'Standardliste, nie geändert', unknown: 'noch unbekannt' };
    bars(document.getElementById('lists'), s.lists || [], (k) => LISTS[k] || k);
    bars(document.getElementById('syms'), s.symbols);
    bars(document.getElementById('vers'), s.versions);
    document.getElementById('symNote').textContent = 'Nur Uhren mit eigener Liste, die Standardliste zählt hier nicht mit. Symbole bekannt von ' + s.symbolsKnown + ' von ' + d.active_30d + ' aktiven Uhren (gezählt seit 27.10.).';
    document.getElementById('mix').innerHTML = [
      ['Registriert gesamt', d.total], ['davon echt', d.real], ['Simulator / Entwickler', d.dev], ['Test-Zugang', d.test],
      ['Ohne Modell (App < 1.5)', d.unknown], ['Nie Kurse geladen', d.never_loaded],
      ['Kursquelle', s.backend.source], ['Beobachtete Aktien (10 min)', s.backend.watched ?? '–'],
    ].map(([k, v]) => '<dt>' + esc(k) + '</dt><dd>' + esc(v) + '</dd>').join('');
    dot.className = 'dot';
    status.textContent = 'live · ' + new Date(s.at).toLocaleTimeString('de-AT', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  } catch (e) {
    dot.className = 'dot err';
    status.textContent = 'Fehler: ' + e.message;
  }
}
let last = null;
load();
// Zähler der Ticker-Seite auf 0 setzen (eigene Aufrufe, Tests). "Will ich haben" bleibt stehen.
document.getElementById('treset').addEventListener('click', async () => {
  if (!confirm('Aufrufe, Herkunft, Social-Klicks und „ausprobiert“ der Ticker-Seite auf 0 setzen? „Will ich haben“ bleibt.')) return;
  try { await fetch('/api/stats/ticker-reset?k=' + encodeURIComponent(key), { method: 'POST' }); } catch (e) { /* Anzeige unten zeigt den Stand */ }
  load();
});
setInterval(load, 60000);
window.addEventListener('resize', () => { if (last) chart(last); renderInstalls(); });
</script>
</body>
</html>`;
}
