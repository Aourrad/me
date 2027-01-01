import { list, text, type Fetcher } from '~~/shared/cmsList'
import { fetchCaseStudies } from '~~/shared/caseStudies'
import { fetchServices } from '~~/shared/services'

/** Pages fixes, prestations, études de cas et articles publiés : jamais les articles de démonstration. */
export default defineEventHandler(async (event) => {
  const api = listApi(event)
  const [origin, services, studies, articles] = await Promise.all([
    publicOrigin(event),
    fetchServices(api, $fetch as Fetcher),
    fetchCaseStudies(api, $fetch as Fetcher),
    api === null
      ? []
      : $fetch<{ slug: string }[]>(`${api}/api/v1/articles`, { signal: AbortSignal.timeout(3000), retry: 0 }).then(l => list(l, a => text(a?.slug), 0) ? l : null, () => null),
  ])
  // Une liste incomplète ferait oublier des pages publiées ; en 503, un moteur garde l'ancienne et revient.
  if (!services.sure || !studies.sure || !articles) {
    setHeader(event, 'retry-after', 300)
    throw createError({ statusCode: 503 })
  }
  const paths = ['/', '/parcours', '/contact', '/coulisses', '/services', '/intelligence-artificielle',
    ...services.items.map(s => `/services/${encodeURIComponent(s.slug)}`),
    ...studies.items.map(s => `/projets/${encodeURIComponent(s.slug)}`), ...(articles.length ? ['/articles'] : []), ...articles.map(a => `/articles/${encodeURIComponent(a.slug)}`)]
  setHeader(event, 'content-type', 'application/xml; charset=utf-8')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${
    paths.map(p => `  <url><loc>${origin}${p}</loc></url>`).join('\n')}\n</urlset>\n`
})
