<script setup lang="ts">
defineProps<{ caption?: string }>()

// Étapes de la chaîne de rendu (schéma horizontal).
const nodes = [
  { x: 20, k: 'SIGNAL', s: 'scroll 0..1', c: 'var(--prime)' },
  { x: 200, k: 'MORPH', s: '4 états', c: 'var(--iris)' },
  { x: 380, k: 'CLIMAT', s: 'couleur · turb', c: 'var(--prime-2)' },
  { x: 560, k: 'RENDU', s: '60 fps', c: 'var(--amber)' },
]
</script>

<template>
  <figure class="fig bleed">
    <div class="panel">
      <div class="hud mono"><span>SCHÉMA · CHAÎNE DE RENDU</span><span>FLOW</span></div>
      <svg viewBox="0 0 710 200" preserveAspectRatio="xMidYMid meet" class="svg">
        <defs>
          <marker id="ah" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
            <path d="M0 0 L6 3 L0 6" fill="none" stroke="var(--ink-dim)" stroke-width="1" />
          </marker>
        </defs>
        <!-- liens -->
        <g stroke="var(--ink-dim)" stroke-width="1" marker-end="url(#ah)">
          <line x1="150" y1="100" x2="196" y2="100" />
          <line x1="330" y1="100" x2="376" y2="100" />
          <line x1="510" y1="100" x2="556" y2="100" />
        </g>
        <!-- nœuds -->
        <g v-for="n in nodes" :key="n.k">
          <rect :x="n.x" y="68" width="130" height="64" fill="none" :stroke="n.c" stroke-width="1.2" />
          <text :x="n.x + 65" y="98" class="nl">{{ n.k }}</text>
          <text :x="n.x + 65" y="116" class="ns">{{ n.s }}</text>
        </g>
      </svg>
    </div>
    <figcaption v-if="caption" class="cap mono">{{ caption }}</figcaption>
  </figure>
</template>

<style scoped>
.fig { margin: var(--f6) 0; }
.panel {
  position: relative; overflow: hidden; border: 1px solid var(--line); padding: 40px 24px 24px;
  background:
    radial-gradient(120% 140% at 50% 0%, color-mix(in srgb, var(--prime) 7%, transparent), transparent 60%),
    color-mix(in srgb, var(--ink) 4%, var(--bg));
  transition: background .4s ease, border-color .3s ease;
}
.hud {
  position: absolute; top: 0; left: 0; right: 0; display: flex; justify-content: space-between;
  padding: 12px 16px; font-size: 9.5px; letter-spacing: .2em; text-transform: uppercase; color: var(--ink-dim);
}
.svg { width: 100%; height: auto; display: block; }
.nl { fill: var(--ink); font-family: "Geist Mono", monospace; font-size: 13px; font-weight: 500; letter-spacing: .06em; text-anchor: middle; }
.ns { fill: var(--ink-dim); font-family: "Geist Mono", monospace; font-size: 9px; letter-spacing: .08em; text-anchor: middle; }
.cap { margin-top: 12px; font-size: 12px; letter-spacing: .04em; color: var(--ink-dim); display: flex; gap: 10px; }
.cap::before { content: "→"; color: var(--prime-ink); }
</style>
