<script setup lang="ts">
/** Exemple fixe : de la question aux passages retrouvés, puis à la réponse citée. Rien n'est calculé. */
const PASSAGES = [
  { t: 'Le portail réunit plusieurs applications.', hit: false },
  { t: 'La demande d’accès se fait depuis le profil, rubrique « Mes applications ».', hit: true },
  { t: 'Un responsable valide la demande avant l’ouverture.', hit: true },
]
const SOURCES = ['Guide des accès, rubrique « Mes applications »', 'Charte d’utilisation, chapitre « Validation »']
const CHAIN = [
  { n: 'Documents', t: 'vos fichiers' },
  { n: 'Index', t: 'pour chercher vite' },
  { n: 'Recherche', t: 'passages utiles' },
  { n: 'Modèle', t: 'rédige la réponse' },
  { n: 'Réponse citée', t: 'avec ses sources' },
]
</script>

<template>
  <figure class="sourced">
    <figcaption class="mono">Exemple</figcaption>
    <ol class="steps" role="list">
      <li>
        <h3>La question</h3>
        <p class="q">Comment demander un nouvel accès au portail ?</p>
      </li>
      <li>
        <h3>Les passages retrouvés</h3>
        <ul class="passages" role="list"><li v-for="p in PASSAGES" :key="p.t" :class="{ hit: p.hit }">{{ p.t }} <span v-if="p.hit" class="mono">Retenu</span></li></ul>
      </li>
      <li>
        <h3>La réponse et ses sources</h3>
        <p class="answer">
          La demande se fait depuis votre profil, rubrique « Mes applications ».<sup>[1]</sup>
          Un responsable la valide ensuite.<sup>[2]</sup>
        </p>
        <ul class="sources" role="list"><li v-for="(s, i) in SOURCES" :key="s"><span class="mono">[{{ i + 1 }}]</span> {{ s }}</li></ul>
      </li>
    </ol>
    <ol class="chain" role="list" aria-label="Architecture, du document à la réponse">
      <li v-for="c in CHAIN" :key="c.n"><b>{{ c.n }}</b><span>{{ c.t }}</span></li>
    </ol>
  </figure>
</template>

<style scoped>
.sourced { margin-top: var(--f4); border: 1px solid var(--line); padding: var(--f4); color: var(--muted); line-height: 1.6; }
figcaption { font-size: 11px; letter-spacing: .18em; text-transform: uppercase; color: var(--muted); }
ol, ul { list-style: none; }
.steps > li { margin-top: var(--f4); }
h3 { font-size: 16px; font-weight: 600; color: var(--ink); margin-bottom: 8px; }
.q { display: inline-block; padding: 8px 12px; border: 1px solid var(--prime); color: var(--ink); font-weight: 600; }
.passages li { padding-left: 10px; border-left: 2px solid var(--line); margin-top: 6px; }
.passages .hit { border-left-color: var(--prime); color: var(--ink); background: color-mix(in srgb, var(--prime) 12%, transparent); }
.passages span { font-size: 11px; color: var(--prime-ink); }
.answer { color: var(--ink); }
.answer sup, .sources span { color: var(--prime-ink); }
.sources li { margin-top: 6px; font-size: 15px; }
.chain { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 22px; margin-top: var(--f5); padding-top: var(--f4); border-top: 1px solid var(--line); }
.chain li { position: relative; font-size: 13px; line-height: 1.4; }
.chain li + li::before { content: "→"; position: absolute; right: calc(100% + 5px); top: 0; color: var(--ink-dim); }
.chain b { display: block; font-size: 14px; color: var(--ink); }
@media (max-width: 700px) {
  .chain { grid-template-columns: 1fr; }
  .chain li + li::before { content: "↓"; right: auto; left: 0; top: auto; bottom: 100%; }
}
</style>
