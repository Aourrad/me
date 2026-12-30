<script setup lang="ts">
/** « L'essentiel en 30 secondes » : résumé construit à partir du contenu de la home. */
import type { HomeContent, HomeDefaults } from '~~/shared/homeContent'

const props = defineProps<{ content: HomeContent & HomeDefaults }>()
const dialog = ref<{ open: () => void, close: () => void } | null>(null)
const request = useProjectOpen()
const domains = computed(() => (props.content.about.skills ?? []).map(s => s.k).join(' · '))
const method = computed(() => props.content.methode.steps.map(s => s.b).join(' → '))

async function openProject(i: number) {
  dialog.value?.close()
  await nextTick()
  request.value = { i, back: 'quick-open' }
}
</script>

<template>
  <button id="quick-open" class="link-2 quick mono" type="button" aria-haspopup="dialog" data-cursor="Voir" @click="dialog?.open()">
    L'essentiel en 30 secondes
  </button>
  <AppDialog ref="dialog" label="L'essentiel en 30 secondes">
    <div class="qv">
      <p class="name">{{ profile.name }}</p>
      <p class="role">{{ profile.role }} · {{ profile.location }}</p>
      <p>{{ content.hero.lead }}</p>
      <template v-if="domains">
        <h2 class="mono">Ce que je fais</h2>
        <p>{{ domains }}</p>
      </template>
      <h2 class="mono">Réalisations</h2>
      <ul>
        <li v-for="(p, i) in content.projets.items.slice(0, 3)" :key="p.k">
          <button v-if="p.detail" type="button" class="go" @click="openProject(i)">{{ p.h }} →</button>
          <span v-else>{{ p.h }}</span>
        </li>
      </ul>
      <h2 class="mono">Ma manière de travailler</h2>
      <p>{{ method }}</p>
      <h2 class="mono">Contact</h2>
      <p class="ask"><NuxtLink class="cta" to="/contact" @click="dialog?.close()">Présenter mon projet</NuxtLink></p>
      <p>
        <a :href="`mailto:${profile.email}`">{{ profile.email }}</a>
        <template v-if="profile.linkedin"> · <a :href="profile.linkedin" target="_blank" rel="noopener">LinkedIn</a></template>
      </p>
    </div>
  </AppDialog>
</template>

<style scoped>
.quick { border: 0; cursor: pointer; }
.qv { overflow-y: auto; min-height: 0; padding: 0 6px 6px; line-height: 1.6; }
.name { font-size: clamp(22px, 3.4vw, 30px); font-weight: 600; letter-spacing: -.02em; }
.role { color: var(--prime-ink); margin-bottom: 8px; }
h2 { font-size: 11px; letter-spacing: .18em; text-transform: uppercase; color: var(--iris-soft); margin: var(--f4) 0 8px; }
ul { list-style: none; display: flex; flex-direction: column; gap: 6px; }
p, li { font-size: 15px; color: var(--muted); }
.ask { margin: 13px 0; }
a:not(.cta), .go { color: var(--ink); }
.go { font: inherit; background: none; border: 0; border-bottom: 1px solid var(--line); cursor: pointer; text-align: left; }
.go:hover, .go:focus-visible { border-color: var(--prime); }
</style>
