<script setup lang="ts">
/** Stack technique : chaque techno déplie sa description au survol / focus. */
defineProps<{ items: { k: string, d: string }[] }>()
</script>

<template>
  <div class="trust mono">
    <button v-for="(t, i) in items" :key="t.k" class="trust-i" type="button" data-enter :style="{ '--i': i + 1 }">
      <span class="trust-k">{{ t.k }}</span>
      <span class="trust-d">{{ t.d }}</span>
    </button>
  </div>
</template>

<style scoped>
.trust {
  /* row-gap large : réserve la bande où la description descend (hors flux) pour
     que l'affichage/survol ne pousse jamais la rangée suivante → aucun saut. */
  display: flex; gap: 56px var(--f6); flex-wrap: wrap; justify-content: center;
  align-items: flex-start; margin-top: var(--f6);
  /* Bande réservée sous la rangée : la description (hors flux) y descend sans
     jamais toucher le bord du panneau (overflow hidden) ni pousser quoi que ce soit. */
  padding-bottom: 3.4em;
  font-size: 12px; letter-spacing: .24em; color: var(--ink-dim);
}
/* Chaque techno = bouton qui révèle sa description au survol / focus clavier.
   <button> réinitialisé pour hériter du style mono, zéro border-radius. */
.trust-i {
  appearance: none; -webkit-appearance: none; background: none; border: 0; padding: 0; margin: 0;
  font: inherit; letter-spacing: inherit; color: inherit; cursor: pointer;
  position: relative; /* ancre la description absolue */
  display: flex; flex-direction: column; align-items: center; text-align: center;
}
.trust-i:hover, .trust-i:focus-visible { z-index: 3; } /* description au-dessus des voisines */
.trust-k { position: relative; padding-bottom: 6px; text-transform: uppercase; transition: color .3s ease; }
.trust-k::after {
  content: ""; position: absolute; left: 0; bottom: 0; width: 0; height: 1px; background: var(--prime);
  transition: width .4s cubic-bezier(.16,1,.3,1);
}
/* Description HORS FLUX (position absolue) : sa révélation n'impacte aucun autre
   élément → pas de reflow, pas de saut. Seuls opacity + léger glissement animent. */
.trust-d {
  position: absolute; top: calc(100% + 8px); left: 50%; z-index: 2; width: 26ch;
  opacity: 0; transform: translateX(-50%) translateY(-4px); pointer-events: none;
  font-size: 11px; letter-spacing: .015em; text-transform: none; line-height: 1.5;
  color: var(--muted); text-wrap: balance;
  transition: opacity .4s ease, transform .45s cubic-bezier(.16,1,.3,1);
}
.trust-i:hover .trust-k, .trust-i:focus-visible .trust-k { color: var(--prime-ink); }
.trust-i:hover .trust-k::after, .trust-i:focus-visible .trust-k::after { width: 100%; }
.trust-i:hover .trust-d, .trust-i:focus-visible .trust-d { opacity: 1; transform: translateX(-50%) translateY(0); }
.trust-i:focus-visible { outline: none; }
.trust-i:focus-visible .trust-k { outline: 1px solid var(--prime); outline-offset: 4px; }
/* Section inversée (B4) : couleurs héritées des variables du panneau
   (--panel-*, définies sur .sec-inner et thémées) → suivent l'inversion. */
.sec.inv .trust { color: var(--panel-trust); }
.sec.inv .trust-k::after { background: var(--panel-accent); }
.sec.inv .trust-i:hover .trust-k, .sec.inv .trust-i:focus-visible .trust-k { color: var(--panel-accent); }
.sec.inv .trust-d { color: var(--panel-trust-d); }
@media (prefers-reduced-motion: reduce) {
  .trust-d, .trust-k, .trust-k::after { transition: none; }
}
@media (max-width: 760px) {
  .trust { gap: var(--f5); margin-top: var(--f5); font-size: 11px; letter-spacing: .18em; }
  /* Centrée sur son bouton, la description sortait du panneau : elle prend la bande basse. */
  .trust-i { position: static; }
  .trust-d { top: auto; bottom: 0; width: min(100%, 40ch); }
}

</style>
