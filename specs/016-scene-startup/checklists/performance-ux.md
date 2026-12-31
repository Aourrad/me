# Checklist des exigences : performance et UX (016)

**Usage** : qualité des exigences, pas du code. Les cases appartiennent au relecteur ; l'évaluation de l'agent est dans `reviews/2026-12-31-analyze.md`.

## Complétude
- [ ] CHK001 Le sort du motif est-il défini pour chaque fin possible (image, erreur, délai, départ) ? [Completeness, Spec §FR-005, §FR-008]
- [ ] CHK002 Le comportement d'un moteur prêt après 3 s est-il écrit ? [Completeness, Spec §FR-005]

## Clarté
- [ ] CHK003 Seuil, limite et fondu sont-ils chiffrés ? [Clarity, Spec §FR-003 à §FR-005]
- [ ] CHK004 « Même onglet » est-il défini ? [Ambiguity, Spec §Clarifications]
- [ ] CHK005 « Sobre » et « atténuées » sont-ils vérifiables ? [Measurability, Spec §US2.1, §SC-004]

## Cohérence
- [ ] CHK006 L'atténuation est-elle compatible avec « intensité conservée » ? [Consistency, Spec §FR-009]

## Couverture
- [ ] CHK007 Mouvement réduit et lecteurs d'écran sont-ils couverts ? [Coverage, Spec §FR-006, §FR-007]
- [ ] CHK008 Les conditions de mesure des performances sont-elles précisées ? [Measurability, Spec §SC-003]
