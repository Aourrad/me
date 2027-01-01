<script setup lang="ts">
/**
 * Demande de projet : 3 étapes, récapitulatif, envoi. La saisie reste en mémoire (jamais dans le
 * navigateur ni dans l'adresse) et n'est effacée qu'après l'enregistrement confirmé par l'API.
 */
import {
  CONTACTS, CUSTOMER_TYPES, NEEDS, PRIVACY_NOTICE_VERSION, STEPS,
  emptyDraft, serverErrors, stepOf, toPayload, validateStep,
  type Choice, type ContactForm, type Errors, type Field,
} from '~~/shared/projectRequest'

const props = defineProps<{ form: ContactForm }>()
const RECAP = STEPS.length

// Saisie gardée d'une page à l'autre, en mémoire, de la première frappe à l'enregistrement ; jamais remplie au serveur.
const kept = useState<{ draft: ReturnType<typeof emptyDraft>, step: number, submissionId: string, lastSent: string } | null>('contact-draft', () => null)
const draft = reactive(kept.value?.draft ?? emptyDraft())
const preset = useRoute().query.type
if (!draft.project_types.length && props.form.types.some(t => t.slug === preset)) draft.project_types = [preset as string]

const step = ref(kept.value?.step ?? 0)
const errors = ref<Errors>({})
const failure = ref('')
const sending = ref(false)
const reference = ref('')
const website = ref('') // champ piège ; `name` neutre, sinon un gestionnaire de profils le remplit
// Avant le montage, un envoi natif mettrait la saisie dans l'adresse : tout est désactivé.
const ready = ref(false)
const root = ref<HTMLElement | null>(null)
const api = resolveApiBase()
const siteKey = props.form.protection ? useRuntimeConfig().public.turnstileSiteKey : ''
const token = ref('')
const check = ref<{ restart: () => void } | null>(null)
let submissionId = kept.value?.submissionId ?? ''
let lastSent = kept.value?.lastSent ?? ''
let unsure = !!lastSent // dernier envoi sans réponse claire, ou page quittée depuis : la demande est peut-être enregistrée
let shownAt = 0
let started = !!kept.value

onMounted(() => {
  ready.value = true
  trackEvent('formulaire-ouvert')
})
const keep = () => { kept.value = { draft: { ...toRaw(draft) }, step: step.value, submissionId, lastSent } }
onBeforeUnmount(() => { if (kept.value) keep() })

function onFirstInput() {
  if (started) return
  started = true
  keep()
  trackEvent('formulaire-debut')
}

const title = computed(() => STEPS[step.value]?.title ?? 'Relire et envoyer')

async function show(to: number) {
  step.value = to
  shownAt = performance.now()
  await nextTick()
  root.value?.querySelector<HTMLElement>('[data-title]')?.focus()
}

async function showErrors(found: Errors) {
  errors.value = found
  trackEvent('formulaire-erreur', { type: 'validation' })
  await nextTick()
  root.value?.querySelector<HTMLElement>('[data-invalid] :is(input, textarea)')?.focus()
}

async function next() {
  // Un double clic ne doit pas sauter l'étape suivante, ni envoyer sans relecture.
  if (sending.value || performance.now() - shownAt < 400) return
  if (step.value === RECAP) return send()
  const found = validateStep(step.value, draft, props.form.limits)
  if (Object.keys(found).length) return showErrors(found)
  errors.value = {}
  await show(step.value + 1)
  trackEvent('formulaire-etape', { etape: String(step.value + 1) })
}

/** `crypto.randomUUID` manque hors HTTPS (essai sur téléphone par le réseau local). */
const newId = () => '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, c =>
  (+c ^ (crypto.getRandomValues(new Uint8Array(1))[0]! & (15 >> (+c / 4)))).toString(16))

