/** Adresse publique et vérification Search Console, saisies dans l'admin. Pur → partagé app et serveur. */
export const SITE_URL = /^https:\/\/[^\s/?#\\@]+$/
export const SITE_TOKEN = /^[A-Za-z0-9_-]{1,100}$/

/** Adresse saisie si elle est valide, sinon celle de la requête. */
export function siteOrigin(configured: unknown, fallback: string): string {
  return typeof configured === 'string' && SITE_URL.test(configured) ? configured : fallback
}
