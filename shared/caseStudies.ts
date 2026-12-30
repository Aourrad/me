/** Études de cas : contrat de GET /api/v1/case-studies et lecture avec repli. Pur → partagé app, plan du site et tests. */
import { fetchList, list, text, type Fetcher } from './cmsList'

type Pair = { k: string, p: string }
export type CaseStudy = {
  slug: string, name: string, title: string, lead: string, description: string
  problem: string, role: string, solution: string
  context: string | null, audience: string | null, architecture: string | null, lessons: string | null, next: string | null
  constraints: string[], tools: string[], results: string[], services: string[]
  decisions: Pair[], difficulties: Pair[]
}

const TEXTS = ['slug', 'name', 'title', 'lead', 'description', 'problem', 'role', 'solution'] as const
const OPTIONAL = ['context', 'audience', 'architecture', 'lessons', 'next'] as const
const LISTS = ['constraints', 'tools', 'results', 'services'] as const

const isCaseStudy = (x: any): x is CaseStudy =>
  !!x && TEXTS.every(k => text(x[k])) && OPTIONAL.every(k => x[k] === null || text(x[k]))
  && LISTS.every(k => list(x[k], text, 0))
  && (['decisions', 'difficulties'] as const).every(k => list(x[k], d => text(d?.k) && text(d?.p), 0))

export const isCaseStudyList = (x: unknown): x is CaseStudy[] => list(x, isCaseStudy, 0)

export const fetchCaseStudies = (api: string | null, fetch: Fetcher) =>
  fetchList(api, 'case-studies', fetch, isCaseStudyList, () => import('./case-studies.json'))
