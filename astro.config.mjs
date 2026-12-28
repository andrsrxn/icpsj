// @ts-check

import mdx from '@astrojs/mdx'
import react from '@astrojs/react'
import sitemap from '@astrojs/sitemap'
import tailwindcss from '@tailwindcss/vite'
import vercel from '@astrojs/vercel'
import { defineConfig, fontProviders } from 'astro/config'

// https://astro.build/config
export default defineConfig({
  i18n: {
    defaultLocale: 'es',
    locales: ['es', 'en'],
  },
  site: 'https://icpsj.org',
  devToolbar: {
    enabled: false,
  },
  output: 'static',
  integrations: [
    mdx(),
    sitemap({
      changefreq: 'monthly',
      i18n: {
        defaultLocale: 'es',
        locales: {
          es: 'es',
          en: 'en',
        },
      },
    }),

    react(),
  ],

  vite: {
    build: {
      minify: false,
    },

    plugins: [tailwindcss()],
  },

  fonts: [
    {
      provider: fontProviders.google(),
      name: 'Open Sans',
      display: 'swap',
      subsets: ['latin'],
      styles: ['normal'],
      weights: ['300 700'],
      formats: ['woff2'],
      cssVariable: '--font-open-sans',
    },
    {
      provider: fontProviders.google(),
      name: 'Merriweather',
      display: 'swap',
      subsets: ['latin'],
      weights: ['700 900'],
      styles: ['normal'],
      formats: ['woff2'],
      cssVariable: '--font-merriweather',
    },
  ],
  adapter: vercel({
    imageService: false,

    webAnalytics: {
      enabled: true,
    },
  }),
})
