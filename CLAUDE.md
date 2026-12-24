# Instructions projet — ÉPURE (pour Claude Code)

Landing one-page WebGL en Nuxt 4. Lis `README.md` pour la vue d'ensemble et le contrat CMS.

## Règles à respecter

- **Nuxt 4, structure `app/`** : `~` pointe vers `app/`. `server/`, `public/`, `shared/` sont à la RACINE, pas sous `app/`.
- **SSR activé** : le texte des sections doit rester dans le DOM (SEO). Ne jamais déplacer le contenu textuel dans le canvas.
- **three / lenis / atropos touchent `window`** : ne les importer/instancier QUE dans `onMounted` ou sous `<ClientOnly>`. Jamais au top-level d'un composant rendu en SSR.
- **`useExperience.ts` reste pur** : pas de dépendance Vue, pas de Lenis/SplitType dedans. Il reçoit `getProgress()` et une position souris, expose `dispose()`. Toujours appeler `dispose()` au démontage.
- **Bloom fait maison** : ne pas réintroduire la lib `postprocessing` (incompatible avec three r0.171 + casse le SSR).
- **Zéro border-radius** sur les cadres (choix de direction artistique). Exception unique : le chanfrein 45° du CTA primaire (`clip-path`).
- **Tokens** : couleurs et espacements passent par les variables CSS (`main.css`) ou la config Tailwind. Pas de hex en dur dans les composants hors cas déjà présents.
- **Accessibilité** : préserver le chemin `prefers-reduced-motion` (scroll natif, titres statiques, pas de curseur custom).
- **Perf** : ne pas augmenter `COUNT` ni le nombre de nœuds neuronaux sans mesurer. La dégradation FPS (paliers de résolution, puis neurones s'ils sont actifs) doit rester fonctionnelle.

## Commandes

```bash
npm run dev        # dev
npm run build      # build prod
npm run typecheck  # vérif TS
```

## Prochaines tâches

Voir la section « TODO pour la CLI » du README. Priorité : `BlockRenderer.vue` + extraction des cartes/steps en composants, pour brancher le CMS Laravel.
