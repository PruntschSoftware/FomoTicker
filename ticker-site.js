// Produktseite des E-Paper-Tickers: eigene Domain (TICKER_URL), Bilder, Schriften, robots.txt und Sitemap.
// Ohne TICKER_URL läuft die Seite wie bisher unter /ticker auf der Adresse des Backends.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tickerLang, tickerPage } from './ticker-page.js';
import { sealHtml } from './security.js';
import { GUIDES, GUIDE_SLUG, guidePage, guideCards } from './ticker-guides.js';

const requireFile = createRequire(import.meta.url);
const TYPES = { jpg: 'image/jpeg', webp: 'image/webp', mp4: 'video/mp4', svg: 'image/svg+xml', woff2: 'font/woff2' };
const LOCAL = ['desk-1600.jpg', 'desk-1600.webp', 'desk-800.jpg', 'desk-800.webp', 'device-1400.jpg', 'device-1400.webp',
  'device-700.jpg', 'device-700.webp', 'device-after-700.jpg', 'og.jpg', 'og-desk.jpg', 'poster.jpg', 'loop.mp4', 'hero.mp4', 'hero.jpg', 'icon.svg'];
// Schriften (Inter, Barlow Condensed; OFL-1.1) kommen aus den npm-Paketen, nicht aus dem Repo
const FONTS = {
  'inter.woff2': '@fontsource-variable/inter/files/inter-latin-wght-normal.woff2',
  'bc-500.woff2': '@fontsource/barlow-condensed/files/barlow-condensed-latin-500-normal.woff2',
};
function loadAssets() {
  const map = new Map();
  for (const f of LOCAL) {
    try { map.set(f, readFileSync(new URL(`./ticker-assets/${f}`, import.meta.url))); } catch { /* fehlt: 404 */ }
  }
  for (const [name, spec] of Object.entries(FONTS)) {
    try { map.set(name, readFileSync(requireFile.resolve(spec))); } catch {
      try { map.set(name, readFileSync(new URL(`./node_modules/${spec}`, import.meta.url))); } catch { /* Systemschrift als Ersatz */ }
    }
  }
  return map;
}

const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|curl|wget|python|headless|lighthouse|monitor/i;
const xml = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

