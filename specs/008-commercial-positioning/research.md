# Research: Positionnement

- **R1 Champs facultatifs.** `hero`, `footer` et `parcours` sont absents des contenus déjà enregistrés. Obligatoires, ils
  feraient basculer tout le site sur la version embarquée. Absents, seul le bloc concerné vient de la version embarquée ; c'est
  la seule exception à « tout le CMS ou tout l'embarqué », car ces blocs existent toujours à l'écran.
- **R2 Expériences dans `sections.parcours`, pas dans une table.** La feuille de route prévoyait une table. Le contenu de la home a
  déjà la validation des deux côtés, les versions, la restauration, l'import et le repli ; une table demanderait migration,
  modèle, API et second repli pour cinq lignes. À revoir si une expérience doit avoir sa propre page.
- **R3 Sections et menu séparés.** Le défilement, le clavier, le rail et la storyline suivent six sections, Stack comprise. Le
  menu est une autre liste : sans Stack, avec un lien vers `/contact`. Rien ne change dans `storyline.ts`.
- **R4 Coulisses.** Le colophon, la provenance du contenu et le lien du code passent sur `/coulisses`. `data-source` reste sur le
  pied de page : c'est le seul moyen de voir la provenance de la home sans ouvrir une autre page.
- **R5 Pied de page plus court.** Sans colophon, il tient sur plus d'écrans ; le cas « plus haut que l'écran » reste testé avec un
  texte de 400 caractères et un petit écran.
