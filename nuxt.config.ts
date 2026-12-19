import { PRODUCTION_SITE_URL } from './shared/site-env'

export default defineNuxtConfig({
  compatibilityDate: '2026-08-28',
  srcDir: 'app',
  ssr: true,
  css: ['~/assets/css/main.css'],

  vite: {
    build: {
      // The first screen uses a small shared set of styles. Keeping it in one
      // stylesheet avoids several network round trips for tiny CSS chunks.
      cssCodeSplit: false,
    },
  },

  app: {
    // The previous asset directory was retained in mobile browser caches
    // during rapid preview deployments. A new namespace gives this release
    // a clean set of client assets.
    buildAssetsDir: '/_nuxt/v2/',
    head: {
      htmlAttrs: { lang: 'ru' },
      charset: 'utf-8',
      viewport: 'width=device-width, initial-scale=1, viewport-fit=cover',
      meta: [
        { name: 'theme-color', content: '#ffffff' },
        { name: 'apple-mobile-web-app-capable', content: 'yes' },
        { name: 'apple-mobile-web-app-title', content: 'REVIVE' },
        { name: 'apple-mobile-web-app-status-bar-style', content: 'default' },
        { name: 'mobile-web-app-capable', content: 'yes' },
      ],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        { rel: 'manifest', href: '/manifest.webmanifest' },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Nunito:wght@400;700&family=Oswald:wght@700&family=Rubik:wght@300;400;500;600;700;800;900&display=swap',
        },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
      ],
    },
  },

  // Приватные поля НЕ читаются через process.env.* вручную — Nuxt сам
  // подставляет значения из переменных окружения NUXT_* в рантайме
  // (build-time только для public.siteUrl, см. Dockerfile ARG).
  runtimeConfig: {
    crmLeadsUrl: '',
    crmLeadsKey: '',
    crmPublicPricelistUrl: '',
    crmTrackUrl: process.env.NUXT_CRM_TRACK_URL || 'https://crm.revive.su',
    directusUrl: '',
    public: {
      siteUrl: '',
      yandexMetrikaId: '',
    },
  },

  routeRules: {
    '/_nuxt/**': { headers: { 'Cache-Control': 'public, max-age=31536000, immutable' } },
    '/images/**': { headers: { 'Cache-Control': 'public, max-age=2592000, stale-while-revalidate=86400' } },
    '/icons/**': { headers: { 'Cache-Control': 'public, max-age=2592000, stale-while-revalidate=86400' } },
    '/fonts/**': { headers: { 'Cache-Control': 'public, max-age=31536000, immutable' } },
    '/logo.webp': { headers: { 'Cache-Control': 'public, max-age=2592000, stale-while-revalidate=86400' } },
    '/favicon.svg': { headers: { 'Cache-Control': 'public, max-age=2592000' } },
    '/apple-touch-icon.png': { headers: { 'Cache-Control': 'public, max-age=2592000' } },
    // The homepage is server rendered, but its CMS content does not need a
    // fresh request for every visitor. SWR keeps it fast while refreshing the
    // page in the background at most once every five minutes.
    '/': { swr: 300 },
    '/prices': { prerender: false },
    '/track': { prerender: false },
    '/contacts': { prerender: true },
    '/remont-noutbukov': { prerender: false },
    '/remont-macbook': { prerender: false },
    '/remont-kompyuterov': { prerender: false },
    '/remont-monoblokov': { prerender: false },
    '/remont-smartfonov': { prerender: false },
    '/remont-planshetov': { prerender: false },
    '/remont-iphone': { prerender: false },
    '/remont-ipad': { prerender: false },
    '/remont-imac': { prerender: false },
    '/ustanovka-po': { prerender: false },
    '/dopolnitelnye-uslugi': { prerender: false },
    '/chistka-noutbuka': { prerender: false },
    '/qr': { prerender: true, headers: { 'X-Robots-Tag': 'noindex, nofollow' } },
    '/privacy': { prerender: true },
    '/oferta': { prerender: true },
    '/return': { prerender: true },
    '/api/**': { prerender: false },
  },

  modules: ['@nuxtjs/sitemap', 'nuxt-security'],

  experimental: {
    // SSR responses already contain their hydration data. Do not request a
    // static payload file for dynamic pages where it does not exist.
    payloadExtraction: false,
  },

  // Start in Report-Only mode: browsers report violations without blocking
  // any resource. Once preview stays clean, this can be switched to enforced.
  security: {
    // Встроенный rate limiter nuxt-security считает и внутренние SSR-$fetch
    // к /api/*, поэтому обычный обход страниц быстро исчерпывает лимит и
    // выдаёт 429 вместе с устаревшим sitemap. Лимитирование заявок уже есть
    // в /api/leads и /api/uploads, остальное покрыто nginx/сетевым уровнем.
    rateLimiter: false,
    nonce: true,
    // Preview is deployed repeatedly while assets can be cached by browsers.
    // Filename/versioned cache isolation is used here instead of SRI so an
    // old cached chunk cannot block the entire application.
    sri: false,
    contentSecurityPolicyReportOnly: true,
    headers: {
      // HTTPS redirect and certificate chain have been verified on preview.
      // Do not include subdomains or enable preload until every public host
      // has been audited for HTTPS-only access.
      strictTransportSecurity: {
        maxAge: 31536000,
        includeSubdomains: false,
        preload: false,
      },
      xFrameOptions: 'DENY',
      contentSecurityPolicy: {
        'default-src': ["'self'"],
        'base-uri': ["'none'"],
        'object-src': ["'none'"],
        'frame-ancestors': ["'none'"],
        'form-action': ["'self'"],
        'script-src': ["'self'", "'strict-dynamic'", "'nonce-{{nonce}}'"],
        'style-src': ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        'font-src': ["'self'", 'data:', 'https://fonts.gstatic.com'],
        'img-src': ["'self'", 'data:', 'blob:', 'https://mc.yandex.ru', 'https://mc.yandex.com'],
        'connect-src': ["'self'", 'https://mc.yandex.ru', 'https://mc.yandex.com'],
        'frame-src': ["'self'", 'https://yandex.ru', 'https://*.yandex.ru'],
        'worker-src': ["'self'"],
        'manifest-src': ["'self'"],
        // This is a report-only policy on preview. Disable Nuxt Security's
        // default directive here: browsers correctly ignore it in that mode
        // and otherwise fill the console with an unhelpful warning.
        'upgrade-insecure-requests': false,
      },
    },
  },

  site: {
    url: PRODUCTION_SITE_URL,
  },

  sitemap: {
    sources: ['/api/__sitemap__/urls'],
    excludeAppSources: ['nuxt:pages'],
    exclude: [
      '/track',
      '/qr',
      '/privacy',
      '/oferta',
      '/return',
      '/api/**',
    ],
  },
})
