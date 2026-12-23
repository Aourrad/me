/**
 * Identité et contact : SOURCE UNIQUE pour le hero, le footer, le SEO et le
 * JSON-LD Person. Un champ vide masque l'élément correspondant (lien, bouton).
 */
export const profile = {
  name: 'Amirouche Ourrad',
  monogram: 'AO',
  role: 'Architecte logiciel, full-stack & DevOps',
  tagline: 'Je conçois des plateformes, des infrastructures et des expériences web — du système au dernier pixel.',
  email: 'aourrad75@gmail.com',
  location: 'Paris',
  github: 'https://github.com/Aourrad',
  repo: 'https://github.com/Aourrad/me', // Dépôt public du site (lien du colophon)
  linkedin: '', // À REMPLIR : URL du profil LinkedIn
  cv: '', // À REMPLIR : chemin d'un PDF dans public/ (ex. /cv-amirouche-ourrad.pdf)
} as const
