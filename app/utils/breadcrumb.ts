/** Fil d'Ariane schema.org ; `<` échappé, un titre ne doit pas fermer la balise script. */
export function breadcrumb(origin: string, ...trail: [name: string, path: string][]): string {
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: origin + path })),
  }).replace(/</g, '\\u003c')
}
