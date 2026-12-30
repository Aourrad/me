<script setup lang="ts">
/** Champ texte : libellé, aide et erreur reliés au contrôle. */
defineOptions({ inheritAttrs: false })
defineProps<{ name: string, label: string, error?: string, hint?: string, required?: boolean, rows?: number }>()
const model = defineModel<string>({ required: true })
</script>

<template>
  <div class="field" :data-invalid="error ? '' : undefined">
    <label :for="`f-${name}`">{{ label }}<span v-if="!required" class="opt"> (facultatif)</span></label>
    <p v-if="hint" :id="`h-${name}`" class="hint">{{ hint }}</p>
    <component
      :is="rows ? 'textarea' : 'input'"
      :id="`f-${name}`" :name="name" :rows="rows" :value="model" v-bind="$attrs"
      :aria-required="required || undefined" :aria-invalid="error ? true : undefined"
      :aria-describedby="[error && `e-${name}`, hint && `h-${name}`].filter(Boolean).join(' ') || undefined"
      @input="model = ($event.target as HTMLInputElement).value"
    />
    <p v-if="error" :id="`e-${name}`" class="error">{{ error }}</p>
  </div>
</template>

<style scoped>
.field { display: flex; flex-direction: column; gap: 8px; }
label { color: var(--ink); font-weight: 500; }
.opt, .hint { color: var(--muted); font-weight: 400; font-size: 14px; }
/* 16px : en dessous, iOS zoome à la saisie. */
input, textarea {
  width: 100%; padding: 12px 14px; font: inherit; font-size: 16px; color: var(--ink); border-radius: 0; appearance: none;
  background: color-mix(in srgb, var(--ink) 4%, var(--bg)); border: 1px solid var(--ink-dim);
}
textarea { resize: vertical; line-height: 1.6; }
input:focus-visible, textarea:focus-visible { outline: 2px solid var(--prime-ink); outline-offset: 1px; }
[aria-invalid] { border: 2px solid var(--amber); }
.error { color: var(--ink); font-size: 14px; border-left: 3px solid var(--amber); padding-left: 10px; }
</style>
