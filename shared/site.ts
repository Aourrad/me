/** Adresse publique et vérification Search Console, saisies dans l'admin. Pur → partagé app et serveur. */
// Liste blanche ASCII (domaine accentué : punycode) : `\s` n'a pas le même sens en PHP et en JS.
export const SITE_URL = /^https:\/\/[A-Za-z0-9.-]+(:(6553[0-5]|655[0-2][0-9]|65[0-4][0-9]{2}|6[0-4][0-9]{3}|[1-5][0-9]{4}|[1-9][0-9]{0,3}))?$/
export const SITE_TOKEN = /^[A-Za-z0-9_-]{1,100}$/

/** Adresse saisie si elle est valide, sinon celle de la requête. */
export function siteOrigin(configured: unknown, fallback: string): string {
  return typeof configured === 'string' && SITE_URL.test(configured) ? configured : fallback
}
