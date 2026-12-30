# Research: IA et création

- **R1 Exemple et intérêt facultatifs.** `ia.nodes[].example` et `.benefit` : obligatoires, ils feraient rejeter tout contenu déjà
  enregistré, donc basculer le site entier sur la version embarquée.
- **R2 Bloc `iaPage` facultatif**, comme `hero` et `footer` : absent, il vient de la version embarquée. Une table ou un modèle de plus
  n'apporterait rien pour une page unique ; versions, restauration et import existent déjà pour ce contenu.
- **R3 Une seule source pour les univers.** La scène et la page lisent `ia.nodes` : rien à saisir deux fois.
- **R4 Mise à jour du contenu existant.** `content:import` n'ajoute que ce qui manque et ne remplace rien. L'option `--replace=ia`
  remplace un bloc nommé par la version livrée, en simulation par défaut, avec une version restaurable. Sans elle, il faudrait ressaisir
  plus de trente champs.
- **R5 Scène allégée.** Le schéma d'architecture et l'illustration de mesure quittent la scène (risque « scène surchargée ») ; le schéma suit
  l'exemple sur la page. Six étapes avant, six après : épinglage et storyline inchangés.
