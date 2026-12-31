# Checklist des exigences : sécurité et fiabilité (014)

**Usage** : qualité des exigences, pas du code. Les cases appartiennent au relecteur ; l'évaluation de l'agent est dans `reviews/2026-12-31-analyze.md`.

## Complétude
- [ ] CHK001 Chaque motif de refus du jeton a-t-il une issue définie pour le visiteur ? [Completeness, Spec §US2.1, §FR-007]
- [ ] CHK002 Le comportement est-il défini quand la vérification est exigée mais incomplète ? [Completeness, Spec §FR-009]
- [ ] CHK003 L'information des visiteurs sur le service tiers est-elle exigée ? [Completeness, Spec §FR-011]

## Clarté
- [ ] CHK004 « Panne » est-elle distinguée de « sans CMS » ? [Clarity, Spec §FR-012, §FR-013]
- [ ] CHK005 Le délai de vérification est-il chiffré ? [Clarity, Plan §Risques]

## Cohérence
- [ ] CHK006 Le changement par rapport au repli du lot 009 est-il écrit ? [Consistency, Spec §Clarifications]
- [ ] CHK007 Le secret et la clé publique ont-ils un seul lieu chacun ? [Consistency, Spec §FR-010]

## Couverture
- [ ] CHK008 L'envoi simultané et la réponse perdue sont-ils couverts ? [Coverage, Spec §FR-004, §Edge Cases]
- [ ] CHK009 Le retour à la normale du CMS est-il décrit ? [Coverage, Spec §US3.3]
- [ ] CHK010 Le retour arrière est-il décrit ? [Coverage, Plan §Risques]
