import type { Fetcher } from '~~/shared/cmsList'
import { fetchCaseStudies } from '~~/shared/caseStudies'
import { fetchServices } from '~~/shared/services'

/** Pages fixes, prestations, études de cas et articles publiés : jamais les articles de démonstration. */
export default defineEventHandler(async (event) => {
  const origin = await publicOrigin(event)
  const base = apiBase(event)
  const services = fetchServices(base || null, $fetch as Fetcher)
  const studies = fetchCaseStudies(base || null, $fetch as Fetcher)
  const articles = base
    ? await $fetch<{ slug: string }[]>(`${base}/api/v1/articles`, { signal: AbortSignal.timeout(3000), retry: 0 }).catch(() => [])
    : []
  const paths = ['/', '/parcours', '/contact', '/coulisses', '/services', '/intelligence-artificielle',
    ...(await services).items.map(s => `/services/${encodeURIComponent(s.slug)}`),
    ...(await studies).items.map(s => `/projets/${encodeURIComponent(s.slug)}`), ...(articles.length ? ['/articles'] : []), ...articles.map(a => `/articles/${encodeURIComponent(a.slug)}`)]
  setHeader(event, 'content-type', 'application/xml; charset=utf-8')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${
    paths.map(p => `  <url><loc>${origin}${p}</loc></url>`).join('\n')}\n</urlset>\n`
})
