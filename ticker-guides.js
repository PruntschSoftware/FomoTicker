// Unterseiten der Produktseite: „So funktioniert er“, Ratgeber für den Schreibtisch, Geschenkidee.
// Texte je Sprache; {name} wird durch den Produktnamen aus der Umgebung ersetzt (steht nicht im Repo).
import { NONCE } from './security.js';
import { TICKER_T, BASE_JS, esc, siteHeader, siteFooter, buyParts, headMeta, ldJson, bodyData } from './ticker-page.js';

export const GUIDE_DATE = '2026-12-01';

/** Adressteil je Seite und Sprache */
export const GUIDE_SLUG = {
  how: { en: 'how-it-works', de: 'so-funktioniert-er' },
  desk: { en: 'desk-stock-ticker', de: 'aktienticker-schreibtisch' },
  gift: { en: 'gift-for-stock-market-fans', de: 'geschenk-fuer-boersenfans' },
  display: { en: 'stock-ticker-display', de: 'aktienticker-display' },
};

// Bausteine: ['h2', Text] · ['p', Text] · ['ul', [..]] · ['ol', [..]] · ['pair', Bildunterschrift] · ['img', Datei, Alt-Schlüssel]
export const GUIDES = {
  how: {
    image: 'og.jpg',
    en: {
      title: 'How the e-paper stock ticker works',
      desc: 'What the display shows, how setup works in the browser and why e-paper suits a price display on the desk. No app, no account.',
      h1: 'How it works',
      card: 'What is on the screen, how setup works and why it uses e-paper.',
      lede: 'A small display that shows the price of your stocks and nothing else. This page explains what is on the screen, how you set it up and why it uses e-paper.',
      body: [
        ['h2', 'What is on the screen'],
        ['p', 'The display shows three things: the ticker symbol on the left, the current price in large digits and the change on the day in percent. There are no menus, no charts and no headlines.'],
        ['pair', 'When the price moves, only the numbers are redrawn. Everything else on the screen stays as it is.'],
        ['h2', 'Portfolio mode'],
        ['p', 'Add or import your whole portfolio, and the display shows your total net worth instead of a single stock. It updates every minute, like every other price.'],
        ['h2', 'Setup in the browser'],
        ['ol', [
          'Connect the ticker to your Wi-Fi. It fetches its prices over that connection.',
          'Open your list in your phone’s browser. Search by company name, ticker symbol, ISIN or WKN and add up to 10 stocks and ETFs.',
          'Put the ticker on your desk. It fetches new prices every minute, on its own.',
        ]],
        ['p', 'There is no app to install and no account to create. You can change your list in the browser whenever you like.'],
        ['h2', 'Which stocks and ETFs'],
        ['p', 'The search covers US and European stocks and ETFs. For many of them you can choose the trading venue: the US listing or a German trading venue with prices in euros. That helps if you buy US stocks through a German broker and think in euro prices.'],
        ['h2', 'Why e-paper'],
        ['p', 'E-paper works differently from a phone or monitor screen. It has no backlight and reflects the light in the room, like a printed page. That makes it easy to read in daylight and keeps it from glowing at the edge of your view.'],
        ['p', 'An e-paper screen holds its image without drawing power and only needs energy when the picture changes. The ticker has a built-in rechargeable battery and charges over USB-C.'],
        ['h2', 'What it leaves out'],
        ['p', 'The ticker is a display, not a trading tool. It has no connection to a broker, sends no notifications and shows no news. For research and orders the app remains the right place. The ticker covers the quick look in between, without pulling you into the app.'],
        ['h2', 'Availability'],
        ['p', 'The ticker is not on sale yet. The planned price is €44.99 (about $49), plus shipping. If enough people click “I want one”, the first small batch gets built. The click is counted on its own, no sign-up needed. Afterwards you can leave your email to hear about the launch.'],
      ],
    },
    de: {
      title: 'So funktioniert der E-Paper-Aktienticker',
      desc: 'Was das Display zeigt, wie die Einrichtung im Browser abläuft und warum E-Paper zu einer Kursanzeige auf dem Schreibtisch passt. Ohne App, ohne Konto.',
      h1: 'So funktioniert er',
      card: 'Was auf dem Display steht, wie die Einrichtung abläuft und warum es E-Paper ist.',
      lede: 'Ein kleines Display, das den Kurs deiner Aktien zeigt und sonst nichts. Hier steht, was auf dem Display zu sehen ist, wie du es einrichtest und warum es E-Paper ist.',
      body: [
        ['h2', 'Was auf dem Display steht'],
        ['p', 'Das Display zeigt drei Dinge: links das Börsenkürzel, daneben den aktuellen Kurs in großen Ziffern und darunter die Tagesänderung in Prozent. Es gibt keine Menüs, keine Charts und keine Schlagzeilen.'],
        ['pair', 'Ändert sich der Kurs, werden nur die Zahlen neu gezeichnet. Alles andere auf dem Display bleibt, wie es ist.'],
        ['h2', 'Portfolio-Modus'],
        ['p', 'Trag dein ganzes Depot ein oder importier es, und das Display zeigt dein Gesamtvermögen statt eines einzelnen Kurses. Es aktualisiert sich jede Minute, wie jeder andere Kurs.'],
        ['h2', 'Einrichtung im Browser'],
        ['ol', [
          'Verbinde den Ticker mit deinem WLAN. Darüber holt er seine Kurse.',
          'Öffne deine Liste im Browser am Handy. Suche nach Firmenname, Kürzel, ISIN oder WKN und füge bis zu 10 Aktien und ETFs hinzu.',
          'Stell den Ticker auf den Schreibtisch. Er holt jede Minute von selbst neue Kurse.',
        ]],
        ['p', 'Du musst keine App installieren und kein Konto anlegen. Deine Liste kannst du im Browser ändern, wann du willst.'],
        ['h2', 'Welche Aktien und ETFs'],
        ['p', 'Die Suche umfasst Aktien und ETFs aus den USA und Europa. Bei vielen kannst du den Handelsplatz wählen: die US-Börse oder einen deutschen Handelsplatz mit Kursen in Euro. Das hilft, wenn du US-Aktien über einen deutschen Broker kaufst und in Euro-Kursen denkst.'],
        ['h2', 'Warum E-Paper'],
        ['p', 'E-Paper arbeitet anders als ein Handy- oder Monitorbildschirm. Es hat keine Hintergrundbeleuchtung und reflektiert das Licht im Raum wie eine gedruckte Seite. Deshalb ist es bei Tageslicht gut lesbar und leuchtet nicht am Rand deines Blickfelds.'],
        ['p', 'Ein E-Paper-Display hält sein Bild ohne Strom und braucht nur Energie, wenn sich das Bild ändert. Der Ticker hat einen eingebauten Akku und lädt über USB-C.'],
        ['h2', 'Was er weglässt'],
        ['p', 'Der Ticker ist eine Anzeige, kein Handelswerkzeug. Er ist mit keinem Broker verbunden, schickt keine Benachrichtigungen und zeigt keine Nachrichten. Für Recherche und Orders bleibt die App der richtige Ort. Der Ticker ist für den kurzen Blick zwischendurch, ohne dass du in der App landest.'],
        ['h2', 'Verfügbarkeit'],
        ['p', 'Der Ticker ist noch nicht im Verkauf. Der geplante Preis ist 44,99 €, zzgl. Versand. Wenn genug Leute auf „Will ich haben“ klicken, wird die erste kleine Charge gebaut. Der Klick wird für sich gezählt, ohne Anmeldung. Danach kannst du deine E-Mail-Adresse hinterlassen, um vom Start zu erfahren.'],
      ],
    },
  },
  desk: {
    image: 'og-desk.jpg',
    en: {
      title: 'Stock ticker for your desk: what to look for',
      desc: 'LED ticker, smart display or e-paper? What matters when you choose a stock ticker for the desk: display, level of detail, power, setup and coverage.',
      h1: 'A stock ticker for your desk: what to look for',
      card: 'LED, LCD or e-paper? What matters when you choose a ticker for the desk.',
      lede: 'A desk ticker shows prices without you picking up the phone. The devices differ a lot in display, power and setup. These are the points worth checking before you choose one.',
      body: [
        ['img', 'desk', 'photoAltDesk'],
        ['h2', 'Three kinds of display'],
        ['ul', [
          'LED matrix: bright, colourful, often with scrolling text. It is visible from far away, which suits a trading floor or a shop window. On a desk it is a moving light source in your field of view, and it needs a permanent power supply.',
          'LCD or smart display: sharp and colourful, able to show charts. It is one more backlit screen next to the monitor and usually has to stay plugged in.',
          'E-paper: black and white, no backlight, the image stands still. It is easy to read in daylight and needs a lamp in the dark. The picture changes more slowly than on an LCD, which does not matter for a price that updates once a minute.',
        ]],
        ['h2', 'How much information do you need?'],
        ['p', 'Some tickers show charts, news and whole portfolios. That sounds like more value, but it turns the device into a second phone. If the goal is to check prices with less distraction, a display that shows the price and the change on the day is enough. For analysis you need a bigger screen anyway.'],
        ['h2', 'Power and cables'],
        ['p', 'Check whether the device needs a permanent cable or runs on a battery. A battery lets you put it where it looks best, not where the socket is. Check how it charges, too: USB-C saves you another charger.'],
        ['h2', 'Setup and coverage'],
        ['p', 'Before you decide, find out how the ticker gets its list: through an app, an account or the browser. Check whether your stocks are covered at all, especially European stocks and ETFs, and whether you can search by ISIN or WKN.'],
        ['h2', 'Where to put it'],
        ['p', 'A ticker belongs at the edge of your field of view: next to the monitor or on a shelf at eye level. E-paper needs light from the room, so a spot with daylight or a desk lamp works best.'],
        ['h2', 'Where {name} fits'],
        ['p', '{name} is the quiet option: a 2.9-inch e-paper display in a matte black case that shows the symbol, the price and the change on the day for up to 10 stocks and ETFs. Prices update every minute. It has a built-in rechargeable battery, charges over USB-C and is set up in the browser, without an app or an account.'],
        ['p', 'What it does not do: no charts, no colour, no news, no trading. It needs Wi-Fi. And it is not on sale yet: the planned price is €44.99 (about $49) plus shipping, and the first batch gets built if enough people want one.'],
      ],
    },
    de: {
      title: 'Aktienticker für den Schreibtisch: Worauf es ankommt',
      desc: 'LED-Ticker, Smart Display oder E-Paper? Worauf es bei einem Aktienticker für den Schreibtisch ankommt: Display, Umfang, Strom, Einrichtung und Abdeckung.',
      h1: 'Aktienticker für den Schreibtisch: Worauf es ankommt',
      card: 'LED, LCD oder E-Paper? Worauf es bei einem Ticker für den Schreibtisch ankommt.',
      lede: 'Ein Ticker auf dem Schreibtisch zeigt Kurse, ohne dass du zum Handy greifst. Die Geräte unterscheiden sich deutlich bei Display, Strom und Einrichtung. Diese Punkte lohnt es sich vor der Entscheidung zu prüfen.',
      body: [
        ['img', 'desk', 'photoAltDesk'],
        ['h2', 'Drei Arten von Display'],
        ['ul', [
          'LED-Matrix: hell, bunt, oft mit Laufschrift. Sie ist von weitem sichtbar und passt in einen Handelsraum oder ein Schaufenster. Auf dem Schreibtisch ist sie eine bewegte Lichtquelle im Blickfeld, und sie braucht dauerhaft Strom.',
          'LCD oder Smart Display: scharf und farbig, kann Charts zeigen. Es ist ein weiterer beleuchteter Bildschirm neben dem Monitor und hängt meist dauerhaft am Kabel.',
          'E-Paper: schwarz-weiß, ohne Beleuchtung, das Bild steht still. Bei Tageslicht ist es gut lesbar, im Dunkeln braucht es eine Lampe. Das Bild wechselt langsamer als bei einem LCD. Für einen Kurs, der sich einmal pro Minute aktualisiert, spielt das keine Rolle.',
        ]],
        ['h2', 'Wie viel Information brauchst du?'],
        ['p', 'Manche Ticker zeigen Charts, Nachrichten und ganze Depots. Das klingt nach mehr Nutzen, macht das Gerät aber zu einem zweiten Handy. Wenn du Kurse mit weniger Ablenkung sehen willst, reicht eine Anzeige mit Kurs und Tagesänderung. Für Analysen brauchst du ohnehin einen größeren Bildschirm.'],
        ['h2', 'Strom und Kabel'],
        ['p', 'Prüfe, ob das Gerät dauerhaft am Kabel hängt oder mit Akku läuft. Mit Akku steht es dort, wo es gut aussieht, und nicht dort, wo die Steckdose ist. Achte auch auf den Anschluss: Mit USB-C brauchst du kein weiteres Ladegerät.'],
        ['h2', 'Einrichtung und Abdeckung'],
        ['p', 'Kläre vor der Entscheidung, wie der Ticker zu seiner Liste kommt: über eine App, ein Konto oder den Browser. Prüfe, ob deine Werte überhaupt abgedeckt sind, vor allem europäische Aktien und ETFs, und ob du nach ISIN oder WKN suchen kannst.'],
        ['h2', 'Wo er steht'],
        ['p', 'Ein Ticker gehört an den Rand des Blickfelds: neben den Monitor oder auf ein Regal in Augenhöhe. E-Paper braucht Licht aus dem Raum. Ein Platz mit Tageslicht oder einer Schreibtischlampe passt am besten.'],
        ['h2', 'Wo der {name} hinpasst'],
        ['p', 'Der {name} ist die ruhige Variante: ein 2,9-Zoll-E-Paper-Display im mattschwarzen Gehäuse, das Kürzel, Kurs und Tagesänderung für bis zu 10 Aktien und ETFs zeigt. Die Kurse aktualisieren sich jede Minute. Er hat einen eingebauten Akku, lädt über USB-C und wird im Browser eingerichtet, ohne App und ohne Konto.'],
        ['p', 'Was er nicht kann: keine Charts, keine Farbe, keine Nachrichten, kein Handel. Er braucht WLAN. Und er ist noch nicht im Verkauf: Der geplante Preis ist 44,99 € zzgl. Versand, und die erste Charge wird gebaut, wenn genug Leute einen wollen.'],
      ],
    },
  },
  gift: {
    image: 'og-desk.jpg',
    en: {
      title: 'A gift for stock market fans: the e-paper stock ticker',
      desc: 'Looking for a gift for someone who follows the stock market? An e-paper stock ticker for the desk: what it does, who it suits and when it will be available.',
      h1: 'A gift for someone who follows the market',
      card: 'Why a desk ticker works as a gift, who it suits and what to know before giving it.',
      lede: 'People who invest usually have the apps, the books and the opinions already. A good gift for them is something they will use every day.',
      body: [
        ['img', 'desk', 'photoAltDesk'],
        ['h2', 'Why a desk ticker works as a gift'],
        ['ul', [
          'It is used every day: it sits on the desk and shows the stocks its owner cares about.',
          'It is personal: the list is theirs. Up to 10 stocks and ETFs, found by name, ticker, ISIN or WKN.',
          'It is calm: e-paper has no backlight, makes no sound and sends no notifications.',
          'It needs no account: setup happens in the browser, without an app and without registration.',
        ]],
        ['h2', 'Who it suits'],
        ['p', 'Long-term investors who want to see their holdings without opening the broker app. People who work at a desk and like it tidy. Anyone who talks about one stock so often that you already know which symbol belongs on the display.'],
        ['p', 'It suits someone who trades actively less well. They need charts and order books, and the ticker shows the price and the change on the day, nothing more.'],
        ['h2', 'Good to know before you give it'],
        ['ul', [
          'It needs Wi-Fi where it will stand.',
          'The recipient sets up the list in the phone’s browser. You do not need to know their portfolio.',
          'It has a built-in rechargeable battery and charges over USB-C.',
        ]],
        ['h2', 'Availability'],
        ['p', 'To be clear: the ticker cannot be bought yet, so it cannot be ordered as a gift right now. The planned price is €44.99 (about $49), plus shipping. If enough people click “I want one”, the first small batch gets built. If you would like to give one, your click counts toward that.'],
      ],
    },
    de: {
      title: 'Geschenk für Börsenfans: der E-Paper-Aktienticker',
      desc: 'Du suchst ein Geschenk für jemanden, der die Börse verfolgt? Ein E-Paper-Aktienticker für den Schreibtisch: was er kann, zu wem er passt und wann es ihn gibt.',
      h1: 'Ein Geschenk für Börsenfans',
      card: 'Warum ein Ticker als Geschenk passt, für wen er ist und was du vorher wissen solltest.',
      lede: 'Wer investiert, hat die Apps, die Bücher und die Meinungen meist schon. Ein gutes Geschenk ist dann etwas, das jeden Tag benutzt wird.',
      body: [
        ['img', 'desk', 'photoAltDesk'],
        ['h2', 'Warum ein Ticker als Geschenk passt'],
        ['ul', [
          'Er wird jeden Tag benutzt: Er steht auf dem Schreibtisch und zeigt die Aktien, die seinem Besitzer wichtig sind.',
          'Er ist persönlich: Die Liste gehört dem Beschenkten. Bis zu 10 Aktien und ETFs, gefunden über Name, Kürzel, ISIN oder WKN.',
          'Er ist ruhig: E-Paper hat keine Beleuchtung, macht keinen Ton und schickt keine Benachrichtigungen.',
          'Er braucht kein Konto: Die Einrichtung läuft im Browser, ohne App und ohne Registrierung.',
        ]],
        ['h2', 'Zu wem er passt'],
        ['p', 'Zu Anlegern mit langem Atem, die ihre Werte sehen wollen, ohne die Broker-App zu öffnen. Zu Menschen, die am Schreibtisch arbeiten und ihn gern aufgeräumt haben. Zu allen, die so oft über eine Aktie reden, dass du schon weißt, welches Kürzel aufs Display gehört.'],
        ['p', 'Weniger passt er zu jemandem, der aktiv handelt. Dafür braucht es Charts und Orderbücher, und der Ticker zeigt Kurs und Tagesänderung, mehr nicht.'],
        ['h2', 'Gut zu wissen vor dem Schenken'],
        ['ul', [
          'Er braucht WLAN an dem Ort, an dem er stehen soll.',
          'Die Liste richtet der Beschenkte selbst im Browser am Handy ein. Du musst sein Depot nicht kennen.',
          'Er hat einen eingebauten Akku und lädt über USB-C.',
        ]],
        ['h2', 'Verfügbarkeit'],
        ['p', 'Damit es klar ist: Der Ticker ist noch nicht zu kaufen und lässt sich deshalb im Moment nicht als Geschenk bestellen. Der geplante Preis ist 44,99 €, zzgl. Versand. Wenn genug Leute auf „Will ich haben“ klicken, wird die erste kleine Charge gebaut. Wenn du einen verschenken möchtest, zählt dein Klick dafür.'],
      ],
    },
  },
  display: {
    image: 'og-desk.jpg',
    en: {
      title: 'Stock ticker display for your desk: why e-paper',
      desc: 'Looking for a stock ticker display? Why an e-paper ticker beats LED tickers and spare tablets on a desk: no glow, no notifications, fresh prices every minute.',
      h1: 'The stock ticker display that stays calm',
      card: 'Why an e-paper ticker beats LED tickers and spare tablets on your desk.',
      lede: 'A stock ticker display should show your prices at a glance and then leave you alone. That is exactly what an e-paper ticker does.',
      body: [
        ['img', 'desk', 'photoAltDesk'],
        ['h2', 'Your prices, always in view'],
        ['p', '{name} shows the symbol, the price and the change on the day for up to 10 stocks and ETFs from the US and Europe, on a 2.9-inch e-paper display. Prices update every minute, on their own.'],
        ['pair', 'When the price moves, only the numbers change.'],
        ['p', 'Portfolio mode goes one step further: add or import your whole portfolio, and the display shows your total net worth instead of a single stock.'],
        ['h2', 'Why e-paper beats a glowing screen'],
        ['ul', [
          'No backlight: it reflects the light in the room like a printed page. Sharp in daylight, dark at night.',
          'Calm: the image stands still between updates, so it does not pull your eye like scrolling LEDs or a lit tablet.',
          'No notifications: no news pop-ups, no alerts, no app that pulls you into trading.',
          'No cable on the desk: built-in rechargeable battery, charges over USB-C.',
        ]],
        ['h2', 'Compared with the usual options'],
        ['p', 'LED tickers are made for trading rooms: bright, scrolling and always plugged in. A spare tablet works, but it is one more glowing screen full of notifications. Building your own takes evenings of soldering and code. {name} is ready to use and set up in your browser, without an app or an account.'],
        ['h2', 'Set up in three steps'],
        ['ol', [
          'Connect the ticker to your Wi-Fi.',
          'Open your list in the browser and add your stocks. Search by name, ticker, ISIN or WKN.',
          'Put it on your desk. It keeps itself up to date.',
        ]],
        ['h2', 'Get one'],
        ['p', 'The first batch is being planned. The planned price is €44.99 (about $49), plus shipping. Click “I want one” and leave your email to hear first when it is available.'],
      ],
    },
    de: {
      title: 'Aktienticker-Display für den Schreibtisch: warum E-Paper',
      desc: 'Du suchst ein Aktienticker-Display? Warum ein E-Paper-Ticker auf dem Schreibtisch LED-Ticker und alte Tablets schlägt: kein Leuchten, kein Push, jede Minute neue Kurse.',
      h1: 'Das Aktienticker-Display, das ruhig bleibt',
      card: 'Warum ein E-Paper-Ticker auf dem Schreibtisch LED-Ticker und Tablets schlägt.',
      lede: 'Ein Aktienticker-Display soll dir deine Kurse auf einen Blick zeigen und dich dann in Ruhe lassen. Genau das macht ein E-Paper-Ticker.',
      body: [
        ['img', 'desk', 'photoAltDesk'],
        ['h2', 'Deine Kurse, immer im Blick'],
        ['p', 'Der {name} zeigt Kürzel, Kurs und Tagesänderung für bis zu 10 Aktien und ETFs aus den USA und Europa, auf einem 2,9-Zoll-E-Paper-Display. Die Kurse aktualisieren sich jede Minute von selbst.'],
        ['pair', 'Ändert sich der Kurs, ändern sich nur die Zahlen.'],
        ['p', 'Der Portfolio-Modus geht noch einen Schritt weiter: Trag dein ganzes Depot ein oder importier es, und das Display zeigt dein Gesamtvermögen statt eines einzelnen Kurses.'],
        ['h2', 'Warum E-Paper besser ist als ein leuchtender Bildschirm'],
        ['ul', [
          'Keine Beleuchtung: Es reflektiert das Licht im Raum wie eine gedruckte Seite. Scharf bei Tageslicht, dunkel in der Nacht.',
          'Ruhig: Zwischen den Aktualisierungen steht das Bild still. Es zieht den Blick nicht auf sich wie Laufschrift oder ein leuchtendes Tablet.',
          'Kein Push: keine Eilmeldungen, keine Kursalarme, keine App, die dich zum Handeln verleitet.',
          'Kein Kabel auf dem Tisch: eingebauter Akku, Laden über USB-C.',
        ]],
        ['h2', 'Im Vergleich zu den üblichen Lösungen'],
        ['p', 'LED-Ticker sind für Handelsräume gemacht: hell, mit Laufschrift und immer am Strom. Ein altes Tablet geht auch, ist aber ein weiterer leuchtender Bildschirm voller Benachrichtigungen. Selbst bauen kostet Abende mit Lötkolben und Code. Der {name} ist sofort einsatzbereit und wird im Browser eingerichtet, ohne App und ohne Konto.'],
        ['h2', 'In drei Schritten eingerichtet'],
        ['ol', [
          'Verbinde den Ticker mit deinem WLAN.',
          'Öffne deine Liste im Browser und füge deine Aktien hinzu. Suche nach Name, Kürzel, ISIN oder WKN.',
          'Stell ihn auf den Schreibtisch. Er hält sich selbst aktuell.',
        ]],
        ['h2', 'Sichere dir einen'],
        ['p', 'Die erste Charge ist in Planung. Der geplante Preis ist 44,99 €, zzgl. Versand. Klick auf „Will ich haben“ und hinterlass deine E-Mail-Adresse, dann erfährst du es zuerst, wenn er verfügbar ist.'],
      ],
    },
  },
};

