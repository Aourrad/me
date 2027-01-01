/** Icône déduite du nom saisi au CMS. Pur → testable. */
export type StackTool = { id: string, icon: string }

const TOOLS: (StackTool & { match: RegExp })[] = [
  { id: 'front', match: /vue|nuxt|react|angular/i, icon: 'M3 5h18v14H3zM3 9h18' },
  { id: 'back', match: /laravel|node|php|python|api/i, icon: 'M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16' },
  { id: 'auth', match: /keycloak|oauth|oidc/i, icon: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM8.5 12l2.5 2.5 4.5-5' },
  { id: 'container', match: /docker|kubernetes|rancher/i, icon: 'M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9' },
  { id: 'ci', match: /gitlab|github|ci\/cd|jenkins/i, icon: 'M20 8a8 8 0 0 0-14-2L4 8M4 3v5h5M4 16a8 8 0 0 0 14 2l2-2M20 21v-5h-5' },
  { id: 'infra', match: /ansible|terraform/i, icon: 'M4 4h16v6H4zM4 14h16v6H4zM7 7h2M7 17h2' },
  { id: 'edge', match: /cloudflare|dns|waf/i, icon: 'M7 18a4 4 0 0 1-.5-8A6 6 0 0 1 18 9.5a4.3 4.3 0 0 1-.5 8.5zM12 12v3' },
  { id: 'system', match: /^rust$/i, icon: 'M7 7h10v10H7zM10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4' },
]
const OTHER: StackTool = { id: 'other', icon: 'M5 5h14v14H5z' }

export function stackTool(name: string): StackTool {
  return TOOLS.find(t => t.match.test(name)) ?? OTHER
}
