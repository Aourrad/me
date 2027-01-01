# Feature Specification: Offre grand public et référencement

**Feature Branch**: `018-offer-seo` · **Created**: 2026-12-31 · **Status**: Validée (délégation)

**Input**: feuille de route V4, lot 018.

## User Scenarios & Testing *(mandatory)*

### US1 — Se reconnaître dès la recherche et l'arrivée (P1)
Un particulier ou un indépendant lit « full stack, DevOps et architecture logicielle » dans un moteur de recherche et croit que le site ne s'adresse pas à lui.
**Test indépendant** : lire le titre et la description de la page, puis le premier écran.
1. **Given** un résultat de recherche ou un lien partagé, **Then** le titre dit ce qui est proposé et la description nomme particuliers, indépendants et projets personnels.
2. **Given** le premier écran, **Then** ces publics sont nommés et les bénéfices viennent avant les techniques.
3. **Given** un recruteur, **Then** le métier exact reste lisible dans le résumé, le parcours et les données structurées.

### US2 — Des prestations prêtes à relire (P2)
**Test indépendant** : ouvrir les trois brouillons dans l'administration.
1. **Given** application mobile, boutique en ligne et identité visuelle, **Then** les textes sont relus, sans promesse que la page ne détaille pas, et restent des brouillons.

### US3 — Cinq articles prêts à relire (P2)
**Test indépendant** : charger les brouillons, vérifier l'administration et le site public.
1. **Given** le chargement demandé par le propriétaire, **Then** cinq brouillons apparaissent, chacun relié à une prestation publiée.
2. **Given** ces brouillons, **Then** rien n'est visible sur le site public ni dans le plan du site.
3. **Given** un brouillon déjà chargé puis retouché, **When** le chargement est relancé, **Then** la retouche est conservée.
4. **Given** un brouillon, **Then** il ne lui manque que la date pour pouvoir être publié.

### Edge Cases
Contenu d'accueil déjà modifié en base ; article du même nom déjà présent ; titre coupé dans les résultats de recherche ; accueil affiché sur 360 px.

## Requirements *(mandatory)*
- **FR-001** Titre de l'accueil : 60 caractères au plus. Description : 160 au plus. Aucun jargon.
- **FR-002** L'introduction et le repère du premier écran nomment les publics et les bénéfices. L'accroche « Donnons vie à votre projet numérique. » est conservée.
- **FR-003** Les trois prestations sont relues (promesse absente de l'offre détaillée, chiffre inventé, jargon) et non publiées. Les textes corrigés servent aux nouvelles installations ; ceux déjà en base ne sont pas modifiés, les différences sont listées pour le propriétaire.
- **FR-004** Cinq articles : transformer une idée en application ; site ou application ; préparer un cahier des charges ; choisir son hébergement ; que prévoir après la mise en ligne.
- **FR-005** Chaque article a catégorie, prestation publiée, résumé, description et lien vers au moins une page du site ; aucun prix, chiffre, client ou résultat inventé.
- **FR-006** Le chargement des articles est une commande explicite, qui n'écrase et ne publie rien, y compris en production.
- **FR-007** Un contenu d'accueil déjà en base ne change que sur demande, après simulation.

## Clarifications
### Session 2026-12-31
Grille d'analyse appliquée sans question posée (autorisation de la mission) ; décisions réversibles :
- Changer l'accroche ? Non : elle parle déjà de « votre projet » et a été validée. Le changement porte sur l'introduction, le repère et le référencement.
- Changer le métier « Développeur full stack & DevOps » ? Non : il sert aux recruteurs (persona P5) et à l'image de partage.
- Charger les articles automatiquement ? Non : dans l'administration du propriétaire, rien n'apparaît sans demande.
- Articles publiés avec le lot ? Non : publication interdite sans validation.

## Success Criteria *(mandatory)*
- **SC-001** Titre ≤ 60 et description ≤ 160 caractères, sans « full stack » ni « DevOps ».
- **SC-002** 5 brouillons sur 5 reliés à une prestation publiée, 0 visible publiquement.
- **SC-003** 3 prestations sur 3 toujours en brouillon.
- **SC-004** Un second chargement modifie 0 article.

## Key Entities
**Article** : celui du lot 013, inchangé.

## Assumptions
Les articles sont des propositions : le propriétaire les relit, les adapte à son expérience et choisit les dates.
