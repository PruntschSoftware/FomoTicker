// Sicherheits-Header für alle Antworten und die Content-Security-Policy der HTML-Seiten.
import { randomBytes } from 'node:crypto';

/**
 * Platzhalter für die Skript-Freigabe (CSP-Nonce). Er steht in den Seitenvorlagen an jedem eigenen
 * <script> und wird je Antwort durch eine frische Zufallszahl ersetzt. Der Platzhalter ist je Prozess
 * zufällig: eingeschleuster Text kann ihn nicht kennen und sich damit nicht selbst freigeben.
 */
export const NONCE = `n${randomBytes(18).toString('hex')}`;

const BASE = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Strict-Transport-Security': 'max-age=31536000',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), bluetooth=(), browsing-topics=()',
};

/** Auf jede Antwort: kein Einbetten in fremde Seiten, kein Raten des Inhaltstyps, nur HTTPS */
export function baseHeaders(res) {
  for (const [k, v] of Object.entries(BASE)) res.setHeader(k, v);
}

/** Für JSON- und Textantworten: nichts davon darf als Seite mit aktiven Inhalten laufen */
export const API_CSP = "default-src 'none'; frame-ancestors 'none'";

/**
 * HTML-Seite versiegeln: Nonce einsetzen und die passende Content-Security-Policy liefern.
 * Skripte laufen nur mit Nonce (eingeschleustes Skript bleibt wirkungslos), Daten gehen nur an die
 * eigene Adresse, fremde Seiten dürfen die Seite nicht einbetten.
 */
export function sealHtml(body, { googleFonts = false } = {}) {
  const nonce = randomBytes(16).toString('base64');
  const csp = [
    "default-src 'none'",
    `script-src 'nonce-${nonce}'`,
    `style-src 'self' 'unsafe-inline'${googleFonts ? ' https://fonts.googleapis.com' : ''}`,
    "img-src 'self' data:",
    `font-src 'self'${googleFonts ? ' https://fonts.gstatic.com' : ''}`,
    "connect-src 'self'",
    "media-src 'self'",
    "manifest-src 'self'",
    "form-action 'self' https://checkout.stripe.com",
    "base-uri 'none'",
    "frame-ancestors 'none'",
  ].join('; ');
  return { body: String(body).split(NONCE).join(nonce), headers: { 'Content-Security-Policy': csp } };
}
