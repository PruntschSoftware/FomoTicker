// Produktseite für den E-Paper-Ticker (Testlauf: Wie viele wollen einen?)
// Speichert keine personenbezogenen Daten: Der Klick auf "Will ich haben" erhöht nur einen Zähler.
// Produktname, Markenname und Social-Links kommen ausschließlich aus der Umgebung, nicht aus dem Repo.
import { readFileSync } from 'node:fs';
import { NONCE } from './security.js';
import { createRequire } from 'node:module';

export const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export const TICKER_T = {
  en: {
    generic: 'E-Paper Stock Ticker',
    title: 'E-paper stock ticker for your desk',
    desc: 'A small e-ink display that shows your stocks and ETFs at a glance. No app, no notifications, no glowing screen. 2.9-inch e-paper, battery, USB-C. Planned price €44.99.',
    h1: 'The e-paper stock ticker for your desk.',
    h1a: 'Your stocks.',
    h1b: 'On your desk.',
    sub: 'A small e-paper display that shows your stocks at a glance. No app, no notifications.',
    feats: [
      ['Reads like paper', '2.9-inch e-paper. No glow, easy on the eyes, sharp in daylight.'],
      ['Your own list', 'Up to 10 stocks and ETFs. Search by name, ticker, ISIN or WKN.'],
      ['Always current', 'Prices update every minute, on their own.'],
      ['Runs on battery', 'Rechargeable battery inside, charges over USB-C.'],
    ],
    tryH: 'See your stock on it',
    tryP: 'Type a stock and the display shows its live price.',
    lede: 'Your stocks at a glance, on a screen that reads like paper. No app to open, no notifications pulling you into your broker.',
    tryLabel: 'Try it with your stock',
    tryPh: 'Apple, SAP, MSCI World',
    live: 'Live price',
    noPrice: 'No price for this one right now. Try another stock.',
    noHits: 'Nothing found. Try the company name or the ticker.',
    searchDown: 'Search is not reachable right now. Try again in a moment.',
    price: 'Planned price',
    priceValue: '€44.99',
    priceSub: '≈ $49 · plus shipping',
    want: 'I want one',
    counted: 'Counted. Thank you.',
    wantNote: 'No sign-up needed. The click is counted on its own.',
    thanksText: 'Notify me when it’s in stock',
    joinLabel: 'Email address',
    joinPh: 'you@example.com',
    joinBtn: 'Notify me',
    joinBad: 'That does not look like an email address.',
    joinDown: 'That did not work. Try again in a moment.',
    joinOk: 'Thanks! We’ll email you as soon as it’s in stock.',
    orFollow: 'Or follow along:',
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
      ['Portfolio mode', 'Shows your total net worth instead of a single stock'],
      ['Planned price', '€44.99 (about $49), plus shipping'],
    ],
    stepsH: 'Set up in three steps',
    steps: [
      'Connect the ticker to your Wi-Fi.',
      'Open your list in the browser and add your stocks. Search by name, ticker, ISIN or WKN.',
      'Put it on your desk. It keeps itself up to date.',
    ],
    nav: { home: 'Ticker', how: 'How it works', display: 'Ticker displays', desk: 'Desk guide', gift: 'Gift idea' },
    navLabel: 'Pages',
    showH: 'What the display shows',
    showP: 'Three things, large enough to read at a glance.',
    show: [
      ['Symbol', 'The ticker symbol of the stock or ETF, white on black on the left.'],
      ['Price', 'The current price in large digits.'],
      ['Change on the day', 'How far the price has moved today, in percent.'],
    ],
    showNote: 'When the price moves, only the numbers are redrawn. The rest of the screen stays still.',
    showAlt2: 'The same ticker a little later: NVDA at 150.66, plus 0.90 percent',
    pmH: 'Portfolio mode',
    pmP: 'Add or import your whole portfolio, and the display shows your total net worth instead of a single stock. It updates every minute, like every other price.',
    pmSym: 'TOTAL', pmVal: '48,210', pmChg: '+0.84 %',
    pmCap: 'Example display in portfolio mode',
    whoH: 'Made for',
    who: [
      ['The office desk', 'Next to the monitor, the price is there when you look up. The phone stays in your pocket.'],
      ['The home office', 'A quiet screen among the others: no sound, no light, no notifications.'],
      ['A gift', 'For someone who follows the market and already has every app.'],
    ],
    cmpH: 'Phone app or ticker?',
    cmpP: 'Both show the price. The difference is what comes with it.',
    cmpCols: ['Broker or finance app', 'E-paper ticker'],
    cmp: [
      ['Checking a price', 'Unlock the phone, open the app', 'Look up'],
      ['Notifications', 'Push messages, news, alerts', 'None'],
      ['Screen', 'Backlit', 'E-paper, no backlight'],
      ['Trading', 'One tap away', 'Not possible. It only displays'],
      ['Depth', 'Charts, news, order book', 'Price and change on the day'],
    ],
    cmpNote: 'The app remains the right tool for research and orders. The ticker is for the quick look in between.',
    moreH: 'Read more',
    faqH: 'Questions',
    faq: [
      ['Can I buy it yet?', 'Not yet. If enough people click “I want one”, the first small batch gets built. The planned price is €44.99 (about $49), plus shipping.'],
      ['When will it ship?', 'There is no date yet. The first batch is only built once enough people want one. Until then there is nothing to order and nothing to pay.'],
      ['What exactly does the display show?', 'The ticker symbol, the current price and the change on the day in percent. No charts, no news.'],
      ['What is portfolio mode?', 'You add or import your whole portfolio, and the display shows your total net worth instead of a single stock. It updates every minute.'],
      ['Which stocks does it show?', 'US and European stocks and ETFs. You search by name, ticker, ISIN or WKN and build your own list of up to 10.'],
      ['Does it show European stocks in euros?', 'Yes. For many stocks and ETFs you can pick a German trading venue instead of the US listing. Those prices are in euros.'],
      ['Do I need an app?', 'No. You set it up once in your browser. After that the ticker runs on its own.'],
      ['Does it need Wi-Fi?', 'Yes. The ticker fetches its prices over your Wi-Fi.'],
      ['Does the screen light up?', 'No. E-paper has no backlight. It reads like paper in daylight and stays dark at night, so nothing glows on your desk.'],
      ['How often do prices update?', 'Every minute.'],
      ['Can I trade with it?', 'No. The ticker only displays prices. It has no connection to a broker and cannot place orders.'],
      ['Can I change my list later?', 'Yes. You open your list in the browser and add or remove stocks whenever you like.'],
      ['Do I have to sign up for “I want one”?', 'No. The click is counted on its own. Afterwards you can leave your email to hear about the launch.'],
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
    h1a: 'Deine Aktien.',
    h1b: 'Auf deinem Schreibtisch.',
    sub: 'Ein kleines E-Paper-Display, das dir deine Aktien auf einen Blick zeigt. Ohne App, ohne Push.',
    feats: [
      ['Liest sich wie Papier', '2,9 Zoll E-Paper. Kein Leuchten, angenehm für die Augen, scharf bei Tageslicht.'],
      ['Deine eigene Liste', 'Bis zu 10 Aktien und ETFs. Suche nach Name, Kürzel, ISIN oder WKN.'],
      ['Immer aktuell', 'Die Kurse aktualisieren sich jede Minute von selbst.'],
      ['Läuft mit Akku', 'Eingebauter Akku, Laden über USB-C.'],
    ],
    tryH: 'Sieh deine Aktie darauf',
    tryP: 'Tipp eine Aktie ein und das Display zeigt den Live-Kurs.',
    lede: 'Deine Aktien auf einen Blick, auf einem Display, das sich liest wie Papier. Keine App zum Öffnen, kein Push, der dich in die Broker-App zieht.',
    tryLabel: 'Probier es mit deiner Aktie',
    tryPh: 'Apple, SAP, MSCI World',
    live: 'Live-Kurs',
    noPrice: 'Für diesen Wert gibt es gerade keinen Kurs. Probier einen anderen.',
    noHits: 'Nichts gefunden. Probier den Firmennamen oder das Kürzel.',
    searchDown: 'Die Suche ist gerade nicht erreichbar. Versuch es gleich noch einmal.',
    price: 'Geplanter Preis',
    priceValue: '44,99 €',
    priceSub: 'zzgl. Versand',
    want: 'Will ich haben',
    counted: 'Gezählt. Danke.',
    wantNote: 'Keine Anmeldung nötig. Der Klick wird für sich gezählt.',
    thanksText: 'Benachrichtige mich, wenn er verfügbar ist',
    joinLabel: 'E-Mail-Adresse',
    joinPh: 'du@beispiel.at',
    joinBtn: 'Benachrichtigen',
    joinBad: 'Das sieht nicht nach einer E-Mail-Adresse aus.',
    joinDown: 'Das hat nicht geklappt. Versuch es gleich noch einmal.',
    joinOk: 'Danke! Wir schreiben dir, sobald er verfügbar ist.',
    orFollow: 'Oder verfolge es hier:',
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
      ['Portfolio-Modus', 'Zeigt dein Gesamtvermögen statt eines einzelnen Kurses'],
      ['Geplanter Preis', '44,99 €, zzgl. Versand'],
    ],
    stepsH: 'In drei Schritten eingerichtet',
    steps: [
      'Verbinde den Ticker mit deinem WLAN.',
      'Öffne deine Liste im Browser und füge deine Aktien hinzu. Suche nach Name, Kürzel, ISIN oder WKN.',
      'Stell ihn auf den Schreibtisch. Er hält sich selbst aktuell.',
    ],
    nav: { home: 'Ticker', how: 'So funktioniert er', display: 'Ticker-Displays', desk: 'Ratgeber', gift: 'Geschenkidee' },
    navLabel: 'Seiten',
    showH: 'Was das Display zeigt',
    showP: 'Drei Dinge, groß genug für einen Blick.',
    show: [
      ['Kürzel', 'Das Börsenkürzel der Aktie oder des ETFs, links weiß auf schwarz.'],
      ['Kurs', 'Der aktuelle Kurs in großen Ziffern.'],
      ['Tagesänderung', 'Wie weit sich der Kurs heute bewegt hat, in Prozent.'],
    ],
    showNote: 'Ändert sich der Kurs, werden nur die Zahlen neu gezeichnet. Der Rest des Displays bleibt ruhig.',
    showAlt2: 'Derselbe Ticker etwas später: NVDA bei 150,66 und plus 0,90 Prozent',
    pmH: 'Portfolio-Modus',
    pmP: 'Trag dein ganzes Depot ein oder importier es, und das Display zeigt dein Gesamtvermögen statt eines einzelnen Kurses. Es aktualisiert sich jede Minute, wie jeder andere Kurs.',
    pmSym: 'DEPOT', pmVal: '48.210', pmChg: '+0,84 %',
    pmCap: 'Beispielanzeige im Portfolio-Modus',
    whoH: 'Gemacht für',
    who: [
      ['Den Schreibtisch im Büro', 'Neben dem Monitor ist der Kurs da, wenn du aufschaust. Das Handy bleibt in der Tasche.'],
      ['Das Homeoffice', 'Ein ruhiger Bildschirm zwischen den anderen: kein Ton, kein Licht, kein Push.'],
      ['Ein Geschenk', 'Für jemanden, der die Börse verfolgt und jede App schon hat.'],
    ],
    cmpH: 'Handy-App oder Ticker?',
    cmpP: 'Beide zeigen den Kurs. Der Unterschied ist, was mitkommt.',
    cmpCols: ['Broker- oder Finanz-App', 'E-Paper-Ticker'],
    cmp: [
      ['Kurs nachsehen', 'Handy entsperren, App öffnen', 'Aufschauen'],
      ['Benachrichtigungen', 'Push, Nachrichten, Kursalarme', 'Keine'],
      ['Bildschirm', 'Beleuchtet', 'E-Paper, ohne Beleuchtung'],
      ['Handeln', 'Einen Fingertipp entfernt', 'Nicht möglich. Er zeigt nur an'],
      ['Tiefe', 'Charts, Nachrichten, Orderbuch', 'Kurs und Tagesänderung'],
    ],
    cmpNote: 'Für Recherche und Orders bleibt die App das richtige Werkzeug. Der Ticker ist für den kurzen Blick zwischendurch.',
    moreH: 'Mehr dazu',
    faqH: 'Fragen',
    faq: [
      ['Kann ich ihn schon kaufen?', 'Noch nicht. Wenn genug Leute auf „Will ich haben“ klicken, wird die erste kleine Charge gebaut. Der geplante Preis ist 44,99 €, zzgl. Versand.'],
      ['Wann wird er geliefert?', 'Einen Termin gibt es noch nicht. Die erste Charge wird erst gebaut, wenn genug Leute einen wollen. Bis dahin gibt es nichts zu bestellen und nichts zu bezahlen.'],
      ['Was genau zeigt das Display?', 'Das Börsenkürzel, den aktuellen Kurs und die Tagesänderung in Prozent. Keine Charts, keine Nachrichten.'],
      ['Was ist der Portfolio-Modus?', 'Du trägst dein ganzes Depot ein oder importierst es, und das Display zeigt dein Gesamtvermögen statt eines einzelnen Kurses. Es aktualisiert sich jede Minute.'],
      ['Welche Aktien zeigt er?', 'Aktien und ETFs aus den USA und Europa. Du suchst nach Name, Kürzel, ISIN oder WKN und stellst dir deine eigene Liste mit bis zu 10 Werten zusammen.'],
      ['Zeigt er europäische Aktien in Euro?', 'Ja. Bei vielen Aktien und ETFs kannst du statt der US-Börse einen deutschen Handelsplatz wählen. Diese Kurse sind in Euro.'],
      ['Brauche ich eine App?', 'Nein. Du richtest ihn einmal im Browser ein. Danach läuft der Ticker von allein.'],
      ['Braucht er WLAN?', 'Ja. Der Ticker holt seine Kurse über dein WLAN.'],
      ['Leuchtet das Display?', 'Nein. E-Paper hat keine Hintergrundbeleuchtung. Bei Tageslicht liest es sich wie Papier, nachts bleibt es dunkel. Auf deinem Schreibtisch leuchtet nichts.'],
      ['Wie oft werden die Kurse aktualisiert?', 'Jede Minute.'],
      ['Kann ich damit handeln?', 'Nein. Der Ticker zeigt nur Kurse an. Er ist mit keinem Broker verbunden und kann keine Orders aufgeben.'],
      ['Kann ich meine Liste später ändern?', 'Ja. Du öffnest deine Liste im Browser und fügst Werte hinzu oder entfernst sie, wann du willst.'],
      ['Muss ich mich für „Will ich haben“ anmelden?', 'Nein. Der Klick wird für sich gezählt. Danach kannst du deine E-Mail-Adresse hinterlassen, um vom Start zu erfahren.'],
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

export const SOCIAL_LABEL = { tiktok: 'TikTok', instagram: 'Instagram', youtube: 'YouTube' };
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
export const icon = (n) => (ICON[n] ? `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${ICON[n]}"/></svg>` : '');

// Werte, die das Display im Wechsel zeigt, bis jemand eine eigene Aktie eingibt
const SAMPLE = ['NVDA', 'AAPL', 'TSLA'];

// Look der Marke wie im Produktvideo: dunkel, weiße Schrift, grüner Akzent, das echte Gerät groß im Bild
export const CSS = `
@font-face{font-family:"Inter";font-weight:100 900;font-display:swap;src:url(/ticker/a/inter.woff2) format("woff2")}
@font-face{font-family:"Barlow Condensed";font-weight:500;font-display:swap;src:url(/ticker/a/bc-500.woff2) format("woff2")}
:root{--bg:#0b0e13;--panel:#111722;--panel2:#161d2a;--line:#232c3b;--text:#f2f5f9;--soft:#c5cedb;--muted:#8d99ad;--accent:#2ee59d;--ink:#06210f;
  --font:"Inter",ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
*,*:before,*:after{box-sizing:border-box}
html{-webkit-text-size-adjust:100%;scroll-behavior:smooth;background:var(--bg)}
body{margin:0;color:var(--text);font:400 17px/1.55 var(--font);-webkit-font-smoothing:antialiased;
  background:radial-gradient(90% 42rem at 50% -8rem,rgba(46,229,157,.17),transparent 70%),radial-gradient(rgba(255,255,255,.05) 1px,transparent 1.3px) 0 0/22px 22px,var(--bg)}
img,video{display:block;max-width:100%}
a{color:inherit}
:focus-visible{outline:2px solid var(--accent);outline-offset:3px;border-radius:4px}
.wrap{width:100%;max-width:1120px;margin:0 auto;padding-left:20px;padding-right:20px}
h1,h2,h3,p{margin:0}
h1{font-size:clamp(2.75rem,12.4vw,5rem);line-height:1.01;letter-spacing:-.045em;font-weight:800}
h1 .k{display:block;margin-bottom:16px;font-size:.8rem;line-height:1.2;letter-spacing:.16em;text-transform:uppercase;font-weight:600;color:var(--accent)}
h2{font-size:clamp(1.85rem,6.6vw,2.7rem);line-height:1.08;letter-spacing:-.035em;font-weight:750}

.top{display:flex;justify-content:space-between;align-items:center;gap:16px;padding-top:18px;padding-bottom:18px}
.mark{display:inline-flex;align-items:center;gap:10px;text-decoration:none;font-weight:650;letter-spacing:-.01em}
.mark i{width:9px;height:9px;border-radius:50%;background:var(--accent);box-shadow:0 0 0 4px rgba(46,229,157,.18)}
.lang{font-size:.9rem;color:var(--muted);text-decoration:none;padding:7px 12px;border-radius:999px;box-shadow:inset 0 0 0 1px var(--line)}
.lang:hover{color:var(--text)}

.hero{display:grid;gap:24px;padding-top:18px;padding-bottom:56px}
.sub{margin-top:16px;color:var(--soft);font-size:1.13rem;line-height:1.45;max-width:33ch}
.media{position:relative;border-radius:22px;overflow:hidden;aspect-ratio:4/3;background:#0d1016;
  box-shadow:0 0 0 1px rgba(255,255,255,.08),0 34px 70px -24px rgba(0,0,0,.9),0 0 90px -30px rgba(46,229,157,.35)}
.media video{width:100%;height:100%;object-fit:cover}
.media:after{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(180deg,rgba(11,14,19,.28),transparent 24%,transparent 74%,rgba(11,14,19,.5))}
@media(min-width:960px){
  .hero{grid-template-columns:minmax(0,1fr) minmax(0,1.12fr);grid-template-areas:"text media" "buy media";column-gap:56px;row-gap:30px;align-items:center;padding-top:44px;padding-bottom:100px}
  .heroText{grid-area:text;align-self:end}.media{grid-area:media}.hero .buy{grid-area:buy;align-self:start}
}
.price{display:flex;align-items:baseline;gap:10px;color:var(--muted);font-size:.95rem}
.price{flex-wrap:wrap;row-gap:4px}
.price>span:first-child{white-space:nowrap}
.price .ps{flex-basis:100%;font-size:.85rem}
.price b{font-size:1.95rem;line-height:1;color:var(--text);font-weight:750;letter-spacing:-.03em;font-variant-numeric:tabular-nums}
.want{display:block;width:100%;margin-top:14px;padding:17px 26px;border:0;border-radius:14px;background:var(--accent);color:var(--ink);
  font:750 1.1rem/1.2 var(--font);letter-spacing:-.01em;cursor:pointer;box-shadow:0 12px 32px -8px rgba(46,229,157,.5);transition:transform .12s,box-shadow .12s}
.want:hover{transform:translateY(-1px);box-shadow:0 16px 36px -8px rgba(46,229,157,.6)}
.want:active{transform:translateY(0)}
.want:disabled{background:transparent;color:var(--accent);box-shadow:inset 0 0 0 1.5px var(--accent);cursor:default;transform:none}
@media(min-width:960px){.want{width:auto;min-width:250px}}
.note{margin-top:11px;font-size:.88rem;color:var(--muted)}
.done{display:none;margin-top:18px;padding:16px;border-radius:16px;background:var(--panel);box-shadow:inset 0 0 0 1px var(--line)}
.counted .done{display:block}
.done p{font-size:.95rem;color:var(--soft)}
.done>p:first-child{color:var(--text);font-weight:650}
.links{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
.join{margin-top:12px}
.jrow{display:flex;gap:8px}
.buy{min-width:0}
.join input{flex:1 1 0;width:0;min-width:0;padding:12px 13px;border:0;border-radius:11px;background:#0c1118;color:var(--text);font:400 1rem/1.2 var(--font);box-shadow:inset 0 0 0 1.5px var(--line)}
.join input:focus{outline:0;box-shadow:inset 0 0 0 1.5px var(--accent),0 0 0 4px rgba(46,229,157,.14)}
.join input::placeholder{color:#64708a}
.join button{flex:none;padding:12px 16px;border:0;border-radius:11px;background:var(--accent);color:var(--ink);font:700 .95rem/1.2 var(--font);cursor:pointer}
.join button:disabled{opacity:.6;cursor:default}
.join .hp{position:absolute;left:-9999px;width:1px;height:1px;opacity:0}
.jmsg{min-height:1.2em;margin-top:6px;font-size:.88rem;color:var(--soft)}
.joined .join .jrow{display:none}
.joined .jmsg{color:var(--accent)}
.orf{margin-top:14px;font-size:.88rem;color:var(--muted)}
.links a{flex:1 1 30%;display:flex;align-items:center;justify-content:center;gap:7px;padding:11px 8px;border-radius:11px;color:#fff;text-decoration:none;font-weight:650;font-size:.9rem}
.links svg{width:17px;height:17px;fill:currentColor}
.links a.tiktok{background:#000;box-shadow:inset 0 0 0 1px #2a2a2a,-2px 0 0 -1px #25f4ee,2px 0 0 -1px #fe2c55}
.links a.instagram{background:linear-gradient(45deg,#f9a825,#e1306c 45%,#833ab4)}
.links a.youtube{background:#ff0033}

.nav{display:flex;gap:6px;overflow-x:auto;padding-top:0;padding-bottom:10px;scrollbar-width:none;-webkit-overflow-scrolling:touch}
.nav::-webkit-scrollbar{display:none}
.nav a{flex:none;padding:8px 13px;border-radius:999px;font-size:.92rem;color:var(--soft);text-decoration:none;white-space:nowrap;box-shadow:inset 0 0 0 1px var(--line)}
.nav a:hover{color:var(--text)}
.nav a[aria-current]{color:var(--ink);background:var(--accent);box-shadow:none;font-weight:650}
.feats,.try,.specs,.steps,.faq,.show,.who,.cmp,.more{padding-top:8px;padding-bottom:64px}
@media(min-width:960px){.feats,.try,.specs,.steps,.faq,.show,.who,.cmp,.more{padding-bottom:104px}}
.lead{margin-top:10px;color:var(--soft);max-width:56ch}
.pm{padding-top:8px;padding-bottom:64px}
@media(min-width:960px){.pm{padding-bottom:104px}}
.pmCard{display:grid;gap:24px;padding:26px 20px;border-radius:24px;background:radial-gradient(120% 90% at 100% 0%,rgba(46,229,157,.16),transparent 60%),var(--panel);box-shadow:inset 0 0 0 1px rgba(46,229,157,.28)}
@media(min-width:960px){.pmCard{grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:56px;align-items:center;padding:56px}}
.pmCard .k{display:inline-block;margin-bottom:10px;font-size:.8rem;letter-spacing:.14em;text-transform:uppercase;font-weight:650;color:var(--accent)}
.pmCard>div>p{margin-top:10px;color:var(--soft)}
.pmCard figure{margin:0}
.showGrid{display:grid;gap:22px;margin-top:26px}
@media(min-width:960px){.showGrid{grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);gap:56px;align-items:center;margin-top:40px}}
.pair{display:grid;gap:10px;margin:0}
.pair img{width:100%;height:auto;border-radius:16px;box-shadow:0 0 0 1px rgba(255,255,255,.08),0 24px 50px -28px #000}
.pair figcaption{margin-top:4px;font-size:.92rem;color:var(--muted)}
.keys{list-style:none;counter-reset:k;margin:0;padding:4px 18px;border-radius:18px;background:var(--panel);box-shadow:inset 0 0 0 1px var(--line)}
.keys li{counter-increment:k;display:grid;grid-template-columns:34px 1fr;gap:14px;padding:16px 0;border-bottom:1px solid var(--line)}
.keys li:last-child{border-bottom:0}
.keys li:before{content:counter(k);display:grid;place-items:center;width:34px;height:34px;border-radius:10px;background:rgba(46,229,157,.12);color:var(--accent);font-weight:750}
.keys h3,.trio h3,.moreGrid h3{font-size:1.05rem;letter-spacing:-.015em;font-weight:650}
.keys p,.trio p,.moreGrid p{margin-top:3px;color:var(--muted);font-size:.95rem;line-height:1.45}
.trio,.moreGrid{list-style:none;margin:26px 0 0;padding:0;display:grid;gap:12px}
@media(min-width:760px){.trio,.moreGrid{grid-template-columns:repeat(3,1fr);gap:16px}}
@media(min-width:960px){.trio,.moreGrid{margin-top:40px}}
.trio li{padding:20px;border-radius:18px;background:linear-gradient(180deg,var(--panel2),var(--panel));box-shadow:inset 0 0 0 1px var(--line)}
.moreGrid a{display:block;height:100%;padding:20px;border-radius:18px;background:var(--panel);box-shadow:inset 0 0 0 1px var(--line);text-decoration:none;transition:box-shadow .12s}
.moreGrid a:hover{box-shadow:inset 0 0 0 1px var(--accent)}
.moreGrid h3:after{content:" →";color:var(--accent)}
.cmpT{margin-top:26px;max-width:820px;border-radius:18px;background:var(--panel);box-shadow:inset 0 0 0 1px var(--line);padding:2px 18px}
@media(min-width:960px){.cmpT{margin-top:40px}}
.cmpT>div{display:grid;grid-template-columns:1fr 1fr;gap:4px 16px;padding:14px 0;border-bottom:1px solid var(--line)}
.cmpT>div:last-child{border-bottom:0}
.cmpT .r{grid-column:1/-1;font-size:.8rem;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);font-weight:600}
.cmpT .hd span{font-size:.9rem;font-weight:650;color:var(--soft)}
.cmpT .hd span:last-child,.cmpT .b{color:var(--accent)}
.cmpT span{font-size:.97rem;line-height:1.4}
.cmpT .a{color:var(--soft)}
@media(min-width:760px){.cmpT>div{grid-template-columns:.8fr 1fr 1fr;align-items:baseline}.cmpT .r{grid-column:auto}.cmpT .hd:before{content:""}}
.cmpNote{margin-top:16px;color:var(--muted);font-size:.95rem;max-width:62ch}
.art{max-width:760px;padding-top:18px;padding-bottom:40px}
.art h1{font-size:clamp(2.2rem,9vw,3.5rem);line-height:1.05}
.art .sub{max-width:60ch}
.art h2{margin-top:48px;font-size:clamp(1.5rem,5.4vw,2rem)}
.art p{margin-top:14px;color:var(--soft)}
.art ul,.art ol.n{margin:16px 0 0;padding:0 0 0 1.25em;display:block;color:var(--soft)}
.art ol.n{list-style:decimal;counter-reset:none}
.art ol.n li{counter-increment:none;display:list-item;padding:0;background:none;box-shadow:none;border-radius:0;color:inherit}
.art ol.n li:before{content:none}
.art li{margin-top:8px}
.art li::marker{color:var(--accent);font-weight:650}
.art figure{margin:24px 0 0}
.art figure img{width:100%;height:auto;border-radius:18px;box-shadow:0 0 0 1px rgba(255,255,255,.08),0 30px 60px -28px #000}
.art figcaption{margin-top:10px;font-size:.92rem;color:var(--muted)}
.crumb{font-size:.88rem;color:var(--muted);margin-bottom:18px}
.crumb a{text-underline-offset:3px}
.fnav{display:flex;flex-wrap:wrap;gap:6px 18px;width:100%;margin-bottom:6px}
.cards{list-style:none;margin:0;padding:0;display:grid;gap:12px}
@media(min-width:640px){.cards{grid-template-columns:1fr 1fr}}
@media(min-width:960px){.cards{grid-template-columns:repeat(4,1fr);gap:16px}}
.cards li{display:flex;gap:14px;padding:18px;border-radius:18px;background:linear-gradient(180deg,var(--panel2),var(--panel));box-shadow:inset 0 0 0 1px var(--line)}
@media(min-width:960px){.cards li{flex-direction:column;padding:22px}}
.cards svg{flex:none;width:40px;height:40px;padding:9px;border-radius:12px;background:rgba(46,229,157,.12);stroke:var(--accent);fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.cards h3{font-size:1.05rem;letter-spacing:-.015em;font-weight:650}
.cards p{margin-top:3px;color:var(--muted);font-size:.95rem;line-height:1.45}

.tryCard{display:grid;gap:26px;padding:26px 20px;border-radius:24px;background:linear-gradient(160deg,#17202e,var(--panel) 62%);box-shadow:inset 0 0 0 1px var(--line),0 30px 60px -30px rgba(0,0,0,.8)}
@media(min-width:960px){.tryCard{grid-template-columns:minmax(0,1fr) minmax(0,1.05fr);gap:56px;align-items:center;padding:56px}}
.tryCard>div>p{margin-top:10px;color:var(--soft)}
.tryForm{position:relative;margin-top:20px}
.tryForm input{width:100%;padding:15px 16px;border:0;border-radius:13px;background:#0c1118;color:var(--text);font:400 1.05rem/1.2 var(--font);box-shadow:inset 0 0 0 1.5px var(--line)}
.tryForm input:focus{outline:0;box-shadow:inset 0 0 0 1.5px var(--accent),0 0 0 4px rgba(46,229,157,.14)}
.tryForm input::placeholder{color:#64708a}
.hits{list-style:none;margin:8px 0 0;padding:6px;border-radius:13px;background:#0c1118;box-shadow:inset 0 0 0 1px var(--line)}
.hits:empty{display:none}
.hits button{display:flex;justify-content:space-between;gap:14px;width:100%;padding:11px 12px;border:0;border-radius:9px;background:none;color:inherit;font:inherit;text-align:left;cursor:pointer}
.hits button:hover,.hits button:focus-visible{background:rgba(46,229,157,.12);outline:0}
.hits b{font-weight:650;color:var(--accent);white-space:nowrap}
.hits span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.msg{min-height:1.4em;margin-top:10px;font-size:.9rem;color:var(--soft)}
.tag{min-height:1.4em;margin-top:14px;text-align:center;font-size:.85rem;color:var(--muted)}

/* Das Gerät: Gehäuse und Display im echten Seitenverhältnis (Fenster 296 x 128) */
.dev{position:relative;width:100%;max-width:560px;margin:0 auto;aspect-ratio:2.28/1;border-radius:2.4% / 5.4%;padding:8.6% 14.2% 9% 14.2%;background:linear-gradient(170deg,#26272b,#18191c 55%,#131416);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.1),0 0 0 1px rgba(255,255,255,.05),0 40px 50px -26px #000}
.dev:after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;opacity:.5;background-image:repeating-linear-gradient(0deg,rgba(255,255,255,.035) 0 1px,transparent 1px 3px)}
.epd{position:relative;z-index:1;height:100%;display:flex;background:#e4e5df;box-shadow:0 0 0 2px #0b0b0c,inset 0 2px 5px rgba(0,0,0,.2);overflow:hidden;container-type:inline-size}
.sym{flex:0 0 32.4%;display:grid;place-items:center;background:#161716;color:#eceee8;font:600 9.2cqw/1 var(--font);letter-spacing:.01em}
.val{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#161716;padding-top:3%}
.p{font:500 21.5cqw/.9 "Barlow Condensed","Arial Narrow",sans-serif;letter-spacing:.035em;font-variant-numeric:tabular-nums}
.c{font:500 7.2cqw/1 var(--font);margin-top:5%;font-variant-numeric:tabular-nums}
.epd.part .val,.epd.sympart .sym,.epd.sympart .val{animation:ink .42s steps(2) 1}
.epd.full{animation:ink .7s steps(3) 1}
@keyframes ink{0%{filter:invert(1)}100%{filter:none}}

.specGrid{display:grid;gap:22px;margin-top:26px}
@media(min-width:960px){.specGrid{grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);gap:56px;align-items:center;margin-top:40px}}
.specGrid img{width:100%;height:auto;border-radius:20px;box-shadow:0 0 0 1px rgba(255,255,255,.08),0 30px 60px -28px #000}
dl{margin:0;border-radius:18px;background:var(--panel);box-shadow:inset 0 0 0 1px var(--line);padding:4px 18px}
dl div{display:grid;grid-template-columns:minmax(6.4rem,.8fr) 2fr;gap:14px;padding:14px 0;border-bottom:1px solid var(--line)}
dl div:last-child{border-bottom:0}
dt{color:var(--muted);font-size:.95rem}
dd{margin:0;font-size:.98rem}

ol{list-style:none;counter-reset:s;margin:26px 0 0;padding:0;display:grid;gap:12px}
@media(min-width:960px){ol{grid-template-columns:repeat(3,1fr);gap:16px;margin-top:40px}}
ol li{counter-increment:s;display:flex;gap:14px;padding:18px;border-radius:18px;background:var(--panel);box-shadow:inset 0 0 0 1px var(--line);color:var(--soft)}
@media(min-width:960px){ol li{flex-direction:column;padding:22px}}
ol li:before{content:counter(s);flex:none;display:grid;place-items:center;width:34px;height:34px;border-radius:50%;background:var(--accent);color:var(--ink);font-weight:800}

.faqList{margin-top:26px;max-width:820px;border-radius:18px;background:var(--panel);box-shadow:inset 0 0 0 1px var(--line);padding:2px 18px}
details{border-bottom:1px solid var(--line)}
details:last-child{border-bottom:0}
summary{display:flex;justify-content:space-between;align-items:center;gap:18px;padding:17px 0;cursor:pointer;list-style:none;font-weight:600;letter-spacing:-.01em}
summary::-webkit-details-marker{display:none}
summary:after{content:"+";flex:none;color:var(--accent);font:400 1.5rem/1 var(--font);transition:transform .15s}
details[open] summary:after{transform:rotate(45deg)}
details p{padding:0 0 18px;color:var(--soft);max-width:62ch}

.close{padding-bottom:64px}
.closeCard{padding:34px 20px;border-radius:26px;text-align:left;background:radial-gradient(120% 90% at 0% 0%,rgba(46,229,157,.2),transparent 60%),var(--panel);box-shadow:inset 0 0 0 1px rgba(46,229,157,.28)}
.closeCard .buy{margin-top:22px;max-width:420px}
@media(min-width:960px){.closeCard{padding:64px}}
footer{border-top:1px solid var(--line);padding:22px 0 104px;font-size:.88rem;color:var(--muted)}
@media(min-width:960px){footer{padding-bottom:34px}}
footer .wrap{display:flex;flex-wrap:wrap;gap:8px 22px;justify-content:space-between}
footer a{text-underline-offset:3px}
.bar{position:fixed;left:0;right:0;bottom:0;z-index:5;display:flex;align-items:center;justify-content:space-between;gap:14px;
  padding:10px 20px calc(10px + env(safe-area-inset-bottom));background:rgba(11,14,19,.88);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);border-top:1px solid var(--line)}
.bar[hidden]{display:none}
.bar .price{flex-direction:column;align-items:flex-start;gap:3px;font-size:.75rem;line-height:1.1}
.bar .price b{font-size:1.5rem;white-space:nowrap}
.bar .want{width:auto;margin:0;padding:13px 22px;font-size:1rem;white-space:nowrap;box-shadow:none}
@media(min-width:960px){.bar{display:none}}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}.epd,.epd *{animation:none!important}.want,summary:after{transition:none}}
`;

const FEAT_ICON = [
  '<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4"/><path d="M10 12h5M10 16h5"/>',
  '<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>',
  '<path d="M20 12a8 8 0 1 1-2.4-5.7"/><path d="M20 4v5h-5"/>',
  '<rect x="2.5" y="8" width="16" height="9" rx="2"/><path d="M21.5 11v3M6 11v3M9.5 11v3"/>',
];

export const FONT_PRELOAD = ['inter'].map((f) => `<link rel="preload" href="/ticker/a/${f}.woff2" as="font" type="font/woff2" crossorigin>`).join('\n');

/** Skript, das jede Seite braucht: Zählung der Aufrufe, „Will ich haben“, Leiste am Handy */
export const BASE_JS = `const $ = (id) => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Eigene Geräte zählen nicht mit: einmal mit ?own=1 aufrufen (merkt sich der Browser), ?own=0 hebt es wieder auf
let mine = false;
try {
  const o = new URLSearchParams(location.search).get('own');
  if (o === '1') localStorage.setItem('ticker-own', '1');
  if (o === '0') localStorage.removeItem('ticker-own');
  mine = localStorage.getItem('ticker-own') === '1';
} catch { /* egal */ }
if (mine) { const n = document.createElement('span'); n.textContent = document.documentElement.lang === 'de' ? 'Dieses Gerät wird nicht mitgezählt.' : 'This device is not counted.'; document.querySelector('footer .wrap')?.appendChild(n); }
// Automatisch gesteuerte Browser (Crawler, Prüfdienste) zählen ebenfalls nicht
const counts = !mine && !navigator.webdriver;

// Aufruf melden: erst, wenn jemand die Seite mindestens 4 s offen hat und sie bedient (Mausrad, tippen, Taste, Mausbewegung).
// Scanner laden nur das HTML; Crawler, die die Seite samt Skript in einem echten Browser laden, bedienen sie nicht.
if (counts) {
  let acted = false, waited = false, sent = false, px = null, py = null;
  const report = () => {
    if (sent || !acted || !waited || document.hidden) return;
    sent = true;
    try {
      fetch('/ticker/view', { method: 'POST', keepalive: true, headers: { 'X-Ticker': '1', 'Content-Type': 'application/json' },
        body: JSON.stringify({ l: document.documentElement.lang, p: location.pathname, s: new URLSearchParams(location.search).get('src') || '', r: document.referrer || '' }) }).catch(() => {});
    } catch { /* egal */ }
  };
  const act = (e) => {
    if (acted || !e.isTrusted) return;
    if (e.type === 'pointermove') {
      // Beim Laden meldet der Browser die ruhende Mausposition von selbst: erst eine echte Bewegung zählt
      if (px === null) { px = e.clientX; py = e.clientY; return; }
      if (Math.abs(e.clientX - px) + Math.abs(e.clientY - py) < 12) return;
    }
    acted = true;
    report();
  };
  // Bewusst ohne "scroll": das lösen auch Skripte aus (Crawler scrollen für Bildschirmfotos)
  for (const ev of ['pointerdown', 'pointermove', 'touchstart', 'keydown', 'wheel']) addEventListener(ev, act, { passive: true });
  setTimeout(() => { waited = true; report(); }, 4000);
  document.addEventListener('visibilitychange', report);
}
// Klicks auf die Social-Links zählen nur bei einem echten Klick (Crawler folgen dem Link ohne dieses Kennzeichen)
document.addEventListener('click', (e) => {
  const a = e.target.closest && e.target.closest('a[href^="/go/"]');
  if (a && counts && !a.dataset.c) { a.dataset.c = '1'; a.href += '&c=1'; }
}, true);

// "Will ich haben": nur zählen, im Browser merken
const COUNTED = document.body.dataset.counted || '', KEY = 'ticker-want-v1', m = $('m'), wants = [...document.querySelectorAll('[data-want]')];
function counted() { m.classList.add('counted'); for (const b of wants) { b.disabled = true; b.textContent = COUNTED; } $('bar').hidden = true; }
let marked = false;
try { marked = localStorage.getItem(KEY) === '1'; } catch { /* egal */ }
if (marked) counted();
for (const b of wants) b.addEventListener('click', async () => {
  counted();
  if (counts) { try { await fetch('/ticker/want', { method: 'POST', headers: { 'X-Ticker': '1' } }); } catch { /* egal */ } }
  try { localStorage.setItem(KEY, '1'); } catch { /* egal */ }
});

// E-Mail für die Startankündigung (freiwillig, nach "Will ich haben")
const JKEY = 'ticker-join-v1', D = document.body.dataset;
function joined() { m.classList.add('joined'); for (const x of document.querySelectorAll('.join .jmsg')) x.textContent = D.jok || ''; }
try { if (localStorage.getItem(JKEY) === '1') joined(); } catch { /* egal */ }
for (const f of document.querySelectorAll('form.join')) f.addEventListener('submit', async (e) => {
  e.preventDefault();
  const inp = f.querySelector('input[name=email]'), btn = f.querySelector('button'), msg = f.querySelector('.jmsg');
  const email = inp.value.trim();
  if (!/^[^\\s@<>"']{1,64}@[^\\s@<>"']+\\.[A-Za-z]{2,}$/.test(email) || email.length > 254) { msg.textContent = D.jbad || ''; inp.focus(); return; }
  btn.disabled = true; msg.textContent = '';
  try {
    const r = await fetch('/ticker/join', { method: 'POST', headers: { 'X-Ticker': '1', 'Content-Type': 'application/json' },
      body: JSON.stringify({ e: email, l: document.documentElement.lang, p: location.pathname, h: f.querySelector('.hp').value }) });
    if (r.status === 400) { msg.textContent = D.jbad || ''; btn.disabled = false; return; }
    if (!r.ok) throw new Error(String(r.status));
    try { localStorage.setItem(JKEY, '1'); } catch { /* egal */ }
    joined();
  } catch { msg.textContent = D.jdown || ''; btn.disabled = false; }
});

// Handy: Leiste mit dem Knopf unten, solange keiner der Knöpfe im Bild ist
const bar = $('bar'), seen = new Set();
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((es) => {
    for (const e of es) { if (e.isIntersecting) seen.add(e.target); else seen.delete(e.target); }
    bar.hidden = seen.size > 0 || m.classList.contains('counted');
  });
  for (const b of wants) if (!bar.contains(b)) io.observe(b);
}
`;

export const PAGE_IDS = ['home', 'how', 'display', 'desk', 'gift'];

/** Navigation über alle Seiten; urls.pages = { home, how, desk, gift } in der Sprache der Seite */
export function siteNav(L, urls, current) {
  const pages = urls.pages || {};
  const items = PAGE_IDS.filter((id) => pages[id]);
  if (items.length < 2) return '';
  return `<nav class="wrap nav" aria-label="${esc(L.navLabel)}">${items.map((id) => `<a href="${esc(pages[id])}"${id === current ? ' aria-current="page"' : ''}>${esc(L.nav[id])}</a>`).join('')}</nav>`;
}

export function siteHeader(L, name, urls, current, lang) {
  const other = lang === 'de' ? 'en' : 'de';
  return `<header class="wrap top">
  <a class="mark" href="${esc(urls.pages?.home || urls.self || '#')}"><i></i>${esc(name)}</a>
  ${urls[other] ? `<a class="lang" href="${esc(urls[other])}" hreflang="${other}" lang="${other}">${esc(L.other)}</a>` : ''}
</header>
${siteNav(L, urls, current)}`;
}

export function siteFooter(cfg, L, name, brand, urls) {
  const legal = [
    cfg.legal?.imprintUrl && `<a href="${esc(cfg.legal.imprintUrl)}">${esc(L.imprint)}</a>`,
    cfg.legal?.privacyUrl && `<a href="${esc(cfg.legal.privacyUrl)}">${esc(L.privacy)}</a>`,
  ].filter(Boolean).join(' ');
  const pages = urls.pages || {};
  const items = PAGE_IDS.filter((id) => pages[id]);
  const fnav = items.length > 1 ? `<nav class="fnav" aria-label="${esc(L.navLabel)}">${items.map((id) => `<a href="${esc(pages[id])}">${esc(L.nav[id])}</a>`).join('')}</nav>` : '';
  return `<footer><div class="wrap">
  ${fnav}
  <span>${esc(name)}${brand ? ` ${esc(L.by)} ${esc(brand)}` : ''}</span>
  <span>${esc(L.legal)}${legal ? ' ' + legal : ''}</span>
</div></footer>`;
}

/** Kaufblock (Preis, Knopf, Dank mit Social-Links) und die feste Leiste am Handy */
export function buyParts(cfg, L) {
  const soc = cfg.social || {};
  const nets = soc.name ? Object.keys(SOCIAL_LABEL).filter((n) => soc.links?.[n]) : [];
  const links = nets.length
    ? `<div class="links">${nets.map((n) => `<a class="${n}" href="/go/${n}?src=ticker" target="_blank" rel="noopener nofollow" aria-label="${esc(L.follow + ' ' + SOCIAL_LABEL[n])}">${icon(n)}<span>${SOCIAL_LABEL[n]}</span></a>`).join('')}</div>`
    : '';
  const join = `<form class="join" novalidate>
        <div class="jrow"><input type="email" name="email" inputmode="email" autocomplete="email" maxlength="254" required placeholder="${esc(L.joinPh)}" aria-label="${esc(L.joinLabel)}"><button type="submit">${esc(L.joinBtn)}</button></div>
        <input class="hp" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
        <p class="jmsg" aria-live="polite"></p>
      </form>`;
  const done = `<div class="done"><p>${esc(L.thanksText)}</p>${join}${links ? `<p class="orf">${esc(L.orFollow)}</p>${links}` : ''}</div>`;
  const buy = `<div class="buy">
      <p class="price"><span>${esc(L.price)}</span> <b>${esc(L.priceValue)}</b>${L.priceSub ? ` <span class="ps">${esc(L.priceSub)}</span>` : ''}</p>
      <button class="want" type="button" data-want>${esc(L.want)}</button>
      <p class="note">${esc(L.wantNote)}</p>
      ${done}
    </div>`;
  const bar = `<div class="bar" id="bar" hidden>
  <p class="price"><span>${esc(L.price)}</span> <b>${esc(L.priceValue)}</b></p>
  <button class="want" type="button" data-want>${esc(L.want)}</button>
</div>`;
  return { buy, bar };
}

/** Kopfzeilen, die jede Seite braucht (Titel, Beschreibung, canonical, hreflang, Vorschau) */
export function headMeta(cfg, { lang, title, desc, ogDesc, ogImage, ogType = 'website', urls }) {
  return `<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#0b0e13">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
${urls.self ? `<link rel="canonical" href="${esc(urls.self)}">` : ''}
${urls.en && urls.de ? `<link rel="alternate" hreflang="en" href="${esc(urls.en)}">\n<link rel="alternate" hreflang="de" href="${esc(urls.de)}">\n<link rel="alternate" hreflang="x-default" href="${esc(urls.en)}">` : ''}
<meta property="og:type" content="${esc(ogType)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(ogDesc || desc)}">
<meta property="og:image" content="${esc(ogImage)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="${lang === 'de' ? 'de_DE' : 'en_US'}">
${urls.self ? `<meta property="og:url" content="${esc(urls.self)}">` : ''}
<meta name="twitter:card" content="summary_large_image">
${cfg.ticker?.googleVerification ? `<meta name="google-site-verification" content="${esc(cfg.ticker.googleVerification)}">` : ''}
<link rel="icon" href="/ticker/a/icon.svg" type="image/svg+xml">
${FONT_PRELOAD}
<style>${CSS}</style>`;
}

/** Texte, die das gemeinsame Seitenskript braucht (als data-Attribute, kein Inline-Skript nötig) */
export const bodyData = (L) => `data-counted="${esc(L.counted)}" data-jbad="${esc(L.joinBad)}" data-jdown="${esc(L.joinDown)}" data-jok="${esc(L.joinOk)}"`;

export const ldJson = (o) => JSON.stringify(o).replace(/</g, '\\u003c');

/**
 * urls: { self, en, de } absolute Adressen dieser Seite (für canonical und hreflang),
 *       base: absolute Basis für Bilder, pages: Adressen aller Seiten in dieser Sprache
 */
export function tickerPage(cfg, { lang = 'en', urls = {} } = {}) {
  const L = TICKER_T[lang] || TICKER_T.en;
  const soc = cfg.social || {};
  const brand = soc.name || '';
  const name = cfg.ticker?.name || L.generic;
  const base = (urls.base || '').replace(/\/+$/, '');
  const abs = (p) => `${base}${p}`;
  const title = cfg.ticker?.name ? `${name}: ${L.title}` : L.title;
  const { buy, bar } = buyParts(cfg, L);
  const pages = urls.pages || {};
  const more = (urls.more || []).filter((c) => c.href);
  const ld = [
    {
      '@context': 'https://schema.org', '@type': 'Product', name, description: L.desc, category: L.generic,
      image: [abs('/ticker/a/desk-1600.jpg'), abs('/ticker/a/device-1400.jpg')],
      ...(brand ? { brand: { '@type': 'Brand', name: brand } } : {}),
      ...(urls.self ? { url: urls.self } : {}),
      // Google verlangt für den Produkt-Eintrag ein Angebot, eine Bewertung oder Rezensionen. Bewertungen gibt es
      // keine, also der geplante Preis – ehrlich als "derzeit nicht erhältlich", solange der Ticker nicht verkauft wird.
      offers: {
        '@type': 'Offer',
        price: L.priceValue.replace(/[^\d.,]/g, '').replace(',', '.'),
        priceCurrency: 'EUR',
        availability: 'https://schema.org/OutOfStock',
        ...(urls.self ? { url: urls.self } : {}),
      },
    },
    {
      '@context': 'https://schema.org', '@type': 'FAQPage',
      mainEntity: L.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
    },
  ];
  const json = ldJson;
  const data = json({ T: { live: L.live, noPrice: L.noPrice, noHits: L.noHits, searchDown: L.searchDown, counted: L.counted }, SAMPLE });

  return `<!doctype html>
<html lang="${esc(lang)}">
<head>
${headMeta(cfg, { lang, title, desc: L.desc, ogDesc: L.lede, ogImage: abs('/ticker/a/og.jpg'), urls })}
<script type="application/ld+json">${json(ld)}</script>
</head>
<body ${bodyData(L)}>
${siteHeader(L, name, urls, 'home', lang)}
<main id="m">
<section class="wrap hero">
  <div class="heroText">
    <h1><span class="k">${esc(L.generic)}</span>${esc(L.h1a)}<br>${esc(L.h1b)}</h1>
    <p class="sub">${esc(L.sub)}</p>
  </div>
  <div class="media">
    <video id="loop" muted loop playsinline preload="metadata" poster="/ticker/a/hero.jpg" width="960" height="720" aria-label="${esc(L.videoLabel)}">
      <source src="/ticker/a/hero.mp4" type="video/mp4">
    </video>
  </div>
  ${buy}
</section>

<section class="wrap feats">
  <ul class="cards">${L.feats.map(([t, d], n) => `<li><svg viewBox="0 0 24 24" aria-hidden="true">${FEAT_ICON[n] || ''}</svg><div><h3>${esc(t)}</h3><p>${esc(d)}</p></div></li>`).join('')}</ul>
</section>

<section class="wrap show">
  <h2>${esc(L.showH)}</h2>
  <p class="lead">${esc(L.showP)}</p>
  <div class="showGrid">
    <figure class="pair">
      <img src="/ticker/a/device-700.jpg" width="700" height="305" loading="lazy" alt="${esc(L.photoAlt)}">
      <img src="/ticker/a/device-after-700.jpg" width="700" height="305" loading="lazy" alt="${esc(L.showAlt2)}">
      <figcaption>${esc(L.showNote)}</figcaption>
    </figure>
    <ul class="keys">${L.show.map(([t, d]) => `<li><div><h3>${esc(t)}</h3><p>${esc(d)}</p></div></li>`).join('')}</ul>
  </div>
</section>

<section class="wrap pm">
  <div class="pmCard">
    <div>
      <span class="k">${esc(L.generic)}</span>
      <h2>${esc(L.pmH)}</h2>
      <p>${esc(L.pmP)}</p>
    </div>
    <figure>
      <div class="dev" role="img" aria-label="${esc(L.pmCap)}"><div class="epd">
        <div class="sym" style="font-size:7.2cqw">${esc(L.pmSym)}</div>
        <div class="val"><div class="p">${esc(L.pmVal)}</div><div class="c">${esc(L.pmChg)}</div></div>
      </div></div>
      <figcaption class="tag">${esc(L.pmCap)}</figcaption>
    </figure>
  </div>
</section>

<section class="wrap try">
  <div class="tryCard">
    <div>
      <h2>${esc(L.tryH)}</h2>
      <p>${esc(L.tryP)}</p>
      <form class="tryForm" id="try" role="search" autocomplete="off">
        <label class="sr" for="q">${esc(L.tryLabel)}</label>
        <input id="q" type="search" inputmode="search" enterkeyhint="search" maxlength="40" placeholder="${esc(L.tryPh)}" aria-controls="hits">
        <ul class="hits" id="hits"></ul>
        <p class="msg" id="msg" aria-live="polite"></p>
      </form>
    </div>
    <div class="stage">
      <div class="dev" role="img" aria-label="${esc(L.photoAlt)}"><div class="epd full" id="epd">
        <div class="sym" id="sym">NVDA</div>
        <div class="val"><div class="p" id="p">151.20</div><div class="c" id="c">+1.26 %</div></div>
      </div></div>
      <p class="tag" id="tag" aria-live="polite"></p>
    </div>
  </div>
</section>

<section class="wrap who">
  <h2>${esc(L.whoH)}</h2>
  <ul class="trio">${L.who.map(([t, d]) => `<li><h3>${esc(t)}</h3><p>${esc(d)}</p></li>`).join('')}</ul>
</section>

<section class="wrap cmp">
  <h2>${esc(L.cmpH)}</h2>
  <p class="lead">${esc(L.cmpP)}</p>
  <div class="cmpT">
    <div class="hd" aria-hidden="true"><span>${esc(L.cmpCols[0])}</span><span>${esc(L.cmpCols[1])}</span></div>
    ${L.cmp.map(([r, a, b]) => `<div><span class="r">${esc(r)}</span><span class="a"><span class="sr">${esc(L.cmpCols[0])}: </span>${esc(a)}</span><span class="b"><span class="sr">${esc(L.cmpCols[1])}: </span>${esc(b)}</span></div>`).join('\n    ')}
  </div>
  <p class="cmpNote">${esc(L.cmpNote)}</p>
</section>

<section class="wrap specs">
  <h2>${esc(L.specsH)}</h2>
  <div class="specGrid">
    <picture>
      <source type="image/webp" srcset="/ticker/a/device-700.webp 700w, /ticker/a/device-1400.webp 1400w" sizes="(min-width:960px) 540px, 92vw">
      <img src="/ticker/a/device-1400.jpg" srcset="/ticker/a/device-700.jpg 700w, /ticker/a/device-1400.jpg 1400w" sizes="(min-width:960px) 540px, 92vw" width="1400" height="611" loading="lazy" alt="${esc(L.photoAlt)}">
    </picture>
    <dl>${L.specs.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
  </div>
</section>

<section class="wrap steps">
  <h2>${esc(L.stepsH)}</h2>
  <ol>${L.steps.map((t) => `<li><span>${esc(t)}</span></li>`).join('')}</ol>
</section>

<section class="wrap faq">
  <h2>${esc(L.faqH)}</h2>
  <div class="faqList">${L.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>
</section>

${more.length ? `<section class="wrap more">
  <h2>${esc(L.moreH)}</h2>
  <ul class="moreGrid">${more.map((c) => `<li><a href="${esc(c.href)}"><h3>${esc(c.title)}</h3><p>${esc(c.desc)}</p></a></li>`).join('')}</ul>
</section>

` : ''}<section class="wrap close">
  <div class="closeCard">
    <h2>${esc(L.closeH)}</h2>
    ${buy}
  </div>
</section>
</main>
${bar}
${siteFooter(cfg, L, name, brand, urls)}
<script nonce="${NONCE}">
const { T, SAMPLE } = ${data};
${BASE_JS}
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
    if (!own && counts) fetch('/ticker/try', { method: 'POST', headers: { 'X-Ticker': '1' } }).catch(() => {});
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

// Video läuft nur, solange es zu sehen ist
const v = $('loop');
if (calm) v.controls = true;
else if ('IntersectionObserver' in window) new IntersectionObserver((es) => { for (const e of es) { if (e.isIntersecting) v.play().catch(() => { v.controls = true; }); else v.pause(); } }, { threshold: 0.35 }).observe(v);
</script>
</body>
</html>`;
}
