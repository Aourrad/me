/**
 * Une carte projet n'est un lien que si sa destination existe : ni sa propre section,
 * ni un chemin local que le routeur ignore (`exists`).
 */
export function isCardLink(href: string, exists: (path: string) => boolean): boolean {
  if (href === '#projets' || href === '/#projets') return false
  return !href.startsWith('/') || exists(href.split(/[?#]/)[0]!)
}
