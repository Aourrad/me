/**
 * Identité et contact : SOURCE UNIQUE pour le hero, le footer, le SEO et le
 * JSON-LD Person. Un champ vide masque l'élément correspondant (lien, bouton).
 */
export const profile = {
  name: 'Amirouche Ourrad',
  monogram: 'AO',
  role: 'Développeur full stack & DevOps',
  seoTitle: 'Sites et applications sur mesure — Amirouche Ourrad',
  seoDescription: 'Particulier, indépendant ou porteur d’un projet personnel : un site ou une application à votre mesure, de l’idée à la mise en ligne. Parlons-en.',
  email: 'aourrad75@gmail.com',
  location: 'Île-de-France',
  github: 'https://github.com/Aourrad',
  repo: 'https://github.com/Aourrad/me', // Dépôt public du site (lien de /coulisses)
  linkedin: 'https://www.linkedin.com/in/amirouche-ourrad/',
  cv: '', // À REMPLIR : chemin d'un PDF dans public/ (ex. /cv-amirouche-ourrad.pdf)
} as const
