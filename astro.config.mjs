// https://astro.build/config
import { defineConfig } from 'astro/config';
import { satteri } from '@astrojs/markdown-satteri';
import { satteriStripUnsafeHtml } from './src/utils/satteriStripUnsafeHtml.mjs';

export default defineConfig({
  site: 'https://nyxa.wtf',
  trailingSlash: 'always',
  i18n: {
    defaultLocale: 'es',
    locales: ['es', 'en'],
    routing: {
      prefixDefaultLocale: false,
    },
  },
  integrations: [],
  markdown: {
    syntaxHighlight: false,
    processor: satteri({
      features: { rawHtml: true },
      hastPlugins: [satteriStripUnsafeHtml],
    }),
  },
  security: {
    csp: {
      algorithm: 'SHA-256',
      directives: [
        "default-src 'self'",
        "base-uri 'self'",
        "form-action 'self'",
        "object-src 'none'",
        "img-src 'self' data:",
        "media-src 'self'",
        "connect-src 'self'",
        "upgrade-insecure-requests",
      ],
    },
  },
  vite: {
    server: {
      watch: {
        ignored: ['**/.vs/**'],
      },
    },
  },
});