export function createTickerSite(cfg, { bump = () => {} } = {}) {
  const assets = loadAssets();
  const site = (cfg.ticker?.url || '').replace(/\/+$/, '');
  const siteHost = site ? new URL(site).host.toLowerCase() : '';
  const hosts = new Set([siteHost, siteHost && `www.${siteHost}`, ...(cfg.ticker?.hosts || [])].filter(Boolean));
  const pub = cfg.publicUrl;
  const GUIDE_IDS = Object.keys(GUIDES);
  // Pfad einer Seite: Hauptseite "home" oder eine Unterseite, je Sprache
  const pathOf = (lang, id = 'home') => {
    const slug = id === 'home' ? '' : GUIDE_SLUG[id][lang];
    if (site) return lang === 'de' ? `/de${slug ? `/${slug}` : ''}` : `/${slug}`;
    return `/ticker/${lang}${slug ? `/${slug}` : ''}`;
  };
  const root = site || pub;
  const urlsFor = (lang, id = 'home') => {
    const pages = Object.fromEntries(['home', ...GUIDE_IDS].map((p) => [p, root + pathOf(lang, p)]));
    return { base: root, en: root + pathOf('en', id), de: root + pathOf('de', id), self: root + pathOf(lang, id), pages, more: guideCards(lang, pages, 'home') };
  };
  // Pfad -> [Sprache, Seite] für alle Unterseiten
  const guideAt = new Map();
  for (const id of GUIDE_IDS) for (const lang of ['en', 'de']) guideAt.set(pathOf(lang, id), [lang, id]);
  /** Kennung der Seite zu einem Pfad (für die Zählung je Seite); '' wenn es keine Seite des Tickers ist */
  function pageId(pathname) {
    const path = String(pathname || '').replace(/\/+$/, '') || '/';
    if (guideAt.has(path)) return guideAt.get(path)[1];
    return path === pathOf('en') || path === pathOf('de') || (!site && path === '/ticker') ? 'home' : '';
  }

  const text = (res, status, body, type, extra = {}) => { res.writeHead(status, { 'Content-Type': type, ...extra }); res.end(body); };
  const redirect = (res, status, to) => { res.writeHead(status, { Location: to, 'Cache-Control': status === 301 ? 'public, max-age=3600' : 'no-store' }); res.end(); };
  const withSrc = (to, url) => { const s = url.searchParams.get('src'); return s === 'w' || s === 'wb' ? `${to}?src=${s}` : to; };

  // Herkunft nur grob aus dem Referer: Suchmaschine, Social, eigene Seite; sonst direkt/unbekannt
  // "Eigene Seite" sind nur die Adressen, unter denen die Produktseite selbst läuft (nicht die Watchlist im Backend)
  const ownHosts = site ? hosts : new Set([(() => { try { return new URL(pub).hostname.toLowerCase(); } catch { return ''; } })()]);
  function sourceOf(referer) {
    let h = '';
    try { h = new URL(String(referer || '')).hostname.toLowerCase(); } catch { return ''; }
    if (ownHosts.has(h)) return 'self';
    if (/(^|\.)(google|bing|duckduckgo|ecosia|yahoo|startpage|qwant|yandex)\.[a-z.]+$/.test(h) || h === 'search.brave.com') return 'search';
    if (/(^|\.)(tiktok|instagram|youtube|facebook)\.com$/.test(h) || h === 'youtu.be' || h === 't.co') return 'social';
    return '';
  }

  /**
   * Zählt einen Aufruf der Produktseite. Gemeldet wird er vom Skript der Seite (POST /ticker/view),
   * nicht beim Abruf des HTML: Scanner und Bots laden nur das HTML und zählten sonst als Besucher.
   * Nicht gezählt: bekannte Bots und Wechsel innerhalb der Seite (z. B. Sprache umschalten).
   */
  function view({ lang, src, referer, ua, page = 'home' }) {
    const from = src === 'w' || src === 'wb' ? 'watchlist' : sourceOf(referer);
    if (BOT.test(String(ua || ''))) return false;
    // Je Seite zählt jeder Aufruf, auch der Wechsel von einer Seite zur nächsten
    bump(`ticker_view_p_${page === 'home' || GUIDES[page] ? page : 'home'}`);
    if (from === 'self') return false;
    bump('ticker_view');
    if (src === 'w') bump('ticker_view_w');
    if (src === 'wb') bump('ticker_view_wb');
    if (from === 'search') bump('ticker_from_search');
    if (from === 'social') bump('ticker_from_social');
    if (lang === 'de') bump('ticker_lang_de');
    return true;
  }

  function page(req, res, url, lang, id = 'home') {
    const html = id === 'home' ? tickerPage(cfg, { lang, urls: urlsFor(lang) }) : guidePage(cfg, { id, lang, urls: urlsFor(lang, id) });
    const sealed = sealHtml(html);
    text(res, 200, sealed.body, 'text/html; charset=utf-8', { 'Content-Language': lang, 'Cache-Control': 'no-store', ...sealed.headers });
    return true;
  }

  function asset(req, res, name) {
    const buf = assets.get(name);
    if (!buf) { text(res, 404, '', 'text/plain'); return true; }
    const head = { 'Content-Type': TYPES[name.split('.').pop()] || 'application/octet-stream', 'Cache-Control': 'public, max-age=604800', 'Accept-Ranges': 'bytes' };
    if (name.endsWith('.woff2')) head['Access-Control-Allow-Origin'] = '*';
    // Bereichsanfragen: iOS spielt Videos nur ab, wenn der Server sie beantwortet
    const m = /^bytes=(\d*)-(\d*)$/.exec(String(req.headers.range || ''));
    if (m && (m[1] || m[2])) {
      let start = m[1] ? Number(m[1]) : Math.max(0, buf.length - Number(m[2]));
      let end = m[1] && m[2] ? Number(m[2]) : buf.length - 1;
      end = Math.min(end, buf.length - 1);
      if (start > end || start >= buf.length) { text(res, 416, '', 'text/plain', { 'Content-Range': `bytes */${buf.length}` }); return true; }
      res.writeHead(206, { ...head, 'Content-Range': `bytes ${start}-${end}/${buf.length}`, 'Content-Length': end - start + 1 });
      res.end(buf.subarray(start, end + 1));
      return true;
    }
    res.writeHead(200, { ...head, 'Content-Length': buf.length });
    res.end(buf);
    return true;
  }

  const PRIVATE = ['/api/', '/v1/', '/w/', '/go/', '/stats', '/activate', '/success'];
  function robots(res, base, withMap) {
    const lines = ['User-agent: *', ...PRIVATE.map((p) => `Disallow: ${p}`), 'Allow: /ticker/a/'];
    if (withMap) lines.push('', `Sitemap: ${base}/sitemap.xml`);
    text(res, 200, lines.join('\n') + '\n', 'text/plain; charset=utf-8', { 'Cache-Control': 'public, max-age=3600' });
    return true;
  }
  function sitemap(res) {
    const rows = [];
    for (const id of ['home', ...GUIDE_IDS]) {
      const u = urlsFor('en', id);
      const alt = `<xhtml:link rel="alternate" hreflang="en" href="${xml(u.en)}"/><xhtml:link rel="alternate" hreflang="de" href="${xml(u.de)}"/><xhtml:link rel="alternate" hreflang="x-default" href="${xml(u.en)}"/>`;
      for (const loc of [u.en, u.de]) rows.push(`<url><loc>${xml(loc)}</loc>${alt}</url>`);
    }
    const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n`
      + rows.join('\n') + '\n</urlset>\n';
    text(res, 200, body, 'application/xml; charset=utf-8', { 'Cache-Control': 'public, max-age=3600' });
    return true;
  }

  /** Beantwortet die Anfrage, wenn sie zur Produktseite gehört; sonst false (weiter im Backend) */
  function handle(req, res, url) {
    if (req.method !== 'GET' && req.method !== 'HEAD') return false;
    const host = String(req.headers.host || '').toLowerCase().split(':')[0];
    const path = url.pathname.replace(/\/+$/, '') || '/';
    const a = /^\/ticker\/a\/([a-z0-9.\-]+)$/.exec(url.pathname);
    if (a) return asset(req, res, a[1]);

    if (hosts.has(host)) {
      if (host !== siteHost) {
        // Nebenadressen (ohne www, weitere Domains): nur die Seiten selbst führen auf die Hauptadresse.
        // Alles andere (Watchlist /w/…, API) geht normal ans Backend, sonst landet z. B. der QR-Code der Uhr auf der Produktseite.
        if (path === '/' || path === '/en' || path === '/ticker' || path === '/ticker/en') { redirect(res, 301, withSrc(`${site}/`, url)); return true; }
        if (path === '/de' || path === '/ticker/de') { redirect(res, 301, withSrc(`${site}/de`, url)); return true; }
        if (path === '/robots.txt' || path === '/sitemap.xml' || guideAt.has(path)) { redirect(res, 301, `${site}${path}`); return true; }
        return false;
      }
      if (guideAt.has(path)) return page(req, res, url, ...guideAt.get(path));
      if (path === '/') return page(req, res, url, 'en');
      if (path === '/de') return page(req, res, url, 'de');
      if (path === '/robots.txt') return robots(res, site, true);
      if (path === '/sitemap.xml') return sitemap(res);
      if (path === '/ticker' || path === '/ticker/en' || path === '/en') { redirect(res, 301, withSrc(`${site}/`, url)); return true; }
      if (path === '/ticker/de') { redirect(res, 301, withSrc(`${site}/de`, url)); return true; }
      return false;
    }

    if (path === '/ticker' || path === '/ticker/en' || path === '/ticker/de') {
      const lang = path === '/ticker' ? tickerLang(req.headers['accept-language']) : path.slice(-2);
      if (site) { redirect(res, path === '/ticker' ? 302 : 301, withSrc(lang === 'de' ? `${site}/de` : `${site}/`, url)); return true; }
      return page(req, res, url, lang);
    }
    if (!site && guideAt.has(path)) return page(req, res, url, ...guideAt.get(path));
    if (path === '/robots.txt') return robots(res, pub, !site);
    if (path === '/sitemap.xml' && !site) return sitemap(res);
    return false;
  }
  handle.view = view;
  handle.pageId = pageId;
  return handle;
}
