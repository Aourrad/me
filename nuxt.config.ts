export default defineNuxtConfig({
  compatibilityDate: '2025-07-01',
  // SSR activé : le texte des sections est rendu côté serveur (SEO),
  // seul le moteur WebGL est monté côté client (<ClientOnly>).
  ssr: true,

  modules: ['@nuxtjs/tailwindcss'],

  // Transitions inter-pages natives (morph d'éléments partagés entre routes).
  // Fallback automatique sur la transition Vue `page` (CSS) si l'API n'est pas
  // supportée ; les animations ::view-transition sont neutralisées en
  // prefers-reduced-motion (voir main.css).
  experimental: { viewTransition: true },

  // Les composants sont rangés par domaine (experience/) mais référencés par
  // leur nom de fichier : on désactive le préfixe de chemin de Nuxt, sinon
  // <SectionBlock> devrait s'écrire <ExperienceSectionBlock>.
  components: [{ path: '~/components', pathPrefix: false }],

  runtimeConfig: {
    // Base API utilisée côté SSR (réseau interne Docker). Alimentée par
    // NUXT_API_INTERNAL_BASE. Vide → on retombe sur public.apiBase.
    apiInternalBase: '',
    public: {
      // Base API côté navigateur. Alimentée par NUXT_PUBLIC_API_BASE.
      // Vide = contenu de repli mock (aucun backend requis).
      apiBase: '',
      // Home servie par le CMS (NUXT_PUBLIC_CMS_ENABLED). false → contenu embarqué
      // (`static`) ; un apiBase vide reste valide en prod (même origine).
      cmsEnabled: false,
      // Identifiant Umami (NUXT_PUBLIC_UMAMI_ID). Vide : aucun script de mesure.
      umamiId: '',
      // Clé publique Turnstile (NUXT_PUBLIC_TURNSTILE_SITE_KEY). Le secret reste côté Laravel.
      turnstileSiteKey: '',
    },
  },

  css: ['~/assets/css/main.css'],

  app: {
    head: {
      htmlAttrs: { lang: 'fr' },
      // Anti-flash de thème : posé dans <head> AVANT le paint. Applique le thème
      // stocké (localStorage) ou, au 1er passage, la préférence système. Le
      // layout aligne ensuite l'état Vue + le cookie sur cette valeur.
      script: [
        {
          tagPosition: 'head',
          innerHTML:
            "(function(){try{var t=localStorage.getItem('epure-theme');if(t!=='light'&&t!=='dark'){t=window.matchMedia('(prefers-color-scheme: light)').matches?'light':'dark';}document.documentElement.setAttribute('data-theme',t);}catch(e){}})();",
        },
      ],
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'theme-color', content: '#060810' },
      ],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        // Polices auto-hébergées (main.css) : les deux sous-ensembles latins dès le premier affichage.
        { rel: 'preload', as: 'font', type: 'font/woff2', href: '/fonts/space-grotesk-v22-latin.woff2', crossorigin: '' },
        { rel: 'preload', as: 'font', type: 'font/woff2', href: '/fonts/geist-mono-v6-latin.woff2', crossorigin: '' },
      ],
    },
    // Transition de page globale (View Transitions gérées via CSS dans main.css)
    pageTransition: { name: 'page', mode: 'out-in' },
  },

  // La 3D est lourde : on évite de la prérendre. Les pages de contenu (blog,
  // etc.) pourront être prerendues au besoin via routeRules.
  routeRules: {
    '/': { prerender: false },
    // Fichiers versionnés par leur nom : cache d'un an (Nitro le fait déjà pour /_nuxt).
    '/fonts/**': { headers: { 'cache-control': 'public, max-age=31536000, immutable' } },
  },

  typescript: { strict: true },

  vite: {
    // three est volumineux : on le sort du pré-bundle pour un meilleur cache.
    optimizeDeps: { include: ['three', 'lenis', 'split-type', 'atropos'] },
  },
})
