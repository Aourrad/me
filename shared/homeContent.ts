/**
 * Contrat de `GET /api/v1/home` (structure de la home fixée dans le code, contenu
 * éditable dans Filament). Garde pure, sans dépendance : importable par l'app,
 * le serveur et Vitest. Règles miroir : backend/app/Support/HomeContentRules.php.
 * Fixtures de référence : shared/home-content.json (valide) et
 * shared/home-content.invalid.json (variantes rejetées), copiées dans backend/database/data/.
 */

import { SITE_TOKEN, SITE_URL } from './site'

export type HomeItem = { k: string, h: string, p: string, tags: string[] }
/** Univers de la section IA ; exemple et intérêt absents des contenus d'avant le lot 010. */
export type AiNode = HomeItem & { example?: string, benefit?: string }
export type Note = { k: string, d: string }
export type Skill = { k: string, d: string, tags: string[] }
export const SCHEMAS = ['sso', 'cicd', 'rag'] as const
export type ProjectDetail = { problem: string, decision: string, result: string, tools: string[], schema?: typeof SCHEMAS[number] }
export type Project = { k: string, h: string, p: string, href: string, img?: string, detail?: ProjectDetail }
export type Experience = { period: string, company: string, role: string, text: string }
/** Blocs toujours affichés : absents du contenu, la version embarquée les remplace (useHomeContent). */
export type HomeDefaults = {
  hero: { tagline: string, lead: string, mark: string }
  footer: { title: string, body: string }
  parcours: { items: Experience[] }
  iaPage: { title: string, lead: string, notions: Note[], rules: Note[] }
}
export type HomeContent = Partial<HomeDefaults> & {
  about: { title: string, lead: string, skills?: Skill[] }
  projets: { title: string, lead: string, items: Project[] }
  methode: { title: string, steps: { b: string, p: string }[] }
  ia: { title: string, lead: string, hub: HomeItem, nodes: AiNode[] }
  stack: { title: string, items: { k: string, d: string, plain?: string }[] }
  colophon: { title: string, body: string }
  faq?: { title: string, items: { q: string, a: string }[] }
  site?: { url?: string, googleVerification?: string }
}

type Obj = Record<string, unknown>
const isObj = (x: unknown): x is Obj => typeof x === 'object' && x !== null && !Array.isArray(x)
// longueur en points de code, comme `max:` de Laravel (un emoji compte pour 1, pas 2)
const str = (x: unknown, max: number) => typeof x === 'string' && x.length >= 1 && [...x].length <= max
const list = (x: unknown, min: number, max: number, item: (v: unknown) => boolean): x is unknown[] =>
  Array.isArray(x) && x.length >= min && x.length <= max && x.every(item)
const uniqueK = (xs: unknown[], key = 'k') => new Set(xs.map(x => (x as Obj)[key])).size === xs.length
/** Champ facultatif : absent, ou conforme (null refusé). */
const opt = (o: Obj, key: string, ok: (v: unknown) => boolean) => !(key in o) || ok(o[key])

