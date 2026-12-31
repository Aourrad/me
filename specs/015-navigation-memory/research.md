# Research : 015

- **Routeur** (code de Nuxt 4.5, `router.options`) : la position par défaut est appliquée après `page:loading:end`, donc après le montage de l'accueil. `to.meta.scrollToTop === false` la désactive. Décision : le poser pour le seul retour demandé. Écarté : redéfinir `scrollBehavior`, qui toucherait Précédent/Suivant.
- **View Transitions** (même version) : l'image d'arrivée est prise sur `page:finish`, après `onMounted`. Restaurer au montage suffit pour ne jamais montrer le haut.
- **Fondu** : les styles `::view-transition-*(root)` valent aussi pour le thème et les fiches. Décision : classe sur `<html>` pendant un changement de page. Écarté : les types de transition, absents de Chrome 111 à 124.
- **Position** : `progression dans la section` plutôt que des pixels ; exacte à taille constante, proche sinon.
- **Déclencheur** : `id` ou adresse du lien, et son rang (le lien Contact existe plusieurs fois).
- **État d'historique** (`history.state`) écarté : il resterait attaché à l'entrée et rejouerait sur Suivant.
