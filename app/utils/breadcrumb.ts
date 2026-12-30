/** Données structurées schema.org ; `<` échappé, un texte saisi ne doit pas fermer la balise script. */
export function jsonLd(data: object): string {
  return JSON.stringify({ '@context': 'https://schema.org', ...data }).replace(/</g, '\\u003c')
}

/** Fil d'Ariane schema.org. */
export function breadcrumb(origin: string, ...trail: [name: string, path: string][]): string {
  return jsonLd({
    '@type': 'BreadcrumbList',
    itemListElement: trail.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: origin + path })),
  })
}
