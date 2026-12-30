<script setup lang="ts">
/** Page de texte : barre fixe, titre, colonne de lecture, liens légaux (parcours, contact, pages légales). */
defineProps<{ kicker: string, title: string }>()
</script>

<template>
  <div class="shell">
    <div class="top-fade" aria-hidden="true" />
    <header class="bar">
      <NuxtLink class="brand mono" to="/" data-cursor="Retour">← ÉPURE</NuxtLink>
      <span class="bar-kicker mono">{{ kicker }}</span>
      <ThemeToggle />
    </header>
    <main class="wrap">
      <slot name="trail" />
      <h1 class="title">{{ title }}</h1>
      <slot />
    </main>
    <footer class="legal mono">
      <NuxtLink to="/mentions-legales">Mentions légales</NuxtLink>
      <NuxtLink to="/confidentialite">Confidentialité</NuxtLink>
    </footer>
  </div>
</template>

<style scoped>
.shell { min-height: 100vh; position: relative; display: flex; flex-direction: column; }
.top-fade {
  position: fixed; top: 0; left: 0; right: 0; height: 120px; z-index: 40; pointer-events: none;
  background: linear-gradient(to bottom, var(--bg) 0, var(--bg) 38%, transparent 100%);
}
.bar {
  position: fixed; top: 0; left: 0; right: 0; z-index: 45;
  display: flex; align-items: center; justify-content: space-between; gap: var(--f5);
  padding: var(--f4) var(--pad-x);
}
.brand { font-size: 12px; letter-spacing: .18em; text-transform: uppercase; color: var(--ink); text-decoration: none; transition: color .3s; }
.brand:hover, .brand:focus-visible { color: var(--prime-ink); }
.bar-kicker { font-size: 11px; letter-spacing: .22em; text-transform: uppercase; color: var(--ink-dim); }

.wrap { width: min(760px, 92vw); margin: 0 auto; padding: 150px 0 var(--f7); flex: 1; }
.title {
  font-family: "Space Grotesk", sans-serif; font-weight: 600; letter-spacing: -.03em; line-height: 1.05;
  font-size: clamp(32px, 5vw, 56px); color: var(--ink);
}
.wrap :slotted(p) { color: var(--muted); line-height: 1.6; }
.wrap :slotted(p + p) { margin-top: 8px; }
.wrap :slotted(.lead) { margin-top: var(--f4); font-size: clamp(16px, 1.4vw, 19px); }
.wrap :slotted(h2) { font-family: "Space Grotesk", sans-serif; font-size: 20px; font-weight: 600; color: var(--ink); margin: var(--f6) 0 8px; }
.wrap :slotted(a:where(:not(.cta, .link-2))) { color: var(--ink); text-decoration: underline; text-decoration-color: var(--prime); text-underline-offset: 4px; }

.legal {
  display: flex; flex-wrap: wrap; gap: 14px var(--f5); width: min(760px, 92vw); margin: 0 auto; padding: var(--f4) 0 var(--f5);
  border-top: 1px solid var(--line); font-size: 11px; letter-spacing: .16em; text-transform: uppercase;
}
.legal a { color: var(--muted); text-decoration: none; padding: 7px 0; }
.legal a:hover, .legal a:focus-visible { color: var(--ink); }
</style>