const FAILURES: Record<string, string> = {
  'blocked': 'L’envoi a été bloqué par la protection contre les robots, parfois à cause d’un remplissage automatique. Votre saisie est conservée : réessayez, ou écrivez-moi.',
  'verification': 'La vérification anti-robots a expiré ou a échoué : votre demande n’est pas partie. Votre saisie est conservée : attendez la nouvelle vérification et réessayez, ou écrivez-moi.',
  'verification-unavailable': 'La vérification anti-robots est indisponible : votre demande n’est pas partie. Votre saisie est conservée : réessayez dans un instant, ou écrivez-moi.',
}

async function send() {
  failure.value = ''
  const content = toPayload(draft)
  const again = JSON.stringify(content) === lastSent
  // L'API retrouve une demande déjà enregistrée sans nouveau jeton ; sinon elle refuse, et le dit.
  if (siteKey && !token.value && !(again && unsure)) {
    await nextTick() // même message deux fois : il doit être annoncé deux fois
    failure.value = 'La vérification anti-robots n’est pas terminée. Votre saisie est conservée : attendez un instant, relancez-la, ou écrivez-moi.'
    return
  }
  sending.value = true
  // Même contenu : même identifiant, donc pas de doublon. Contenu corrigé après un échec : nouvelle demande,
  // sinon l'API répondrait avec l'ancienne, peut-être enregistrée malgré l'échec affiché.
  if (!again) {
    lastSent = JSON.stringify(content)
    submissionId = newId()
  }
  try {
    const res = await $fetch<{ reference: string }>(`${api}/api/v1/project-requests`, {
      method: 'POST',
      retry: 0,
      signal: AbortSignal.timeout(15000),
      body: {
        ...content, submission_id: submissionId, website: website.value,
        verification: token.value || undefined, privacy_notice_version: PRIVACY_NOTICE_VERSION,
      },
    })
    if (typeof res?.reference !== 'string') throw new Error('réponse illisible')
    trackEvent('formulaire-envoye', { categorie: draft.project_types.join(',') })
    reference.value = res.reference
    kept.value = null // même si le visiteur a déjà quitté la page
    Object.assign(draft, emptyDraft())
    await nextTick()
    root.value?.querySelector<HTMLElement>('[data-title]')?.focus()
  }
  catch (err) {
    const { statusCode, data } = err as { statusCode?: number, data?: { errors?: unknown, code?: string } }
    check.value?.restart()
    const known = FAILURES[data?.code ?? '']
    if (statusCode !== 429) unsure = statusCode !== 422 && !known // 429 : rien de nouveau sur l'envoi précédent
    const found = statusCode === 422 ? serverErrors(data?.errors) : {}
    const at = stepOf(found)
    if (at >= 0) {
      await show(at)
      await showErrors(found)
      return
    }
    if (data?.code === 'blocked') website.value = ''
    trackEvent('formulaire-erreur', { type: statusCode === 429 ? 'limite' : known ? 'robots' : 'envoi' })
    failure.value = statusCode === 429
      ? 'Trop de demandes ont été envoyées récemment. Votre saisie est conservée : réessayez plus tard, ou écrivez-moi.'
      : known ?? 'L’envoi n’a pas abouti. Votre saisie est conservée : réessayez, ou écrivez-moi.'
  }
  finally {
    sending.value = false
  }
}

const labels: Record<Field, string> = {
  project_types: 'Prestations', project_stage: 'État du projet', description: 'Description',
  objectives: 'Objectifs', desired_features: 'Fonctionnalités', existing_url: 'Site existant', budget_range: 'Budget',
  desired_deadline: 'Échéance', hosting_required: 'Hébergement', maintenance_required: 'Maintenance',
  customer_type: 'Vous êtes', company: 'Structure', name: 'Nom', email: 'E-mail', phone: 'Téléphone',
  preferred_contact: 'Contact préféré', availability: 'Disponibilités',
}
const choices: Partial<Record<Field, Choice[]>> = {
  project_types: props.form.types, project_stage: props.form.stages, budget_range: props.form.budgets,
  hosting_required: NEEDS, maintenance_required: NEEDS, customer_type: CUSTOMER_TYPES, preferred_contact: CONTACTS,
}
/** Ce qui sera réellement envoyé, avec les libellés vus par le visiteur. */
const recap = computed(() => {
  const sent = toPayload(draft)
  return STEPS.map(s => ({
    title: s.title,
    rows: s.fields.filter(f => sent[f] !== undefined).map(f => ({
      label: labels[f],
      value: [sent[f]].flat().map(v => choices[f]?.find(c => c.slug === v)?.label ?? String(v)).join(', '),
    })),
  }))
})
</script>

