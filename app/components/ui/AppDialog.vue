<script setup lang="ts">
/**
 * Fenêtre modale commune : `<dialog>` natif (focus contenu, Échap, arrière-plan inerte).
 * La page fournit `syncLock` pour figer son défilement tant qu'une fenêtre est ouverte.
 */
// `readable` : sans script, le contenu reste lisible dans la page.
defineProps<{ label: string, readable?: boolean }>()
const emit = defineEmits<{ close: [] }>()
const el = ref<HTMLDialogElement | null>(null)
const box = ref<HTMLElement | null>(null)
const syncLock = inject<() => void>('syncLock', () => {})

function open() {
  if (!el.value || el.value.open) return
  el.value.showModal()
  syncLock()
}
// Verrou levé tout de suite (l'événement `close` est différé) : un lien peut suivre.
const close = () => { el.value?.close(); syncLock() }
// Fermer sur le fond seulement si l'appui y a aussi commencé (sinon : sélection de texte).
const pressed = shallowRef<EventTarget | null>(null)
function onClose() { syncLock(); emit('close') }
onBeforeUnmount(() => { el.value?.close(); syncLock() })
defineExpose({ open, close, box })
</script>

<template>
  <!-- Clic sur le fond : la cible est le dialog lui-même, jamais son contenu. -->
  <dialog ref="el" class="modal" :aria-label="label" data-lenis-prevent @close="onClose" @pointerdown="pressed = $event.target" @click="$event.target === el && pressed === el && close()" :class="{ readable }">
    <div ref="box" class="modal-box">
      <button class="modal-x mono" type="button" data-cursor="Fermer" @click="close">Fermer ✕</button>
      <slot />
    </div>
  </dialog>
</template>

<style scoped>
.modal {
  width: min(880px, calc(100vw - 24px)); max-width: none; max-height: calc(100vh - 24px); max-height: calc(100dvh - 24px);
  margin: auto; padding: 0; overflow: hidden; border: 1px solid var(--line); background: var(--bg); color: var(--ink);
  text-align: left; overscroll-behavior: contain;
}
.modal[open] { display: flex; }
.modal::backdrop { background: color-mix(in srgb, var(--bg) 72%, transparent); backdrop-filter: blur(6px); }
.modal-box { display: flex; flex-direction: column; min-height: 0; width: 100%; padding: var(--f4); background: var(--bg); }
.modal-x {
  align-self: flex-end; flex: none; font-size: 11px; letter-spacing: .14em; text-transform: uppercase;
  color: var(--ink); background: none; border: 1px solid var(--line); padding: 8px 12px; cursor: pointer;
}
.modal-x:focus-visible { outline: 1px solid var(--prime); outline-offset: 3px; }
@media (prefers-reduced-motion: no-preference) {
  .modal[open] { animation: modalIn var(--dur-normal) var(--ease-out); }
  @keyframes modalIn { from { opacity: 0; translate: 0 16px; } }
}
/* Sans script, les fenêtres ne s'ouvrent pas : leur texte reste dans la page. */
@media (scripting: none) {
  .modal.readable { display: flex; position: static; width: 100%; max-height: none; margin-top: var(--f5); }
  .modal-x { display: none; }
}
</style>
