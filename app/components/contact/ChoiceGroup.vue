<script setup lang="ts">
/** Groupe de choix natif (cases ou boutons radio) : clavier et lecteurs d'écran sans code. */
import type { Choice } from '~~/shared/projectRequest'

defineProps<{ name: string, legend: string, choices: Choice[], error?: string, hint?: string, required?: boolean, multiple?: boolean }>()
const model = defineModel<string | string[]>({ required: true })
</script>

<template>
  <fieldset class="group" :data-invalid="error ? '' : undefined" :aria-describedby="error ? `e-${name}` : undefined">
    <legend>{{ legend }}<span v-if="!required" class="opt"> (facultatif)</span></legend>
    <p v-if="hint" class="opt">{{ hint }}</p>
    <div class="choices">
      <label v-for="c in choices" :key="c.slug">
        <input v-model="model" :type="multiple ? 'checkbox' : 'radio'" :name="name" :value="c.slug">
        <span>{{ c.label }}</span>
      </label>
    </div>
    <p v-if="error" :id="`e-${name}`" class="error">{{ error }}</p>
  </fieldset>
</template>

<style scoped>
.group { border: 0; min-width: 0; }
legend { color: var(--ink); font-weight: 500; margin-bottom: 8px; }
.opt { color: var(--muted); font-weight: 400; font-size: 14px; }
.choices { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 230px), 1fr)); gap: 8px; margin-top: 4px; }
.choices label {
  display: flex; align-items: center; gap: 12px; padding: 12px 14px; color: var(--ink);
  border: 1px solid var(--line); background: color-mix(in srgb, var(--ink) 4%, var(--bg));
}
.choices label:hover { border-color: var(--ink-dim); }
.choices label:has(:checked) { border-color: var(--prime-ink); }
.choices label:has(:focus-visible) { outline: 2px solid var(--prime-ink); outline-offset: 1px; }
input { width: 18px; height: 18px; flex: none; accent-color: var(--prime-ink); outline: none; }
.error { color: var(--ink); font-size: 14px; border-left: 3px solid var(--amber); padding-left: 10px; margin-top: 8px; }
</style>
