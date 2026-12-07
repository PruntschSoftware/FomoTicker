import crypto from 'node:crypto';
import { readFileSync } from 'node:fs';
import { breakdownStats, bumpCounter, deviceStats, installsPerDay, findDeviceByCode, findDeviceByToken, getWatchlist, modelStats, noteDeviceInfo, readCounters, registerDevice, resetTickerPageCounters, joinWaitlist, waitlistCount, waitlistRows, saveSubscription, saveWatchlist, updateDaily } from './db.js';
import { modelName } from './models.js';
import { statsPage } from './stats-page.js';
import { activatePage, alreadyActivePage, errorPage, freePage, successPage, watchlistCodePage, watchlistPage } from './pages.js';
import { parseSymbols } from './quotes.js';
import { qrRows } from './qr.js';
import { verifyWebhook } from './stripe.js';
import { pickLang } from './watchlist-page.js';
import { euKey, ISIN_RE, labelFromName, parseEuKey } from './eu.js';
import { createTickerSite } from './ticker-site.js';
import { API_CSP, baseHeaders, sealHtml } from './security.js';

const MAX_BODY = 64 * 1024;

// Foto des E-Paper-Tickers für /ticker und die Werbung auf der Watchlist-Seite
const TICKER_PHOTO = (() => { try { return readFileSync(new URL('./ticker-photo.jpg', import.meta.url)); } catch { return null; } })();

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (c) => {
      size += c.length;
      if (size > MAX_BODY) {
        reject(Object.assign(new Error('Body zu groß'), { status: 413 }));
        req.destroy();
      } else {
        chunks.push(c);
      }
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

function send(res, status, body, type = 'application/json; charset=utf-8', extra = {}) {
  const payload = typeof body === 'string' ? body : JSON.stringify(body);
  res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store', 'Content-Security-Policy': API_CSP, ...extra });
  res.end(payload);
}
const json = (res, status, body) => send(res, status, body);
// HTML-Seiten bekommen ihre eigene Content-Security-Policy (Skripte nur mit Nonce, siehe security.js)
const html = (res, status, body, opts) => {
  const page = sealHtml(body, opts);
  send(res, status, page.body, 'text/html; charset=utf-8', page.headers);
};

const IP_RE = /^[0-9a-fA-F:.]{3,45}$/;
/**
 * Adresse des Aufrufers für die Limits. Railway setzt X-Real-IP am Rand selbst und überschreibt
 * mitgeschickte Werte; ein Angreifer kann sich damit nicht als jemand anderes ausgeben.
 * X-Forwarded-For bleibt nur als Ersatz, falls der Header einmal fehlt.
 */
function clientIp(req) {
  const real = String(req.headers['x-real-ip'] || '').trim();
  if (IP_RE.test(real)) return real;
  const fwd = req.headers['x-forwarded-for'];
  return (fwd ? String(fwd).split(',')[0] : req.socket.remoteAddress || '').trim();
}

function prune(map, now) {
  // Erst Abgelaufenes entfernen; nur wenn das nicht reicht, alles (schützt den Speicher, ohne Limits grundlos zu vergessen)
  for (const [k, e] of map) if (now > e.reset) map.delete(k);
  if (map.size > 10000) map.clear();
}

// Einfaches Rate-Limit pro IP und Zweck (pro Instanz, reicht für den Start)
function createLimiter(limit, windowMs) {
  const hits = new Map();
  return (key) => {
    const now = Date.now();
    const entry = hits.get(key);
    if (!entry || now > entry.reset) {
      if (hits.size > 10000) prune(hits, now);
      hits.set(key, { count: 1, reset: now + windowMs });
      return true;
    }
    entry.count++;
    return entry.count <= limit;
  };
}

// Wie createLimiter, zählt aber verschiedene Werte: derselbe Wert kostet nur einmal je Zeitfenster
function createDistinctLimiter(limit, windowMs) {
  const hits = new Map();
  return (key, value) => {
    const now = Date.now();
    let entry = hits.get(key);
    if (!entry || now > entry.reset) {
      if (hits.size > 10000) prune(hits, now);
      entry = { seen: new Set(), reset: now + windowMs };
      hits.set(key, entry);
    }
    if (entry.seen.has(value)) return true;
    if (entry.seen.size >= limit) return false;
    entry.seen.add(value);
    return true;
  };
}

// Kursverlauf auf 0..100 skalieren (inkl. Vortagslinie), damit die Uhr nur kleine Ganzzahlen bekommt
export function normalizeSeries(values, prevClose) {
  const all = prevClose > 0 ? [...values, prevClose] : values;
  const lo = Math.min(...all);
  const hi = Math.max(...all);
  const span = hi - lo || 1;
  const scale = (v) => Math.round(((v - lo) / span) * 100);
  return { sp: values.map(scale), pc: prevClose > 0 ? scale(prevClose) : -1 };
}

// Punkte fürs Mini-Chart: höchstens max (ältere Uhren zeichnen max. 64 Polygonpunkte),
// am Ende der aktuelle Kurs, damit das Chart genau beim angezeigten Preis endet
export const CHART_MAX = 55;
export function chartPoints(values, price, max = CHART_MAX) {
  let v = values.filter((x) => Number.isFinite(x) && x > 0);
  const room = price > 0 ? max - 1 : max;
  if (v.length > room) {
    const out = [];
    for (let i = 0; i < room; i++) out.push(v[Math.round((i * (v.length - 1)) / (room - 1))]);
    v = out;
  }
  if (price > 0 && v[v.length - 1] !== price) v.push(price);
  return v;
}

const CODE_RE = /^[A-Z0-9]{6}$/;

function cleanWatchlist(items, max) {
  if (!Array.isArray(items)) return null;
  const out = [];
  const seen = new Set();
  for (const it of items) {
    const k = String(it?.k || '').toUpperCase();
    const [sym] = k.split('@');
    if (!parseSymbols(k, 1).length || seen.has(k)) continue;
    seen.add(k);
    const eu = parseEuKey(k);
    const isin = String(it?.i || eu?.isin || '').toUpperCase();
    const entry = {
      k,
      s: String(it?.s || (eu ? eu.label : sym)).toUpperCase().slice(0, 20),
      n: String(it?.n || '').slice(0, 80),
      x: String(it?.x || '').slice(0, 40),
    };
    if (ISIN_RE.test(isin)) entry.i = isin;
    // verfügbare Handelsplätze (für den Wechsel auf der Watchlist-Seite) und US-Kürzel
    if (Array.isArray(it?.vs)) entry.vs = it.vs.filter((v) => ['US', 'LS', 'TG'].includes(v)).slice(0, 3);
    if (it?.us && parseSymbols(String(it.us).toUpperCase(), 1).length && !String(it.us).includes('@')) entry.us = String(it.us).toUpperCase();
    out.push(entry);
    if (out.length >= max) break;
  }
  return out;
}

// Kopfzeile der Uhr: bei mehreren Quellen kurz ("Alpaca · L&S")
export function sourceLabel(src) {
  const parts = String(src || '').split(' / ').filter(Boolean);
  if (parts.length < 2) return parts[0] || '';
  return parts.map((p) => p.replace(/\s*\(.*?\)\s*/g, '').replace(' Exchange', '')).join(' · ');
}

const VENUE_OF = (k) => parseEuKey(k)?.venue || (String(k).includes('@') ? 'EX' : 'US');

// Demo-Kurs für Videoaufnahmen: "NVDA@DEMO" zeigt auf Geräten "NVDA" und springt alle 5 s in
// realistischer Spanne (höchstens ca. ±2 %) um den echten letzten Kurs. Nur wer den Schlüssel
// bewusst in seine Liste setzt, bekommt ihn; echte Kurse bleiben unberührt.
export const DEMO_RE = /^([A-Z0-9.\-]{1,12})@DEMO$/;
const DEMO_STEP_MS = 5000;
const DEMO_FALLBACK = 180;
function demoNoise(b) {
  const h = Math.sin(b * 12.9898 + 78.233) * 43758.5453;
  return (h - Math.floor(h)) * 2 - 1; // -1 … 1, fest je 5-s-Takt
}
export function demoQuote(base, now = Date.now()) {
  const b = Math.floor(now / DEMO_STEP_MS);
  const off = 0.009 * Math.sin(b / 11.3) + 0.004 * Math.sin(b / 3.7 + 1.3) + 0.0015 * demoNoise(b);
  const last = Array.isArray(base) && base[0] > 0 ? base[0] : DEMO_FALLBACK;
  const prev = Array.isArray(base) && base[6] > 0 ? base[6] : last / 1.012;
  const price = Math.round(last * (1 + off) * 100) / 100;
  const ch = Math.round((price - prev) * 100) / 100;
  const pct = Math.round(((price / prev) - 1) * 10000) / 100;
  return [price, ch, pct, prev, Math.max(price, last), Math.min(price, last), prev, 'NVIDIA (Demo)', 0, 0, ''];
}
/** Kurse holen, Demo-Schlüssel dabei über den echten Basiswert simulieren */
async function getWithDemo(quotes, keys) {
  const demo = keys.filter((k) => DEMO_RE.test(k));
  if (!demo.length) return quotes.get(keys);
  const bases = demo.map((k) => k.match(DEMO_RE)[1]);
  const real = keys.filter((k) => !DEMO_RE.test(k));
  const raw = await quotes.get([...new Set([...real, ...bases])]).catch(() => ({}));
  const out = {};
  for (const k of real) if (raw[k]) out[k] = raw[k];
  demo.forEach((k, i) => { out[k] = demoQuote(raw[bases[i]]); });
  return out;
}

export function createApp({ cfg, pool, quotes, series = null, directory = null, eu = null, stripe, log = console }) {
  const registerLimit = createLimiter(20, 60 * 60 * 1000);
  const activateLimit = createLimiter(30, 60 * 60 * 1000);
  const searchLimit = createLimiter(240, 60 * 1000);
  const codeLimit = createLimiter(60, 60 * 60 * 1000);
  const priceLimit = createLimiter(120, 60 * 1000);
  const logoLimit = createLimiter(600, 60 * 1000);
  const wantLimit = createLimiter(1, 24 * 60 * 60 * 1000); // "Will ich haben": 1 Klick pro IP und Tag (nur im Speicher)
  const joinLimit = createLimiter(5, 60 * 60 * 1000); // Warteliste: höchstens 5 Einträge je IP und Stunde
  const viewLimit = createLimiter(1, 10 * 60 * 1000); // Seitenaufruf Ticker: pro IP höchstens einer in 10 Minuten (nur im Speicher)
  const apiLimit = createLimiter(600, 60 * 1000);          // Uhr-Schnittstelle /v1: weit über jedem echten Takt, bremst nur Fluten
  const countLimit = createLimiter(10, 60 * 60 * 1000);    // Zähler (Popup, Karte, Klicks): je IP und Zähler höchstens 10 pro Stunde
  const newKeyLimit = createDistinctLimiter(40, 10 * 60 * 1000); // /api/prices: je IP höchstens 40 neue Symbole in 10 Minuten
  const euIpLimit = createLimiter(60, 60 * 1000);          // Suche bei den deutschen Handelsplätzen: je IP …
  const euAllLimit = createLimiter(240, 60 * 1000);        // … und insgesamt (schont die fremden Seiten, von denen die Kurse kommen)
  const logoFetchLimit = createLimiter(240, 60 * 1000);    // neue Logos beim Fremdanbieter holen: insgesamt
  const euCache = new Map();  // Suchbegriff -> { at, results }
  let logoBytes = 0;
  let healthAt = 0;
  const tickerSite = createTickerSite(cfg, { bump: (key) => bumpCounter(pool, key).catch(() => {}) });
  const tgListed = new Map(); // isin -> { at, ok }
  const logos = new Map();    // "s/NVDA" | "i/DE…" -> { at, body: Buffer | null }
  const shortUrl = (cfg.displayUrl || cfg.publicUrl).replace(/^https?:\/\//, '').replace(/\/+$/, '');

  const paywall = cfg.paywallEnabled;
  // Im Gratis-Modus ist jedes Gerät freigeschaltet; trial -1 = keine Testtage anzeigen
  const access = (device) => ({
    entitled: !paywall || device.entitled,
    trial: !paywall || device.subscribed ? -1 : device.trial_days_left,
  });

  function bearer(req) {
    const h = String(req.headers.authorization || '');
    return h.startsWith('Bearer ') ? h.slice(7).trim() : '';
  }

  async function handleRegister(req, res) {
    if (!registerLimit(clientIp(req))) return json(res, 429, { error: 'zu viele Anfragen' });
    let data = {};
    try {
      const raw = (await readBody(req)).toString('utf8');
      data = raw ? JSON.parse(raw) : {};
    } catch {
      return json(res, 400, { error: 'ungültiges JSON' });
    }
    const uid = typeof data.uid === 'string' && data.uid.length > 0 && data.uid.length <= 128 ? data.uid : null;
    const { token, device } = await registerDevice(pool, { uid, trialDays: cfg.trialDays });
    const a = access(device);
    return json(res, 200, {
      token,
      code: device.pair_code,
      url: shortUrl,
      st: a.entitled ? 'ok' : 'pay',
      trial: a.trial,
      free: !paywall,
    });
  }

  async function handleQuotes(req, res, url) {
    const token = bearer(req);
    if (!token) return json(res, 401, { error: 'Token fehlt' });
    const device = await findDeviceByToken(pool, token);
    if (!device) return json(res, 401, { error: 'Token unbekannt' });


    // Bewusst Status 200: manche Uhren liefern bei 4xx keinen Body an die App
    const a = access(device);
    if (!a.entitled) {
      return json(res, 200, { st: 'pay', code: device.pair_code, url: shortUrl });
    }

    // Watchlist von der Webseite hat Vorrang vor den Symbolen aus den Uhr-Einstellungen
    const wl = await getWatchlist(pool, device.id);
    const fromWeb = Array.isArray(wl) && wl.length > 0;
    const symbols = fromWeb
      ? wl.map((w) => w.k).slice(0, cfg.maxSymbols)
      : parseSymbols(url.searchParams.get('s'), cfg.maxSymbols);
    if (symbols.length === 0) return json(res, 400, { error: 'keine gültigen Symbole' });

    // Für die Statistik (nur Summen): Uhrmodell + Entwickler-Build (ab 1.5), Sprache + Version (ab 1.7), Symbole
    const pn = String(url.searchParams.get('m') || '');
    const ln = String(url.searchParams.get('l') || '').toLowerCase();
    const ver = String(url.searchParams.get('v') || '');
    noteDeviceInfo(pool, device, {
      partNumber: /^\d{3}-[A-Z0-9]{5}-\d{2}$/.test(pn) ? pn : null,
      dev: url.searchParams.get('d') === '1',
      lang: /^[a-z0-9]{2,5}$/.test(ln) ? ln : null,
      version: /^\d{1,2}\.\d{1,2}(\.\d{1,2})?$/.test(ver) ? ver : null,
      symbols: symbols.join(',').slice(0, 300),
    }).catch((err) => log.warn('Geräteinfo:', err.message));

    // Kurse und Charts gleichzeitig holen (beide warten bei zu alten Werten kurz auf frische)
    const serP = series && url.searchParams.get('sp') !== '0'
      ? series.get(symbols.filter((k) => !DEMO_RE.test(k))).catch(() => ({}))
      : Promise.resolve({});
    let raw;
    try {
      raw = await getWithDemo(quotes, symbols);
    } catch (err) {
      log.error('Kursabruf fehlgeschlagen:', err.message);
      return json(res, 502, { error: 'Datenquelle nicht erreichbar' });
    }
    const ser = await serP;

    const q = {};
    const n = {};
    const sp = {};
    const pc = {};
    const x = {};
    for (const k of symbols) {
      const r = raw[k];
      if (!r) continue;
      q[k] = r.slice(0, 7);
      // Vor-/Nachbörse: [kurs, änderung% gegen Schluss, "pre"|"post"]
      if (r[10] && r[8] > 0) x[k] = [r[8], r[9], r[10]];
      const name = (fromWeb && wl.find((w) => w.k === k)?.n) || r[7] || directory?.lookup(k)?.name || '';
      if (name) n[k] = name;
      if (Array.isArray(ser[k]) && ser[k].length >= 2) {
        const norm = normalizeSeries(chartPoints(ser[k], r[0]), r[6]);
        sp[k] = norm.sp;
        pc[k] = norm.pc;
      }
    }
    const body = {
      st: 'ok',
      src: sourceLabel(quotes.sourceFor ? quotes.sourceFor(Object.keys(q)) : quotes.source),
      code: device.pair_code,
      url: shortUrl,
      trial: a.trial,
      free: !paywall,
      q, n, sp, pc,
    };
    if (Object.keys(x).length) body.x = x;
    if (fromWeb) body.syms = symbols;
    return json(res, 200, body);
  }

  // QR-Code für die Uhr: Watchlist-Seite inkl. Code, als Zeilen aus "0"/"1"
  async function handleQr(req, res) {
    const token = bearer(req);
    if (!token) return json(res, 401, { error: 'Token fehlt' });
    const device = await findDeviceByToken(pool, token);
    if (!device) return json(res, 401, { error: 'Token unbekannt' });
    const base = (cfg.displayUrl ? `https://${shortUrl}` : cfg.publicUrl).replace(/\/+$/, '');
    const target = `${base}/w/${device.pair_code}`;
    return json(res, 200, { code: device.pair_code, url: target, qr: qrRows(target) });
  }

  // ---- Statistik (nur Summen) – geschützt mit Schlüssel im Link ------------------
  // STATS_KEY aus der Umgebung, sonst aus DATABASE_URL abgeleitet (steht nie im Code)
  const statsKey = cfg.statsKey
    || crypto.createHash('sha256').update(`${cfg.databaseUrl || ''}:fomoticker-stats`).digest('hex').slice(0, 24);
  const keyOk = (url) => {
    const k = String(url.searchParams.get('k') || '');
    return k.length === statsKey.length && crypto.timingSafeEqual(Buffer.from(k), Buffer.from(statsKey));
  };

  async function collectStats() {
    const [d, models, br, daily, installs] = await Promise.all([deviceStats(pool), modelStats(pool), breakdownStats(pool), updateDaily(pool, 30), installsPerDay(pool)]);
    const q = quotes.stats?.() || {};
    const social = cfg.social?.name ? await readCounters(pool, 'social_click_').catch(() => ({})) : null;
    if (social) {
      const v = await readCounters(pool, 'social_view_').catch(() => ({}));
      social.pages = v.page || 0; // Aufrufe der Watchlist-Seite
      social.cards = v.card || 0; // Social-Karte gesehen (nach dem Speichern)
    }
    // Ticker-Testlauf (/ticker): Aufrufe, "Will ich haben"-Klicks, Klicks auf die Social-Links
    const t = await readCounters(pool, 'ticker_').catch(() => ({}));
    const ticker = {
      views: t.view || 0,
      wants: t.want || 0,
      popups: t.pop || 0, // Popup auf der Watchlist-Seite angezeigt
      fromPopup: t.view_w || 0, // davon auf "Ansehen" getippt (Aufrufe von /ticker?src=w)
      fromBar: t.view_wb || 0, // Klicks auf die Werbezeile über der Social-Karte (/ticker?src=wb)
      clicks: { tiktok: t.click_tiktok || 0, instagram: t.click_instagram || 0, youtube: t.click_youtube || 0 },
      fromSearch: t.from_search || 0, // Aufrufe über Google und andere Suchmaschinen
      fromSocial: t.from_social || 0, // Aufrufe über TikTok, Instagram, YouTube
      german: t.lang_de || 0, // Aufrufe der deutschen Fassung
      tries: t.try || 0, // eigene Aktie auf dem Display ausprobiert
      waitlist: await waitlistCount(pool).catch(() => 0), // E-Mail-Adressen auf der Warteliste
      pages: { home: t.view_p_home || 0, how: t.view_p_how || 0, desk: t.view_p_desk || 0, gift: t.view_p_gift || 0, display: t.view_p_display || 0 }, // Aufrufe je Seite (inkl. Wechsel zwischen den Seiten)
      site: cfg.ticker?.url || '', // Adresse der Produktseite (für "dieses Gerät nicht mitzählen" im Dashboard)
    };
    return {
      at: new Date().toISOString(),
      social,
      ticker,
      devices: d,
      models: models.map((r) => ({ k: modelName(r.part_number), n: r.n })),
      languages: br.languages,
      versions: br.versions,
      symbols: br.symbols,
      symbolsKnown: br.symbolsKnown,
      lists: br.lists,
      daily,
      installs,
      backend: { source: quotes.source, watched: q.watched ?? null, cached: q.entries ?? null },
    };
  }

  async function handleStats(req, res, url) {
    if (!keyOk(url)) return json(res, 404, { error: 'nicht gefunden' });
    return json(res, 200, await collectStats());
  }

  async function handleActivate(req, res) {
    if (!activateLimit(clientIp(req))) {
      return html(res, 429, errorPage(cfg, 'Zu viele Versuche. Bitte später erneut.'));
    }
    const form = new URLSearchParams((await readBody(req)).toString('utf8'));
    const code = String(form.get('code') || '').trim().toUpperCase();
    if (!/^[A-Z0-9]{6}$/.test(code)) {
      return html(res, 400, activatePage(cfg, { code, error: 'Der Code hat 6 Zeichen.' }));
    }
    const device = await findDeviceByCode(pool, code);
    if (!device) {
      return html(res, 404, activatePage(cfg, { code, error: 'Code nicht gefunden. Bitte auf der Uhr prüfen.' }));
    }
    if (device.subscribed) return html(res, 200, alreadyActivePage(cfg));

    try {
      const session = await stripe.createCheckoutSession(device);
      res.writeHead(303, { Location: session.url, 'Cache-Control': 'no-store' });
      return res.end();
    } catch (err) {
      log.error('Checkout fehlgeschlagen:', err.message);
      return html(res, 502, errorPage(cfg, 'Zahlung konnte nicht gestartet werden. Bitte später erneut.'));
    }
  }

  async function handleWebhook(req, res) {
    const raw = await readBody(req);
    let event;
    try {
      event = verifyWebhook(raw, req.headers['stripe-signature'], cfg.stripe.webhookSecret);
    } catch (err) {
      log.warn('Webhook abgelehnt:', err.message);
      return json(res, 400, { error: 'Signatur ungültig' });
    }

    const obj = event.data?.object || {};
    let subscriptionId = null;
    let deviceId = null;
    let customerId = null;

    if (event.type === 'checkout.session.completed' && obj.mode === 'subscription') {
      subscriptionId = obj.subscription;
      customerId = obj.customer;
      deviceId = obj.client_reference_id || obj.metadata?.device_id || null;
    } else if (event.type?.startsWith('customer.subscription.')) {
      subscriptionId = obj.id;
    } else {
      return json(res, 200, { received: true, ignored: true });
    }
    if (!subscriptionId) return json(res, 200, { received: true, ignored: true });

    // Immer den aktuellen Stand bei Stripe holen – Events können in falscher Reihenfolge kommen
    const sub = await stripe.getSubscription(subscriptionId);
    const updated = await saveSubscription(pool, {
      deviceId: deviceId || sub.metadata?.device_id || null,
      customerId: customerId || sub.customer || null,
      subscriptionId: sub.id,
      status: sub.status,
    });
    log.info(`Webhook ${event.type}: Abo ${sub.id} -> ${sub.status} (${updated} Gerät)`);
    return json(res, 200, { received: true });
  }

  async function deviceForCode(req, code) {
    if (!CODE_RE.test(code)) return null;
    if (!codeLimit(clientIp(req))) {
      throw Object.assign(new Error('zu viele Versuche'), { status: 429 });
    }
    return findDeviceByCode(pool, code);
  }

  async function handleWatchlistApi(req, res, code) {
    const device = await deviceForCode(req, code);
    if (!device) return json(res, 404, { error: 'Code nicht gefunden' });
    if (req.method === 'GET') {
      return json(res, 200, { items: (await getWatchlist(pool, device.id)) || [], max: cfg.maxSymbols });
    }
    let data;
    try {
      data = JSON.parse((await readBody(req)).toString('utf8') || '{}');
    } catch {
      return json(res, 400, { error: 'ungültiges JSON' });
    }
    const items = cleanWatchlist(data.items, cfg.maxSymbols);
    if (!items) return json(res, 400, { error: 'items fehlt' });
    await saveWatchlist(pool, device.id, items);
    return json(res, 200, { ok: true, items });
  }

  // US-Suche (lokales Verzeichnis, sofort) bzw. deutsche Handelsplätze (scope=eu, über L&S)
  async function handleSearch(req, res, url) {
    if (!searchLimit(clientIp(req))) return json(res, 429, { error: 'zu viele Anfragen' });
    const q = String(url.searchParams.get('q') || '').slice(0, 60);
    if (url.searchParams.get('scope') === 'eu') {
      // Jede dieser Suchen fragt fremde Seiten ab: gleiche Begriffe kurz merken, den Rest begrenzen
      const term = q.trim().toLowerCase();
      const hit = euCache.get(term);
      if (hit && Date.now() - hit.at < 10 * 60 * 1000) return json(res, 200, { results: hit.results });
      if (!euIpLimit(clientIp(req)) || !euAllLimit('all')) return json(res, 429, { error: 'zu viele Anfragen' });
      const results = await searchEu(q);
      if (results.length) {
        if (euCache.size > 500) euCache.clear();
        euCache.set(term, { at: Date.now(), results });
      }
      return json(res, 200, { results });
    }
    const results = (directory ? directory.search(q, 12) : []).map((r) => ({
      ...r,
      logo: r.key.includes('@') ? '' : `/logo/s/${encodeURIComponent(r.symbol)}`,
      venues: [{ v: VENUE_OF(r.key), key: r.key }],
    }));
    return send(res, 200, { results, ready: (directory?.size || 0) > 0 }, 'application/json; charset=utf-8');
  }

  async function isOnTradegate(isin) {
    const hit = tgListed.get(isin);
    if (hit && Date.now() - hit.at < 24 * 3600 * 1000) return hit.ok;
    const ok = await eu.tradegate.listed(isin);
    if (tgListed.size > 5000) tgListed.clear();
    tgListed.set(isin, { at: Date.now(), ok });
    return ok;
  }

  async function searchEu(q) {
    if (!eu?.lsx || q.trim().length < 2) return [];
    let hits;
    try {
      hits = (await eu.lsx.search(q)).slice(0, 8);
    } catch (err) {
      log.warn('L&S-Suche:', err.message);
      return [];
    }
    if (!hits.length) return [];
    const isins = hits.map((h) => h.isin);
    const timeout = (ms, v) => new Promise((r) => setTimeout(() => r(v), ms));
    const [figi, tg] = await Promise.all([
      eu.figi ? Promise.race([eu.figi.tickers(isins).catch(() => ({})), timeout(4000, {})]) : {},
      eu.tradegate
        ? Promise.all(hits.map((h, i) => (i < 6 ? Promise.race([isOnTradegate(h.isin), timeout(3000, false)]) : false)))
        : hits.map(() => false),
    ]);
    return hits.map((h, i) => {
      const f = figi[h.isin];
      const label = f?.ticker || labelFromName(h.name);
      const usTicker = f?.exch === 'US' && h.isin.startsWith('US') ? f.ticker : '';
      const venues = [{ v: 'LS', key: euKey(label, h.isin, 'LS') }];
      if (tg[i]) venues.push({ v: 'TG', key: euKey(label, h.isin, 'TG') });
      return {
        key: venues[0].key, symbol: label, name: h.name, isin: h.isin, wkn: h.wkn, type: h.type,
        country: h.isin.slice(0, 2), us: usTicker, logo: `/logo/i/${h.isin}`, venues,
      };
    });
  }

  // Aktuelle Kurse für die Watchlist-Seite (nur aus dem gemeinsamen Cache, max. 10 Werte)
  async function handlePrices(req, res, url) {
    if (!priceLimit(clientIp(req))) return json(res, 429, { error: 'zu viele Anfragen' });
    // Ein Symbol, das noch nicht im Cache liegt, löst einen Abruf beim Datenanbieter aus. Ohne Grenze könnte
    // jeder von außen das Kontingent verbrauchen, deshalb je IP nur begrenzt viele neue Symbole.
    const ip = clientIp(req);
    const keys = parseSymbols(url.searchParams.get('k'), cfg.maxSymbols)
      .filter((k) => DEMO_RE.test(k) || quotes.ageOf?.(k) != null || newKeyLimit(ip, k));
    if (!keys.length) return json(res, 200, { q: {} });
    const [raw, ser] = await Promise.all([
      getWithDemo(quotes, keys).catch(() => ({})),
      series ? series.get(keys.filter((k) => !DEMO_RE.test(k))).catch(() => ({})) : {},
    ]);
    const q = {};
    for (const k of keys) {
      const r = raw[k];
      if (!r) continue;
      const v = VENUE_OF(k);
      // a = Alter des Kurses in Sekunden (wann zuletzt beim Anbieter geholt)
      const entry = { p: r[0], c: r[2], cur: v === 'LS' || v === 'TG' ? 'EUR' : 'USD', a: quotes.ageOf?.(k) ?? null };
      if (r[10] && r[8] > 0) entry.x = [r[8], r[9], r[10]];
      if (Array.isArray(ser[k]) && ser[k].length >= 2) entry.sp = normalizeSeries(chartPoints(ser[k], r[0], 40), r[6]).sp;
      q[k] = entry;
    }
    return json(res, 200, { q });
  }

  // Firmenlogos (über Parqet), hier zwischengespeichert – der Browser lädt sie von uns
  async function handleLogo(req, res, kind, id) {
    if (!logoLimit(clientIp(req))) return send(res, 429, '', 'text/plain');
    const cacheKey = `${kind}/${id}`;
    let hit = logos.get(cacheKey);
    if (!hit || Date.now() - hit.at > (hit.body ? 7 : 1) * 86400 * 1000) {
      // Nicht beliebig viele neue Logos pro Minute beim Fremdanbieter holen (nicht merken: später erneut versuchen)
      if (!logoFetchLimit('all')) { res.writeHead(404, { 'Cache-Control': 'no-store' }); return res.end(); }
      let body = null;
      try {
        const path = kind === 'i' ? `isin/${id}` : `symbol/${encodeURIComponent(id)}`;
        const r = await fetch(`https://assets.parqet.com/logos/${path}?format=png`, { signal: AbortSignal.timeout(5000) });
        if (r.ok && /image\//.test(r.headers.get('content-type') || '')) body = Buffer.from(await r.arrayBuffer());
      } catch { body = null; }
      if (logos.size > 3000 || logoBytes > 48 * 1024 * 1024) { logos.clear(); logoBytes = 0; }
      hit = { at: Date.now(), body: body && body.length < 200 * 1024 ? body : null };
      logoBytes += hit.body ? hit.body.length : 0;
      logos.set(cacheKey, hit);
    }
    if (!hit.body) {
      res.writeHead(404, { 'Cache-Control': 'public, max-age=86400' });
      return res.end();
    }
    res.writeHead(200, { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=604800' });
    return res.end(hit.body);
  }

  const handler = async function handler(req, res) {
    let url;
    try {
      // Führende Mehrfach-Schrägstriche ("//.env", "//%2e%2e/…" von Scannern) würden sonst als Hostname gelesen
      url = new URL(String(req.url || '/').replace(/^\/+/, '/'), 'http://localhost');
    } catch {
      return send(res, 400, { error: 'ungültige Adresse' });
    }
    const route = `${req.method} ${url.pathname}`;
    baseHeaders(res);
    if (!['GET', 'HEAD', 'POST', 'PUT'].includes(req.method)) {
      return send(res, 405, { error: 'Methode nicht erlaubt' }, undefined, { Allow: 'GET, HEAD, POST, PUT' });
    }
    try {
      // Produktseite des Tickers (eigene Domain, /ticker, Bilder, robots.txt, Sitemap)
      if (tickerSite(req, res, url)) return;
      // Alles außer den beiden Einstiegsseiten gehört nicht in Suchmaschinen (Watchlists, Dashboard, Schnittstellen)
      if (route !== 'GET /' && route !== 'GET /w') res.setHeader('X-Robots-Tag', 'noindex, nofollow');
      if (url.pathname.startsWith('/v1/') && !apiLimit(clientIp(req))) return json(res, 429, { error: 'zu viele Anfragen' });
      switch (route) {
        case 'GET /health':
          // Datenbank höchstens alle 5 s prüfen, egal wie oft von außen gefragt wird
          if (Date.now() - healthAt > 5000) { await pool.query('SELECT 1'); healthAt = Date.now(); }
          return json(res, 200, { ok: true });
        case 'POST /api/stats/ticker-reset':
          // Zähler der Ticker-Seite auf 0 (nur mit Dashboard-Schlüssel). "Will ich haben" bleibt, außer mit wants=1.
          if (!keyOk(url)) return json(res, 404, { error: 'nicht gefunden' });
          await resetTickerPageCounters(pool, { wants: url.searchParams.get('wants') === '1' });
          return json(res, 200, { ok: true });
        case 'GET /api/stats/net':
          // Diagnose (nur mit Dashboard-Schlüssel): welche Adresse sieht der Server für diesen Aufruf?
          if (!keyOk(url)) return json(res, 404, { error: 'nicht gefunden' });
          return json(res, 200, { ip: clientIp(req), realIp: req.headers['x-real-ip'] || null, forwardedFor: req.headers['x-forwarded-for'] || null, remote: req.socket.remoteAddress || null });
        case 'POST /v1/register':
          return await handleRegister(req, res);
        case 'GET /v1/quotes':
          return await handleQuotes(req, res, url);
        case 'GET /v1/qr':
          return await handleQr(req, res);
        case 'GET /':
          if (!paywall) return html(res, 200, freePage(cfg));
          return html(res, 200, activatePage(cfg, { code: (url.searchParams.get('code') || '').slice(0, 6) }));
        case 'POST /activate':
          if (!paywall) return html(res, 200, freePage(cfg));
          return await handleActivate(req, res);
        case 'GET /success':
          return html(res, 200, successPage(cfg));
        case 'POST /stripe/webhook':
          if (!stripe) return json(res, 404, { error: 'Abo nicht aktiviert' });
          return await handleWebhook(req, res);
        case 'GET /w':
          return html(res, 200, watchlistCodePage(cfg, { code: (url.searchParams.get('code') || '').toUpperCase().slice(0, 6), lang: pickLang('', req.headers['accept-language']) }));
        case 'GET /api/search':
          return await handleSearch(req, res, url);
        case 'GET /api/prices':
          return await handlePrices(req, res, url);
        case 'GET /api/stats':
          return await handleStats(req, res, url);
        case 'GET /ticker/photo.jpg':
          if (!TICKER_PHOTO) return send(res, 404, '', 'text/plain');
          res.writeHead(200, { 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=86400' });
          return res.end(TICKER_PHOTO);
        case 'POST /ticker/pop':
          // Ticker-Popup auf der Watchlist-Seite wurde angezeigt (per sendBeacon, einmal pro Besucher)
          if (countLimit(`${clientIp(req)}:pop`)) bumpCounter(pool, 'ticker_pop').catch(() => {});
          return send(res, 204, '', 'text/plain');
        case 'POST /ticker/view': {
          // Aufruf der Produktseite, gemeldet vom Skript der Seite. Header gegen simple Bots, IP nur flüchtig fürs Limit.
          if (req.headers['x-ticker'] === '1') {
            let b = {};
            try { b = JSON.parse((await readBody(req)).toString('utf8') || '{}') || {}; } catch { b = {}; }
            // Seite aus dem gemeldeten Pfad (nur bekannte Seiten); das Limit gilt je Adresse und Seite
            const page = tickerSite.pageId(String(b.p || '/').slice(0, 80)) || 'home';
            if (viewLimit(`${clientIp(req)}:${page}`)) {
              tickerSite.view({ lang: b.l === 'de' ? 'de' : 'en', src: String(b.s || '').slice(0, 4), referer: String(b.r || '').slice(0, 300), ua: req.headers['user-agent'], page });
            }
          }
          return send(res, 204, '', 'text/plain');
        }
        case 'POST /ticker/join': {
          // Warteliste: nur die E-Mail-Adresse (freiwillig, für die Startankündigung). Falle "h" gegen Bots.
          if (req.headers['x-ticker'] !== '1') return send(res, 204, '', 'text/plain');
          let b = {};
          try { b = JSON.parse((await readBody(req)).toString('utf8') || '{}') || {}; } catch { b = {}; }
          if (b.h) return send(res, 204, '', 'text/plain');
          const email = String(b.e || '').trim().toLowerCase();
          if (email.length > 254 || !/^[^\s@<>"']{1,64}@[^\s@<>"']+\.[a-z]{2,}$/.test(email)) return json(res, 400, { error: 'ungültig' });
          if (!joinLimit(clientIp(req))) return json(res, 429, { error: 'zu viele Anfragen' });
          const page = tickerSite.pageId(String(b.p || '/').slice(0, 80)) || 'home';
          await joinWaitlist(pool, { email, lang: b.l === 'de' ? 'de' : 'en', page });
          return send(res, 204, '', 'text/plain');
        }
        case 'GET /api/stats/waitlist.csv': {
          // Warteliste als CSV (nur mit Dashboard-Schlüssel)
          if (!keyOk(url)) return json(res, 404, { error: 'nicht gefunden' });
          const rows = await waitlistRows(pool);
          // Felder in Anführungszeichen; führendes = + - @ entschärfen (sonst rechnet die Tabelle damit)
          const q = (v) => `"${String(v ?? '').replace(/^([=+\-@])/, "'$1").replace(/"/g, '""')}"`;
          const csv = ['email,lang,page,created_at', ...rows.map((r) => [r.email, r.lang, r.page, new Date(r.created_at).toISOString()].map(q).join(','))].join('\n') + '\n';
          return send(res, 200, csv, 'text/csv; charset=utf-8', { 'Cache-Control': 'no-store', 'Content-Disposition': 'attachment; filename="warteliste.csv"' });
        }
        case 'POST /ticker/try':
          // Jemand hat auf der Produktseite eine eigene Aktie aufs Display gelegt (einmal pro Seitenaufruf)
          if (req.headers['x-ticker'] === '1' && countLimit(`${clientIp(req)}:try`)) bumpCounter(pool, 'ticker_try').catch(() => {});
          return send(res, 204, '', 'text/plain');
        case 'POST /ticker/want':
          // Kein Formular, keine Daten: nur zählen. Header gegen simple Bots, IP nur flüchtig fürs Limit.
          if (req.headers['x-ticker'] === '1' && wantLimit(clientIp(req))) bumpCounter(pool, 'ticker_want').catch(() => {});
          return send(res, 204, '', 'text/plain');
        case 'GET /stats':
          if (!keyOk(url)) return json(res, 404, { error: 'nicht gefunden' });
          return html(res, 200, statsPage({ appName: cfg.appName }), { googleFonts: true });
        default: {
          const page = url.pathname.match(/^\/w\/([A-Za-z0-9]{6})$/);
          if (page && req.method === 'GET') {
            const code = page[1].toUpperCase();
            const device = await deviceForCode(req, code);
            const al = req.headers['accept-language'];
            if (!device) return html(res, 404, watchlistCodePage(cfg, { code, error: true, lang: pickLang('', al) }));
            if (cfg.social?.name) bumpCounter(pool, 'social_view_page').catch(() => {});
            return html(res, 200, watchlistPage(cfg, { code, max: cfg.maxSymbols, lang: pickLang(device.lang, al) }));
          }
          // Social-Links der Watchlist-Seite: Klick zählen, dann weiterleiten (Ziele nur aus der Konfiguration)
          // Social-Karte wurde angezeigt (einmal pro Seitenaufruf, per sendBeacon)
          if (url.pathname === '/go/seen' && req.method === 'POST') {
            if (cfg.social?.name && countLimit(`${clientIp(req)}:card`)) bumpCounter(pool, 'social_view_card').catch(() => {});
            return send(res, 204, '', 'text/plain');
          }
          const go = url.pathname.match(/^\/go\/(tiktok|instagram|youtube)$/);
          if (go && req.method === 'GET') {
            const target = cfg.social?.name ? cfg.social.links?.[go[1]] : '';
            if (!target) return json(res, 404, { error: 'nicht gefunden' });
            // Klicks von der Ticker-Seite getrennt zählen, damit die Klickrate der Watchlist-Karte stimmt
            const fromTicker = url.searchParams.get('src') === 'ticker';
            const src = fromTicker ? 'ticker_click_' : 'social_click_';
            // Auf der öffentlichen Produktseite folgen auch Crawler den Links: dort zählt nur ein echter Klick (c=1 setzt das Seitenskript)
            const real = !fromTicker || url.searchParams.get('c') === '1';
            if (real && countLimit(`${clientIp(req)}:${src}${go[1]}`)) bumpCounter(pool, `${src}${go[1]}`).catch(() => {});
            res.writeHead(302, { Location: target, 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' });
            return res.end();
          }
          const logo = url.pathname.match(/^\/logo\/(s|i)\/([A-Za-z0-9.\-]{1,20})$/);
          if (logo && req.method === 'GET') {
            const id = logo[2].toUpperCase();
            if (logo[1] === 'i' && !ISIN_RE.test(id)) return send(res, 404, '', 'text/plain');
            return await handleLogo(req, res, logo[1], id);
          }
          const api = url.pathname.match(/^\/api\/watchlist\/([A-Za-z0-9]{6})$/);
          if (api && (req.method === 'GET' || req.method === 'PUT')) {
            return await handleWatchlistApi(req, res, api[1].toUpperCase());
          }
          return json(res, 404, { error: 'nicht gefunden' });
        }
      }
    } catch (err) {
      log.error(`${route} fehlgeschlagen:`, err);
      if (!res.headersSent) json(res, err.status || 500, { error: 'interner Fehler' });
    }
  };
  handler.statsKey = statsKey;
  return handler;
}
