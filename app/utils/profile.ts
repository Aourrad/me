/**
 * Identité et contact : SOURCE UNIQUE pour le hero, le footer, le SEO et le
 * JSON-LD Person. Un champ vide masque l'élément correspondant (lien, bouton).
 */
export const profile = {
  name: 'Amirouche Ourrad',
  monogram: 'AO',
  role: 'Développeur full stack & DevOps',
  tagline: 'Je développe des portails métiers, je relie les applications à une identité commune et j’automatise leur déploiement.',
  seoTitle: 'Amirouche Ourrad — Développement full stack, DevOps et architecture logicielle',
  seoDescription: 'Portails métiers, authentification centralisée et déploiement automatisé. Découvrez les projets d’Amirouche Ourrad et ses travaux sur les assistants IA.',
  email: 'aourrad75@gmail.com',
  location: 'Île-de-France',
  github: 'https://github.com/Aourrad',
  repo: 'https://github.com/Aourrad/me', // Dépôt public du site (lien du colophon)
  linkedin: 'https://www.linkedin.com/in/amirouche-ourrad/',
  cv: '', // À REMPLIR : chemin d'un PDF dans public/ (ex. /cv-amirouche-ourrad.pdf)
} as const
