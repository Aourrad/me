<script setup lang="ts">
/** « L'essentiel en 30 secondes » : résumé construit à partir du contenu de la home. */
import type { HomeContent } from '~~/shared/homeContent'

const props = defineProps<{ content: HomeContent }>()
const dialog = ref<{ open: () => void, close: () => void } | null>(null)
const request = useProjectOpen()
const domains = computed(() => props.content.about.skills ?? [])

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
      <p>{{ profile.tagline }}</p>
      <template v-if="domains.length">
        <h3 class="mono">Ce que je fais</h3>
        <ul class="domains">
          <li v-for="s in domains" :key="s.k"><b>{{ s.k }}</b> {{ s.d }}</li>
        </ul>
      </template>
      <h3 class="mono">Projets</h3>
      <ul>
        <li v-for="(p, i) in content.projets.items" :key="p.k">
          <button v-if="p.detail" type="button" class="go" @click="openProject(i)">{{ p.h }} →</button>
          <span v-else>{{ p.h }}</span>
        </li>
      </ul>
      <h3 class="mono">Contact</h3>
      <p>
        <a :href="`mailto:${profile.email}`">{{ profile.email }}</a>
        <template v-if="profile.linkedin"> · <a :href="profile.linkedin" target="_blank" rel="noopener">LinkedIn</a></template>
      </p>
    </div>
  </AppDialog>
</template>

<style scoped>
.quick { background: none; border: 0; cursor: pointer; }
.qv { overflow-y: auto; min-height: 0; padding: 0 6px 6px; line-height: 1.6; }
.name { font-size: clamp(22px, 3.4vw, 30px); font-weight: 600; letter-spacing: -.02em; }
.role { color: var(--prime-ink); margin-bottom: 8px; }
h3 { font-size: 11px; letter-spacing: .18em; text-transform: uppercase; color: var(--iris-soft); margin: var(--f4) 0 8px; }
ul { list-style: none; display: flex; flex-direction: column; gap: 6px; }
p, li { font-size: 15px; color: var(--muted); }
b { color: var(--ink); margin-right: 6px; }
a, .go { color: var(--ink); }
.go { font: inherit; background: none; border: 0; border-bottom: 1px solid var(--line); cursor: pointer; text-align: left; }
.go:hover, .go:focus-visible { border-color: var(--prime); }
</style>
