<script setup lang="ts">
/** Vérification anti-robots de Cloudflare. Montée à la relecture seulement : c'est elle qui charge le script tiers. */
const props = defineProps<{ siteKey: string }>()
/** Jeton à usage unique, vide tant que rien n'est vérifié. */
const token = defineModel<string>({ required: true })

type Turnstile = { render: (el: HTMLElement, options: Record<string, unknown>) => string, reset: (id: string) => void, remove: (id: string) => void }
const turnstile = () => (window as { turnstile?: Turnstile }).turnstile
const SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'

const box = ref<HTMLElement | null>(null)
const failed = ref(false)
let widget: string | undefined
let script: HTMLScriptElement | null = null
let timer = 0

const set = (value: string, ko = false) => { token.value = value; failed.value = ko }
function fail() {
  clearTimeout(timer)
  script?.remove() // un script resté dans la page ne serait pas redemandé
  set('', true)
}
function render() {
  clearTimeout(timer)
  if (!turnstile()) return fail() // script remplacé par un bloqueur de contenu
  if (!box.value || widget) return
  widget = turnstile()!.render(box.value, {
    'sitekey': props.siteKey, 'action': 'project-request', 'language': 'fr', 'size': 'flexible',
    'theme': document.documentElement.dataset.theme === 'light' ? 'light' : 'dark',
    'response-field': false,
    'callback': (value: string) => set(value),
    'expired-callback': () => set(''),
    'timeout-callback': () => set(''),
    'error-callback': () => { set('', true); return true },
    'unsupported-callback': () => set('', true),
  })
}
function start() {
  set('')
  if (widget) return turnstile()?.reset(widget)
  if (turnstile()) return render()
  script = document.head.appendChild(Object.assign(document.createElement('script'), { src: SRC, async: true, onload: render, onerror: fail }))
  timer = window.setTimeout(fail, 10000)
}

onMounted(start)
onBeforeUnmount(() => {
  clearTimeout(timer)
  token.value = ''
  if (widget) turnstile()?.remove(widget)
  else script?.remove()
})
/** Après un envoi refusé, le jeton a servi. */
defineExpose({ restart: start })
</script>

<template>
  <div class="check">
    <div ref="box" />
    <p role="status">
      {{ failed ? 'La vérification anti-robots n’a pas pu se faire.' : token ? 'Vérification anti-robots réussie.' : 'Vérification anti-robots en cours…' }}
    </p>
    <button v-if="failed" type="button" class="link-2 mono" @click="start">Relancer la vérification</button>
  </div>
</template>

<style scoped>
.check { display: grid; gap: 8px; justify-items: start; }
.check > div { width: 100%; }
p { color: var(--muted); line-height: 1.6; }
button { border: 0; font-family: inherit; }
</style>
