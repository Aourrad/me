<script setup lang="ts">
import type { NuxtError } from '#app'
import { homeReturn } from '~/utils/homeOrigin'

/**
 * Page d'erreur globale (404 / 500…), fidèle à la DA.
 * Enveloppée dans le layout par défaut → curseur, grain et thème hérités.
 */
const props = defineProps<{ error: NuxtError }>()

const is404 = computed(() => props.error?.statusCode === 404)
const isDown = computed(() => [502, 503, 504].includes(props.error?.statusCode ?? 0))
const title = computed(() => (is404.value ? 'Page introuvable' : isDown.value ? 'Service momentanément indisponible' : 'Une erreur est survenue'))
const sub = computed(() =>
  is404.value
    ? 'Ce contenu a été déplacé, renommé, ou n’a jamais existé.'
    : 'Quelque chose s’est cassé de notre côté. Réessayez dans un instant.',
)

useHead({ title: `${props.error?.statusCode ?? 500} — ÉPURE`, meta: [{ name: 'robots', content: 'noindex' }] })

const goHome = () => { homeReturn.asked = true; return clearError({ redirect: '/' }) }
</script>

<template>
  <NuxtLayout>
    <main class="err">
      <div class="err-grid" aria-hidden="true" />
      <div class="err-inner">
        <div class="code mono">{{ error?.statusCode ?? 500 }}</div>
        <div class="kicker mono">ERREUR · SYSTÈME</div>
        <h1 class="title">{{ title }}</h1>
        <p class="sub">{{ sub }}</p>
        <button class="home" type="button" data-cursor="Accueil" @click="goHome">
          ← Retour à l’accueil
        </button>
      </div>
    </main>
  </NuxtLayout>
</template>

<style scoped>
.err {
  position: relative; min-height: 100vh; min-height: 100svh; overflow: hidden;
  display: flex; align-items: center; padding: var(--f6) var(--pad-x);
}
.err-grid {
  position: absolute; inset: 0; z-index: 0; opacity: .5; pointer-events: none;
  background-image:
    linear-gradient(color-mix(in srgb, var(--ink) 5%, transparent) 1px, transparent 1px),
    linear-gradient(90deg, color-mix(in srgb, var(--ink) 5%, transparent) 1px, transparent 1px);
  background-size: 40px 40px;
  -webkit-mask-image: radial-gradient(80% 80% at 30% 40%, #000, transparent 75%);
  mask-image: radial-gradient(80% 80% at 30% 40%, #000, transparent 75%);
}
.err-inner { position: relative; z-index: 1; max-width: 640px; }
.code {
  font-size: clamp(90px, 22vw, 220px); line-height: .9; font-weight: 500; letter-spacing: -.04em;
  color: transparent; -webkit-text-stroke: 1px color-mix(in srgb, var(--prime) 55%, transparent);
  margin-bottom: var(--f4);
}
.kicker {
  display: inline-flex; align-items: center; gap: 14px; font-size: 12px; letter-spacing: .28em;
  text-transform: uppercase; color: var(--iris-soft); margin-bottom: var(--f4);
}
.kicker::before { content: ""; width: 34px; height: 1px; background: var(--prime-2); }
.title {
  font-family: "Space Grotesk", sans-serif; font-weight: 600; letter-spacing: -.03em; line-height: 1.05;
  font-size: clamp(30px, 5vw, 52px); color: var(--ink);
}
.sub { margin-top: var(--f4); font-size: clamp(16px, 1.4vw, 19px); line-height: 1.6; color: var(--muted); max-width: 46ch; }
.home {
  margin-top: var(--f5); appearance: none; cursor: pointer;
  display: inline-flex; align-items: center; gap: 10px;
  background: var(--prime); color: #060810; border: 0; font: inherit; font-weight: 500; font-size: 15px;
  padding: 15px 28px; letter-spacing: .01em;
  clip-path: polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 0 100%);
  transition: background .2s ease, transform .25s cubic-bezier(.16,1,.3,1);
}
.home:hover { background: var(--prime-2); transform: translateY(-2px); }
.home:focus-visible { outline: 1px solid var(--prime); outline-offset: 4px; }
@media (prefers-reduced-motion: reduce) { .home { transition: none; } }
</style>
