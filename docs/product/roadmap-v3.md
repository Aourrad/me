# Roadmap V3

Ordre : **007 → 011 → 008 → 009 → 010 → 012 → 013**. Si les mentions légales tardent, 008 passe avant 011 avec
un appel à l'action `mailto`.

| Lot | Spec | Taille | Dépend de | Bloqué par une information | Risque principal |
|---|---|---|---|---|---|
| 007 Stabilisation | `specs/007-stabilisation-ux-cms` | M | rien | non | Bug du footer non reproduit |
| 011 Demandes de projets | `specs/011-project-request-management` | L | 007 | mentions légales, SMTP, conservation | Données personnelles, spam |
| 008 Positionnement | `specs/008-commercial-positioning` | M | 007, 011 pour le CTA | textes, e-mail | Textes longs dans les scènes |
| 009 Services | `specs/009-digital-services` | L | 008 | prestations assumées | Pages maigres |
| 010 IA et création | `specs/010-ai-creative-services` | M | 009 | non | Scène surchargée |
| 012 Études de cas | `specs/012-project-case-studies` | M | 009, 011 | contenus, anonymisation | Confidentialité employeur |
| 013 Journal et SEO | `specs/013-journal-seo-acquisition` | S à M | 007, 009, 012 | articles | Journal vide |

Une branche par lot, `specify → clarify → plan → tasks → analyze → implement → converge`. Le détail (plan,
tâches) des lots 008 à 013 est rédigé au démarrage de chacun, sur l'état du code à ce moment-là.

## Architecture de l'information
Menu : Accueil, À propos, Services, Réalisations, Méthode, IA, Contact. Stack : section et rail, hors menu.
Parcours et Journal : navigation secondaire.

Routes : `/`, `/services`, `/services/[slug]`, `/intelligence-artificielle`, `/projets/[slug]`, `/parcours`,
`/articles`, `/contact`, `/mentions-legales`, `/confidentialite`.

Dans `app/pages/index.vue`, les sections (scroll-spy, clavier, storyline) doivent être séparées des liens du
menu. Vérifier la tenue de 7 entrées entre 761 et 1024 px.

## Évolution du CMS
| Besoin | Forme | Lot |
|---|---|---|
| Versions de contenu | colonne `pages.content_version`, table `content_revisions` | 007 |
| Demandes de projets | tables dédiées | 011 |
| Hero, footer, métadonnées | champs **facultatifs** du JSON `sections` | 008 |
| Services, FAQ de service, métadonnées | table `services` | 009 |
| Sujets IA | champs de `sections.ia` + page administrable | 010 |
| Expériences | bloc facultatif `parcours` du JSON `sections` (008, research R2) | 008 |
| Études de cas | table `case_studies` | 012 |
| Catégories et lien article ↔ service | colonnes d'`articles` | 013 |

Un champ de home nouveau et obligatoire ferait basculer tout un contenu existant sur la version embarquée : tous
les ajouts sont facultatifs, avec garde front, règles Laravel et fixtures dans le même lot.

## Critères de validation communs
`npm run typecheck`, `npm test`, `npm run build`, `npm run test:e2e`, `php artisan test` si backend. Tailles
360×640, 375×720, 390×844, 768×1024, 1024×768, 1280×720, 1440×900, 1920×1080 ; thèmes clair et sombre ;
mouvement réduit ; tactile ; clavier ; sans script ; API coupée ; contenus longs ; anciens contenus. Captures
avant et après. LCP < 2,5 s, CLS < 0,1, INP < 200 ms, 60 img/s : annoncés seulement avec la mesure.
