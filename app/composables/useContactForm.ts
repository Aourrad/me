import { isContactForm, type ContactForm } from '~~/shared/projectRequest'

/** Réglages du formulaire et identité légale ; `null` sans API, en panne ou illisible (→ lien e-mail). */
export function useContactForm() {
  const api = resolveArticleApi()
  return useAsyncData<ContactForm | null>('contact-form', async () => {
    if (api === null) return null
    const data = await $fetch<unknown>(`${api}/api/v1/project-requests/form`, { signal: AbortSignal.timeout(3000), retry: 0 }).catch(() => null)
    return isContactForm(data) ? data : null
  })
}
