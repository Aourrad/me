export default defineEventHandler(async (event) => {
  setHeader(event, 'content-type', 'text/plain; charset=utf-8')
  return `User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: ${await publicOrigin(event)}/sitemap.xml\n`
})