<template>
  <div ref="root" class="form">
    <section v-if="reference" class="done">
      <h2 data-title tabindex="-1">Votre demande est enregistrée</h2>
      <p>Référence : <strong class="mono" data-reference>{{ reference }}</strong></p>
      <p>Notez-la si vous souhaitez m’écrire au sujet de cette demande : <a :href="`mailto:${profile.email}`">{{ profile.email }}</a>.</p>
    </section>

    <form v-else novalidate @submit.prevent="next" @input.once="onFirstInput">
      <fieldset class="all" :disabled="!ready">
        <p class="progress mono">{{ step < RECAP ? `Étape ${step + 1} sur ${RECAP}` : 'Récapitulatif' }}</p>
        <h2 data-title tabindex="-1">{{ title }}</h2>

        <div v-if="step === 0" class="fields">
          <ChoiceGroup v-model="draft.project_types" name="project_types" legend="De quoi avez-vous besoin ?" hint="Plusieurs réponses possibles." :choices="form.types" :error="errors.project_types" multiple required />
          <ChoiceGroup v-model="draft.project_stage" name="project_stage" legend="Où en êtes-vous ?" :choices="form.stages" :error="errors.project_stage" required />
          <FormField v-model="draft.description" name="description" label="Décrivez votre projet" hint="Une idée en quelques phrases suffit, sans vocabulaire technique." :rows="6" :error="errors.description" required />
        </div>

        <div v-else-if="step === 1" class="fields">
          <p class="intro">Tout est facultatif ici : passez à la suite si vous ne savez pas encore.</p>
          <FormField v-model="draft.objectives" name="objectives" label="Qu’attendez-vous de ce projet ?" :rows="3" :error="errors.objectives" />
          <FormField v-model="draft.desired_features" name="desired_features" label="Que doit-on pouvoir y faire ?" :rows="3" :error="errors.desired_features" />
          <FormField v-model="draft.existing_url" name="existing_url" label="Adresse de votre site actuel" inputmode="url" autocomplete="url" :error="errors.existing_url" />
          <ChoiceGroup v-if="form.budgets.length" v-model="draft.budget_range" name="budget_range" legend="Votre budget" :choices="form.budgets" :error="errors.budget_range" />
          <FormField v-model="draft.desired_deadline" name="desired_deadline" label="Une date ou une période visée" :error="errors.desired_deadline" />
          <ChoiceGroup v-model="draft.hosting_required" name="hosting_required" legend="Faut-il prévoir l’hébergement ?" :choices="NEEDS" :error="errors.hosting_required" />
          <ChoiceGroup v-model="draft.maintenance_required" name="maintenance_required" legend="Faut-il prévoir la maintenance ?" :choices="NEEDS" :error="errors.maintenance_required" />
        </div>

        <div v-else-if="step === 2" class="fields">
          <ChoiceGroup v-model="draft.customer_type" name="customer_type" legend="Vous êtes" :choices="CUSTOMER_TYPES" :error="errors.customer_type" required />
          <FormField v-if="draft.customer_type === 'professional'" v-model="draft.company" name="company" label="Nom de votre structure" autocomplete="organization" :error="errors.company" />
          <FormField v-model="draft.name" name="name" label="Votre nom" autocomplete="name" :error="errors.name" required />
          <FormField v-model="draft.email" name="email" label="Votre e-mail" type="email" autocomplete="email" :error="errors.email" required />
          <ChoiceGroup v-model="draft.preferred_contact" name="preferred_contact" legend="Comment préférez-vous échanger ?" :choices="CONTACTS" :error="errors.preferred_contact" required />
          <FormField v-model="draft.phone" name="phone" label="Votre téléphone" type="tel" autocomplete="tel" :required="draft.preferred_contact === 'phone'" :error="errors.phone" />
          <FormField v-model="draft.availability" name="availability" label="Vos disponibilités" :error="errors.availability" />
        </div>

        <div v-else class="fields">
          <section v-for="(part, i) in recap" :key="part.title" class="part">
            <h3>{{ part.title }}</h3>
            <button type="button" class="link-2 mono" :aria-label="`Modifier : ${part.title}`" :disabled="sending" @click="show(i)">Modifier</button>
            <dl v-if="part.rows.length">
              <div v-for="r in part.rows" :key="r.label"><dt>{{ r.label }}</dt><dd>{{ r.value }}</dd></div>
            </dl>
            <p v-else>Rien de précisé.</p>
          </section>
          <p class="notice">
            Ces informations servent uniquement à étudier votre demande et à vous répondre. Elles sont effacées après
            {{ form.retentionMonths }} mois sans activité, sauf si le projet se fait.
            <NuxtLink to="/confidentialite" target="_blank">Vos données et vos droits (nouvel onglet)</NuxtLink>
          </p>
          <TurnstileCheck v-if="siteKey" ref="check" v-model="token" :site-key="siteKey" />
        </div>

        <div class="trap" aria-hidden="true">
          <label>Ne pas remplir <input v-model="website" type="text" name="contact_ref" tabindex="-1" autocomplete="off"></label>
        </div>

        <p v-if="failure" class="failure" role="alert">
          {{ failure }} <a :href="`mailto:${profile.email}`">{{ profile.email }}</a>
        </p>

        <div class="actions">
          <button v-if="step > 0" type="button" class="link-2 mono" :disabled="sending" @click="show(step - 1)">Retour</button>
          <button type="submit" class="cta" :aria-disabled="sending || undefined">
            {{ sending ? 'Envoi en cours…' : step === RECAP ? 'Envoyer ma demande' : step === RECAP - 1 ? 'Relire ma demande' : 'Continuer' }}
          </button>
        </div>
      </fieldset>
    </form>
  </div>
