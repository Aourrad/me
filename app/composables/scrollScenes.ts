/**
 * Registre des scènes pilotées par le scroll : une seule boucle rAF par frame
 * pour toutes les sections, au lieu d'un listener `scroll` par composant.
 *
 * - Toutes les positions sont lues d'abord, puis les scènes écrivent : pas
 *   d'alternance lecture/écriture qui force des recalculs de mise en page.
 * - Une scène hors écran n'est plus mise à jour… sauf une dernière fois juste
 *   après sa sortie : un saut rapide (nav, Home, lancer de molette) ne la laisse
 *   pas figée dans un état intermédiaire.
 *
 * Client uniquement : n'appeler `addScrollScene` que dans `onMounted`.
 */
export type ScrollScene = { el: Element, fn: (p: number) => void, vis: boolean }

/** Marge (px) autour du viewport dans laquelle une scène compte comme visible. */
const MARGIN = 100

/** Progression 0→1 d'une section dans son défilement (épinglée ou non). */
export function sceneProgress(top: number, height: number, vh: number): number {
  const range = height - vh
  const p = range > 1 ? -top / range : -top / vh
  // || 0 : une fenêtre sans hauteur (onglet masqué) donne NaN
  return Math.min(1, Math.max(0, p)) || 0
}

/** Une frame : lit tous les rects, puis met à jour les scènes visibles (ou qui viennent de sortir). */
export function runScrollScenes(list: ScrollScene[], vh: number): void {
  const rects = list.map(s => s.el.getBoundingClientRect())
  list.forEach((s, i) => {
    const r = rects[i]!
    const vis = r.bottom > -MARGIN && r.top < vh + MARGIN
    if (vis || s.vis) s.fn(sceneProgress(r.top, r.height, vh))
    s.vis = vis
  })
}

const scenes: ScrollScene[] = []
let raf = 0
const schedule = () => {
  if (!raf) raf = requestAnimationFrame(() => { raf = 0; runScrollScenes(scenes, innerHeight) })
}

/** Inscrit une scène ; renvoie la fonction de désinscription (à appeler au démontage). */
export function addScrollScene(el: Element, fn: (p: number) => void): () => void {
  // vis: true → la première frame met toujours la scène dans son état initial
  const s: ScrollScene = { el, fn, vis: true }
  if (!scenes.length) {
    // Lenis fait défiler la fenêtre : il déclenche aussi l'événement scroll natif
    addEventListener('scroll', schedule, { passive: true })
    addEventListener('resize', schedule)
  }
  scenes.push(s)
  schedule()
  return () => {
    const i = scenes.indexOf(s)
    if (i >= 0) scenes.splice(i, 1)
    if (!scenes.length) {
      removeEventListener('scroll', schedule)
      removeEventListener('resize', schedule)
      cancelAnimationFrame(raf)
      raf = 0
    }
  }
}
