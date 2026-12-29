<script setup lang="ts">
/** Schéma animé d'une fiche projet : une chaîne d'étapes, lisible sans animation. */
import type { ProjectDetail } from '~~/shared/homeContent'

defineProps<{ name: NonNullable<ProjectDetail['schema']> }>()
const CHAINS = {
  sso: [['Une personne', 'se connecte une fois'], ['Keycloak', 'vérifie son identité'], ['Ses applications', 'ouvrent leurs services']],
  cicd: [['Code', 'modification enregistrée'], ['Vérifications', 'lancées automatiquement'], ['Construction', 'image Docker'], ['Mise en ligne', 'GitLab CI/CD']],
  rag: [['Question', 'posée en langage courant'], ['Recherche', 'passages pertinents'], ['Modèle', 'rédige la réponse'], ['Sources', 'citées et vérifiables']],
} as const
</script>

<template>
  <ol class="chain" role="list" aria-label="Schéma">
    <li v-for="([t, d], i) in CHAINS[name]" :key="t" :style="{ '--i': i, '--n': CHAINS[name].length }">
      <b>{{ t }}</b><span>{{ d }}</span>
    </li>
  </ol>
</template>

<style scoped>
.chain { list-style: none; display: flex; gap: 22px; }
li { position: relative; flex: 1; display: flex; flex-direction: column; gap: 4px; padding: 12px; border: 1px solid var(--line); text-align: center; }
li:not(:last-child)::after { content: "→"; position: absolute; left: calc(100% + 4px); top: 50%; translate: 0 -50%; color: var(--prime-ink); }
b { font-size: 14px; }
span { font-size: 12px; line-height: 1.4; color: var(--muted); }
/* Une lueur parcourt les étapes dans l'ordre. */
@media (prefers-reduced-motion: no-preference) {
  li { animation: lit calc(var(--n) * 1.2s) linear calc(var(--i) * 1.2s) infinite; }
  @keyframes lit { 0%, 22% { border-color: var(--prime); background: color-mix(in srgb, var(--prime) 10%, transparent); } 30%, 100% { border-color: var(--line); background: transparent; } }
}
@media (max-width: 640px) {
  .chain { flex-direction: column; gap: 22px; }
  li:not(:last-child)::after { content: "↓"; left: 50%; top: calc(100% + 2px); translate: -50% 0; }
}
</style>