// lien : https://…, chemin local "/x" (pas "//"), ou ancre "#…". chemin : local uniquement.
// Aucun blanc, et pas de "/\" : le navigateur retire tab/LF/CR et lit "\" comme "/", soit "//hôte".
const LINK = /^(https:\/\/[^\s]+|\/(?![\/\\])[^\s]*|#[^\s]*)$/
const PATH = /^\/(?![\/\\])[^\s]*$/
const link = (x: unknown) => typeof x === 'string' && LINK.test(x)
const path = (x: unknown) => typeof x === 'string' && PATH.test(x)

const head = (x: Obj, lead: boolean) => str(x.title, 120) && (!lead || str(x.lead, 400))
const tags = (x: unknown) => list(x, 0, 4, t => str(t, 30))
const skill = (x: unknown) => isObj(x) && str(x.k, 40) && str(x.d, 200) && list(x.tags, 0, 6, t => str(t, 30))
const skills = (x: unknown) => list(x, 2, 6, skill) && uniqueK(x)
const detail = (x: unknown) => isObj(x) && str(x.problem, 400) && str(x.decision, 600) && str(x.result, 400)
  && list(x.tools, 1, 8, t => str(t, 30)) && opt(x, 'schema', s => (SCHEMAS as readonly unknown[]).includes(s))
const question = (x: unknown) => isObj(x) && str(x.q, 160) && str(x.a, 600)
const faq = (x: unknown) => isObj(x) && str(x.title, 120) && list(x.items, 1, 8, question) && uniqueK(x.items as unknown[], 'q')
const matches = (re: RegExp, max: number) => (x: unknown) => str(x, max) && re.test(x as string)
const site = (x: unknown) => isObj(x) && opt(x, 'url', matches(SITE_URL, 200)) && opt(x, 'googleVerification', matches(SITE_TOKEN, 100))
const hubItem = (x: unknown) => isObj(x) && str(x.k, 40) && str(x.h, 80) && str(x.p, 300) && tags(x.tags)
const aiNode = (x: unknown) => hubItem(x) && opt(x as Obj, 'example', v => str(v, 200)) && opt(x as Obj, 'benefit', v => str(v, 200))
const note = (x: unknown) => isObj(x) && str(x.k, 40) && str(x.d, 300)
const notes = (x: unknown, max: number) => list(x, 1, max, note) && uniqueK(x)
const iaPage = (x: unknown) => isObj(x) && head(x, true) && notes(x.notions, 10) && notes(x.rules, 8)
const project = (x: unknown) => isObj(x) && str(x.k, 40) && str(x.h, 80) && str(x.p, 300) && link(x.href)
  && opt(x, 'img', path) && opt(x, 'detail', detail)
const step = (x: unknown) => isObj(x) && str(x.b, 40) && str(x.p, 300)
const tech = (x: unknown) => isObj(x) && str(x.k, 24) && str(x.d, 160) && opt(x, 'plain', p => str(p, 160))
const hero = (x: unknown) => isObj(x) && str(x.tagline, 120) && str(x.lead, 400) && str(x.mark, 120)
const footer = (x: unknown) => isObj(x) && str(x.title, 120) && str(x.body, 400)
const experience = (x: unknown) => isObj(x) && str(x.period, 60) && str(x.company, 60) && str(x.role, 80) && str(x.text, 400)
const parcours = (x: unknown) => isObj(x) && list(x.items, 1, 12, experience)

export function isHomeContent(x: unknown): x is HomeContent {
  if (!isObj(x)) return false
  const { about, projets, methode, ia, stack, colophon } = x
  return isObj(about) && head(about, true) && opt(about, 'skills', skills) && opt(x, 'faq', faq) && opt(x, 'site', site)
    && opt(x, 'hero', hero) && opt(x, 'footer', footer) && opt(x, 'parcours', parcours) && opt(x, 'iaPage', iaPage)
    && isObj(projets) && head(projets, true) && list(projets.items, 1, 6, project) && uniqueK(projets.items)
    && isObj(methode) && head(methode, false) && list(methode.steps, 3, 3, step)
    && isObj(ia) && head(ia, true) && hubItem(ia.hub) && list(ia.nodes, 3, 6, aiNode) && uniqueK(ia.nodes)
    && isObj(stack) && head(stack, false) && list(stack.items, 3, 8, tech) && uniqueK(stack.items)
    && isObj(colophon) && str(colophon.title, 120) && str(colophon.body, 600)
}

/** Variante invalide de fixture : `value: "__delete__"` supprime la clé visée. */
export type InvalidVariant = { name: string, path: string, value: unknown }

/** Applique une variante à une copie profonde (tests front ; même format côté PHPUnit). */
export function applyVariant<T>(base: T, v: InvalidVariant): T {
  const copy = structuredClone(base) as Obj
  const keys = v.path.split('.')
  const last = keys.pop()!
  const parent = keys.reduce<Obj>((o, k) => o[k] as Obj, copy)
  if (v.value === '__delete__') {
    if (Array.isArray(parent)) parent.splice(Number(last), 1)
    else delete parent[last]
  }
  else parent[last] = v.value
  return copy as T
}