const EXTRA = {
  en: { photoAltDesk: 'E-paper stock ticker on a dark desk in front of a bull and bear figurine, showing NVDA at 151.20', crumb: 'Ticker' },
  de: { photoAltDesk: 'E-Paper-Aktienticker auf einem dunklen Schreibtisch vor einer Figur mit Bulle und Bär, zeigt NVDA bei 151,20', crumb: 'Ticker' },
};

/** Karten „Mehr dazu“ für eine Seite: alle anderen Unterseiten */
export function guideCards(lang, pages, except) {
  return Object.keys(GUIDES).filter((id) => id !== except && pages?.[id]).map((id) => {
    const g = GUIDES[id][lang] || GUIDES[id].en;
    return { href: pages[id], title: TICKER_T[lang]?.nav[id] || g.h1, desc: g.card };
  });
}

export function guidePage(cfg, { id, lang = 'en', urls = {} } = {}) {
  const G = GUIDES[id];
  if (!G) return '';
  const L = TICKER_T[lang] || TICKER_T.en;
  const X = EXTRA[lang] || EXTRA.en;
  const g = G[lang] || G.en;
  const brand = cfg.social?.name || '';
  const name = cfg.ticker?.name || L.generic;
  const fill = (t) => String(t).split('{name}').join(name);
  const base = (urls.base || '').replace(/\/+$/, '');
  const abs = (p) => `${base}${p}`;
  const title = cfg.ticker?.name ? `${g.title} | ${name}` : g.title;
  const { buy, bar } = buyParts(cfg, L);
  const pages = urls.pages || {};
  const more = guideCards(lang, pages, id);

  const block = ([kind, a, b]) => {
    if (kind === 'h2') return `<h2>${esc(fill(a))}</h2>`;
    if (kind === 'p') return `<p>${esc(fill(a))}</p>`;
    if (kind === 'ul') return `<ul>${a.map((t) => `<li>${esc(fill(t))}</li>`).join('')}</ul>`;
    if (kind === 'ol') return `<ol class="n">${a.map((t) => `<li>${esc(fill(t))}</li>`).join('')}</ol>`;
    if (kind === 'pair') return `<figure class="pair">
      <img src="/ticker/a/device-700.jpg" width="700" height="305" loading="lazy" alt="${esc(L.photoAlt)}">
      <img src="/ticker/a/device-after-700.jpg" width="700" height="305" loading="lazy" alt="${esc(L.showAlt2)}">
      <figcaption>${esc(fill(a))}</figcaption>
    </figure>`;
    if (kind === 'img') return `<figure><picture>
      <source type="image/webp" srcset="/ticker/a/${a}-800.webp 800w, /ticker/a/${a}-1600.webp 1600w" sizes="(min-width:800px) 720px, 92vw">
      <img src="/ticker/a/${a}-1600.jpg" srcset="/ticker/a/${a}-800.jpg 800w, /ticker/a/${a}-1600.jpg 1600w" sizes="(min-width:800px) 720px, 92vw" width="1600" height="900" alt="${esc(X[b] || '')}">
    </picture></figure>`;
    return '';
  };

  const ld = [
    {
      '@context': 'https://schema.org', '@type': 'Article', headline: g.title, description: g.desc, inLanguage: lang,
      image: [abs(`/ticker/a/${G.image}`)], datePublished: GUIDE_DATE, dateModified: GUIDE_DATE,
      author: { '@type': 'Organization', name: brand || name, ...(pages.home ? { url: pages.home } : {}) },
      ...(urls.self ? { mainEntityOfPage: urls.self } : {}),
    },
    ...(pages.home && urls.self ? [{
      '@context': 'https://schema.org', '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name, item: pages.home },
        { '@type': 'ListItem', position: 2, name: L.nav[id], item: urls.self },
      ],
    }] : []),
  ];

  return `<!doctype html>
<html lang="${esc(lang)}">
<head>
${headMeta(cfg, { lang, title, desc: g.desc, ogImage: abs(`/ticker/a/${G.image}`), ogType: 'article', urls })}
<script type="application/ld+json">${ldJson(ld)}</script>
</head>
<body ${bodyData(L)}>
${siteHeader(L, name, urls, id, lang)}
<main id="m">
<article class="wrap art">
  ${pages.home ? `<p class="crumb"><a href="${esc(pages.home)}">${esc(name)}</a> / ${esc(L.nav[id])}</p>` : ''}
  <h1><span class="k">${esc(L.generic)}</span>${esc(fill(g.h1))}</h1>
  <p class="sub">${esc(fill(g.lede))}</p>
  ${g.body.map(block).join('\n  ')}
</article>

<section class="wrap close">
  <div class="closeCard">
    <h2>${esc(L.closeH)}</h2>
    ${buy}
  </div>
</section>

${more.length ? `<section class="wrap more">
  <h2>${esc(L.moreH)}</h2>
  <ul class="moreGrid">${[{ href: pages.home, title: name, desc: L.sub }, ...more].filter((c) => c.href).map((c) => `<li><a href="${esc(c.href)}"><h3>${esc(c.title)}</h3><p>${esc(c.desc)}</p></a></li>`).join('')}</ul>
</section>` : ''}
</main>
${bar}
${siteFooter(cfg, L, name, brand, urls)}
<script nonce="${NONCE}">
${BASE_JS}
</script>
</body>
</html>`;
}
