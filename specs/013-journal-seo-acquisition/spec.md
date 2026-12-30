# Feature Specification: Journal et référencement

**Feature Branch**: `013-journal-seo-acquisition` · **Created**: 2026-12-29 · **Status**: Brouillon

**Input**: mission ÉPURE V3, section 11.

## User Scenarios & Testing *(mandatory)*
1. **US1 (P1)** Le Journal revient dans la navigation secondaire quand au moins un article réel est publié.
2. **US2 (P2)** Articles classés par catégorie, liés à un service et à un projet.
3. **US3 (P2)** Métadonnées propres à chaque service et article.

## Requirements *(mandatory)*
- **FR-001**: Dépend des corrections d'accès au CMS du lot 007.
- **FR-002**: Articles de démonstration hors production et hors plan du site.
- **FR-003**: Structure prête pour le français et l'anglais, sans traduction imposée.
- **FR-004**: Brouillons et articles à date future invisibles (règle `published` existante).

## Clarifications
### Session 2026-12-30
Tranché par le dépôt (roadmap, stratégie éditoriale, lots 009 et 012) :
- Catégories : liste fixe de la stratégie éditoriale ; obligatoire à la publication.
- Lien vers un service : obligatoire à la publication (prestation ou « Intelligence artificielle ») ; lien vers une étude de cas : facultatif.
  Une prestation dépubliée laisse un lien vers `/services` ; une étude dépubliée ne donne aucun lien.
- Publication : date et résumé obligatoires aussi ; sans eux l'article resterait invisible ou sans description.
- « Navigation secondaire » : colonne « Navigation » du pied de page de l'accueil, à côté de Parcours. Le menu principal ne change pas.
- « Article réel » : article publié renvoyé par l'API. La démonstration ne sert qu'en développement sans API (`nuxt dev`).
- FR/EN : colonne `locale` (`fr`), reprise dans `inLanguage` ; ni sélecteur ni route traduite.
- Auteur par défaut : Amirouche Ourrad (données structurées : `Person`).
- Mesure : `article-consulte`, propriété `categorie` prise dans la liste fixe.
- En attente de l'utilisateur : les premiers articles. Aucun n'est rédigé à sa place.

## Success Criteria *(mandatory)*
Chaque article publié a titre, description, canonique, fil d'Ariane et au moins un lien interne vers un service.

## À obtenir
Premiers articles rédigés.
