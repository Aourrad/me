# Revue automatique Copilot de la PR 14 — 2027-01-01

Cinq remarques, toutes confirmées dans le code puis corrigées ; chaque test ajouté échouait avant la correction.

| # | Remarque | Correction | Test |
|---|---|---|---|
| 1 | Réponse perdue puis vérification impossible : le front bloquait le renvoi que l'API aurait reconnu | `ProjectForm.vue` : une demande inchangée repart sans jeton si l'issue du dernier envoi est inconnue | `contact.spec.ts`, « réponse perdue puis vérification impossible » |
| 2 | Formulaire fermé : une demande déjà enregistrée n'était plus retrouvée | recherche avant le contrôle d'ouverture, et avant le champ piège, dont le refus aurait dit à tort « pas enregistrée » | `TurnstileTest`, « found_again_when_the_form_is_closed » |
| 3 | Deux envois simultanés : le second pouvait être refusé avant l'enregistrement du premier | verrou par `submission_id`, attente de 10 s au plus, puis 503 sans affirmer d'issue | `TurnstileTest`, « a_second_send_waits » et « waits_too_long » |
| 4 | Une clé publique de test passait en production | même contrôle que pour le secret | `TurnstileTest`, « test_keys » |
| 5 | Plan du site : article sans slug annoncé en `/articles/undefined`, `null` en erreur 500 | liste validée, sinon 503 | `seo-cms.spec.ts`, « articles illisibles » |
