export default defineNuxtConfig({
  css: ['~/assets/css/main.css'],
  modules: [
    '@nuxt/image',
    '@nuxt/fonts',
    'nuxt-lucide-icons',
    '@nuxt/ui',
    '@pinia/nuxt'
  ],

  fonts: {
    families: [
      { name: 'Bebas Neue', provider: 'google', weights: [400] },
      { name: 'Caveat', provider: 'google', weights: [500, 600] },
      { name: 'Jost', provider: 'google', weights: [400, 500] },
      { name: 'DM Sans', provider: 'google', weights: [400, 500, 600] },
    ],
  },

  vite: {
    plugins: [],
  },
  lucide: {
    namePrefix: 'Icon'
  },
  // Server-only. Set NUXT_HASURA_ADMIN_SECRET (and optionally NUXT_HASURA_URL) in .env.
  runtimeConfig: {
    hasuraUrl: 'https://gebeta-app.hasura.app/v1/graphql',
    hasuraAdminSecret: '',
  },
  compatibilityDate: '2025-07-21',
  devtools: { enabled: true },
  ssr: true,
  app: {
    baseURL: '/',
    head: {
      title: 'Gebeta | Recipes from home cooks',
      htmlAttrs: { lang: 'en' },
      meta: [
        { name: 'description', content: 'Find, cook and share recipes from home cooks, from weeknight pasta to Sunday lasagna.' },
        { name: 'theme-color', content: '#fbf9f6' },
      ],
    },
  },
  postcss: {
    plugins: {
      '@tailwindcss/postcss': {},
      autoprefixer: {},
    },
  },
})
