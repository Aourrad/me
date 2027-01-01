/** Demande commencée (ProjectForm) : fermer ou actualiser l'onglet, depuis n'importe quelle page, demande confirmation. */
export default defineNuxtPlugin(() => {
  const draft = useState('contact-draft')
  addEventListener('beforeunload', (e) => { if (draft.value) e.preventDefault() })
})
