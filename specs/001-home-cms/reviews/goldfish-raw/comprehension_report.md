# Étape 6 — Test de compréhension (egm-comprehension)

Cible : `docs/designs/home-cms.md`, lignes 1 à 421, lu seul, sans autre contexte ni norme de
document. Date : 2026-12-18. Bilan : 0 Blocker, 6 Major, 6 Nit.

**What this proposes**

Le texte de la home Nuxt passe dans une route dédiée `GET /api/v1/home`, servie par Laravel. Le
contenu est stocké dans une nouvelle colonne JSON `sections`, sur la ligne `slug=home` de la table
`pages`. On l'édite dans une page Filament à champs fixes : un onglet par section, des Repeaters
avec des bornes. La structure de la page reste dans le code : ordre, ids, réglages WebGL, nav. Une
garde TypeScript partagée (`isHomeContent`) et une fixture JSON unique définissent le contrat.
Des tests Vitest et PHPUnit le vérifient, et une nouvelle CI GitHub Actions les lance. Si l'API
échoue, met plus de 1500 ms ou renvoie un contenu invalide, la page affiche tout le contenu
embarqué (tout ou rien). Un indicateur `cms` / `fallback` / `static` et un colophon dans le
footer rendent cette architecture visible pour les recruteurs.

**How the existing system works, per this document**

Aujourd'hui, tout le contenu de la home est écrit en dur dans `app/pages/index.vue`. Les ids et
l'ordre des sections pilotent la storyline WebGL (`STORY`), le décalage du canvas (`SHIFT`),
l'atterrissage de la nav (`LAND`), `navLinks` et le sticky de Stack. `backend/` contient déjà un
modèle `Page`, une route `pages/{slug}` et un formulaire Filament à `Builder`. Ils suivent un
ancien contrat à blocs (« ÉPURE — Studio ») que la home n'utilise pas. Le composable
`useCmsPage` n'est appelé nulle part. Les articles passent déjà par un chemin CMS
(`useArticle`). Il n'y a ni tests côté backend ni CI.

Toutes les sections ont pu être paraphrasées : aucun Blocker pour absence de paraphrase.

## Constats

1. **Major : contrat incomplet pour `ia.hub` et `ia.nodes`** (l. 210-211). Aucune borne pour
   `k`, `h`, `p`. Pour les `tags` des nœuds : ni nombre ni longueur.
2. **Major : le sens des champs du contrat n'est jamais donné** (l. 187-190, 203-213). `k`, `h`,
   `p`, `b`, `d`, `hub` ne sont pas définis, alors que le contrat doit être respecté par un
   autre backend.
3. **Major : lien flou entre `methode.steps[].b` (CMS) et les noms d'étapes du HUD (code)**
   (l. 188). On ne sait pas si `b` est le nom de l'étape, ni si les deux peuvent se contredire.
4. **Major : comportement côté client non décrit, « log serveur » vrai seulement en SSR**
   (l. 63, 130, 265-273). En navigation client vers `/`, le `console.warn` part dans la console
   du navigateur.
5. **Major : base qui déclenche `static` ambiguë** (l. 135-138, 174, 265-267). La « base interne »
   n'est pas nommée. Le cas où une seule des deux bases est vide n'est pas décrit.
6. **Major : tension entre le problème et la solution sur le « code mort »** (l. 33-37, 68-71,
   244-248, 405-411). Le problème cite le code mort comme défaut, mais la solution le garde
   sans expliquer en quoi la documentation suffit.
7. **Nit : `STORY`, `SHIFT`, `LAND` utilisés avant d'être expliqués** (l. 55, expliqués
   l. 334-335).
8. **Nit : termes propres au projet non définis** (« atterrissage de la nav », kicker, `align`,
   `invert`, HUD, `AiOrchestra`, `/speckit-plan`, « revue Goldfish »).
9. **Nit : le principe V n'est pas résumé.** Ambiguïté l. 302 : est-ce le principe ou la
   constitution qui passe en 1.1.0 ?
10. **Nit : la raison des deux copies JSON n'est pas donnée** (l. 158-162, 291).
11. **Nit : en repli, le colophon peut dire le contraire de la réalité** (l. 92-94, 276-279).
12. **Nit : mécanismes flous.** Qui active `?debug` et d'où vient `reason` côté client. Qui fait
    respecter le texte brut. Un 404 est-il mis en cache. Le seeder déclenche-t-il l'écouteur
    `saved`.

Limite déclarée par le reviewer : lecture de lisibilité seulement, sans vérification du code.
