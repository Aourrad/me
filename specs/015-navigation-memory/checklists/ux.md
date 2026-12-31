# Checklist des exigences : UX (015)

**Usage** : qualité des exigences, pas du code. Les cases appartiennent au relecteur ; l'évaluation de l'agent est dans `reviews/2026-12-31-analyze.md`.

## Complétude
- [ ] CHK001 Le comportement sans origine connue est-il défini ? [Completeness, Spec §US1.3]
- [ ] CHK002 L'ordre de repli (déclencheur, section, haut) est-il écrit ? [Completeness, Spec §FR-005]
- [ ] CHK003 Le sort du focus est-il défini quand le déclencheur a disparu ? [Completeness, Spec §FR-007]

## Clarté
- [ ] CHK004 L'écart de position toléré est-il chiffré ? [Clarity, Spec §FR-004]
- [ ] CHK005 La durée et le décalage de la transition sont-ils bornés ? [Clarity, Spec §FR-009]
- [ ] CHK006 « Le visiteur agit » est-il assez précis ? [Ambiguity, Spec §FR-006]

## Cohérence
- [ ] CHK007 La priorité entre ancre, Précédent et origine est-elle sans conflit ? [Consistency, Spec §FR-008]
- [ ] CHK008 La conservation du brouillon est-elle compatible avec « aucune donnée saisie stockée » ? [Consistency, Spec §FR-002, §FR-010]

## Couverture
- [ ] CHK009 Mouvement réduit et navigateurs sans View Transitions sont-ils couverts ? [Coverage, Spec §US2.3, §Clarifications]
- [ ] CHK010 Navigation annulée et double clic sont-ils cités ? [Coverage, Spec §Edge Cases]