</template>

<style scoped>
.form { margin-top: var(--f6); }
.all { border: 0; min-width: 0; }
.progress { font-size: 11px; letter-spacing: .18em; text-transform: uppercase; color: var(--prime-ink); }
/* Sous la barre fixe quand le focus y fait défiler. */
h2 { font-size: clamp(24px, 3vw, 32px); font-weight: 600; letter-spacing: -.02em; color: var(--ink); margin-top: 6px; scroll-margin-top: 120px; }
h2:focus { outline: none; }
.fields { display: flex; flex-direction: column; gap: var(--f5); margin-top: var(--f5); }
.fields :deep(input), .fields :deep(textarea) { scroll-margin: 160px 0 var(--f7); }
.intro, .notice, .part p, .done p { color: var(--muted); line-height: 1.6; }
.done p { margin-top: 12px; }
.part { display: grid; grid-template-columns: 1fr auto; gap: 8px var(--f4); align-items: baseline; border-top: 1px solid var(--line); padding-top: var(--f4); }
.part h3 { font-size: 18px; font-weight: 600; color: var(--ink); }
.part dl, .part p { grid-column: 1 / -1; }
.part dl > div { display: grid; grid-template-columns: minmax(110px, 1fr) 3fr; gap: 4px var(--f4); padding: 6px 0; }
dt { color: var(--muted); }
dd { color: var(--ink); white-space: pre-wrap; overflow-wrap: anywhere; min-width: 0; }
.notice a, .failure a, .done a { color: var(--ink); text-decoration: underline; text-decoration-color: var(--prime); text-underline-offset: 4px; }
.failure { margin-top: var(--f5); color: var(--ink); border-left: 3px solid var(--amber); padding-left: 14px; line-height: 1.6; }
.actions { display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-end; gap: var(--f4) var(--f5); margin-top: var(--f6); }
.actions .link-2 { margin-right: auto; }
button { border: 0; font-family: inherit; }
.trap { position: absolute; left: -9999px; }
@media (max-width: 520px) { .part dl > div { grid-template-columns: 1fr; } }
</style>
