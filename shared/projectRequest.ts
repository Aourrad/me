/** Demandes de projets : contrat de l'API et validation par étape. Pur → testé seul, partagé app et tests. */
export type Choice = { slug: string, label: string }
export type Legal = {
  name: string, status: string, siret: string, address: string, phone: string, vat: string | null
  hostName: string, hostAddress: string, hostPhone: string
}
export type ContactForm = {
  /** Vérification exigée à l'envoi ; absente d'une API plus ancienne. */
  protection?: 'turnstile' | null
  open: boolean, retentionMonths: number, legal: Legal | null, limits: Record<string, number>
  types: Choice[], stages: Choice[], budgets: Choice[]
}

/** À changer avec le texte de /confidentialite : la version vue est enregistrée avec la demande. */
export const PRIVACY_NOTICE_VERSION = '2026-12-31'

export const NEEDS: Choice[] = [
  { slug: 'yes', label: 'Oui' }, { slug: 'no', label: 'Non' }, { slug: 'unknown', label: 'Je ne sais pas encore' },
]
export const CUSTOMER_TYPES: Choice[] = [
  { slug: 'individual', label: 'Un particulier' }, { slug: 'professional', label: 'Un professionnel ou une association' },
]
export const CONTACTS: Choice[] = [
  { slug: 'email', label: 'E-mail' }, { slug: 'phone', label: 'Téléphone' }, { slug: 'video', label: 'Visioconférence' },
]

export const emptyDraft = () => ({
  project_types: [] as string[], project_stage: '', description: '',
  objectives: '', desired_features: '', existing_url: '', budget_range: '', desired_deadline: '', hosting_required: '', maintenance_required: '',
  customer_type: '', company: '', name: '', email: '', phone: '', preferred_contact: 'email', availability: '',
})
export type Draft = ReturnType<typeof emptyDraft>
export type Field = keyof Draft
export type Errors = Partial<Record<Field, string>>

export const STEPS: { title: string, fields: Field[] }[] = [
  { title: 'Votre projet', fields: ['project_types', 'project_stage', 'description'] },
  { title: 'Votre besoin', fields: ['objectives', 'desired_features', 'existing_url', 'budget_range', 'desired_deadline', 'hosting_required', 'maintenance_required'] },
  { title: 'Vos coordonnées', fields: ['customer_type', 'company', 'name', 'email', 'phone', 'preferred_contact', 'availability'] },
]

const isChoices = (x: unknown): x is Choice[] =>
  Array.isArray(x) && x.every(c => typeof c?.slug === 'string' && typeof c?.label === 'string')

export function isContactForm(x: unknown): x is ContactForm {
  const f = x as Partial<ContactForm> | null
  return typeof f?.open === 'boolean' && typeof f.retentionMonths === 'number'
    && (f.protection == null || f.protection === 'turnstile')
    && (f.legal === null || (typeof f.legal === 'object' && typeof f.legal.name === 'string'))
    && typeof f.limits === 'object' && f.limits !== null && Object.values(f.limits).every(n => typeof n === 'number')
    && isChoices(f.types) && f.types.length > 0 && isChoices(f.stages) && f.stages.length > 0 && isChoices(f.budgets)
}

/** « exemple.fr » suffit au visiteur ; l'API exige une adresse complète. */
const fullUrl = (v: string) => (/^[a-z][a-z0-9+.-]*:/i.test(v) ? v : `https://${v}`)
const isWebUrl = (v: string) => {
  try {
    const u = new URL(fullUrl(v))
    return /^https?:$/.test(u.protocol) && u.hostname.includes('.')
  } catch { return false }
}

/** Erreurs d'une étape. Mêmes règles que StoreProjectRequest.php, qui fait foi. */
export function validateStep(step: number, d: Draft, limits: Record<string, number>): Errors {
  const errors: Errors = {}
  const check = (field: Field, ok: boolean, message: string) => { if (!ok) errors[field] = message }
  if (step === 0) {
    check('project_types', d.project_types.length > 0, 'Choisissez au moins une prestation.')
    check('project_stage', !!d.project_stage, 'Indiquez où en est votre projet.')
    check('description', d.description.trim().length >= 10, 'Décrivez votre projet en une phrase ou plus.')
  }
  if (step === 1) check('existing_url', !d.existing_url.trim() || isWebUrl(d.existing_url.trim()), 'Indiquez une adresse, par exemple exemple.fr.')
  if (step === 2) {
    const phone = d.phone.trim()
    check('customer_type', !!d.customer_type, 'Indiquez si vous êtes un particulier ou un professionnel.')
    check('name', !!d.name.trim(), 'Indiquez votre nom.')
    check('email', /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email.trim()), 'Indiquez une adresse e-mail valide, par exemple nom@exemple.fr.')
    if (phone) check('phone', /^[0-9+().\s-]{6,}$/.test(phone), 'Indiquez un numéro de téléphone valide.')
    else check('phone', d.preferred_contact !== 'phone', 'Indiquez un numéro pour être rappelé.')
  }
  for (const f of STEPS[step]!.fields) {
    const v = d[f], max = limits[f]
    if (max && typeof v === 'string' && v.length > max) errors[f] = `Ce texte est trop long (${max} caractères au plus).`
  }
  return errors
}

/** Erreurs 422 de l'API ramenées aux champs du formulaire (`project_types.0` → `project_types`). */
export function serverErrors(raw: unknown): Errors {
  const errors: Errors = {}
  const known = STEPS.flatMap(s => s.fields)
  for (const [key, messages] of Object.entries((raw as Record<string, unknown> | null) ?? {})) {
    const field = key.split('.')[0] as Field
    if (known.includes(field)) errors[field] ??= String(Array.isArray(messages) ? messages[0] : messages)
  }
  return errors
}

export const stepOf = (errors: Errors) => STEPS.findIndex(s => s.fields.some(f => errors[f]))

/** Corps envoyé : champs vides omis, société seulement pour un professionnel. */
export function toPayload(d: Draft): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(d)) {
    const v = typeof value === 'string' ? value.trim() : value
    if (v.length && !(key === 'company' && d.customer_type !== 'professional')) out[key] = v
  }
  if (typeof out.existing_url === 'string') out.existing_url = fullUrl(out.existing_url)
  return out
}
