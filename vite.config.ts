import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const BASE_URL =
  'https://foodhub.shahzaib-webdeve.workers.dev'

const pages = [
  {
    path: 'menu',
    title: 'Food Menu - Burgers, Pizza & Desi Food - FoodHub',
    description:
      'Explore the FoodHub menu featuring burgers, shawarma, pizza, pasta, biryani and Chinese dishes. Browse prices and select your favorite meals.',
  },
  {
    path: 'categories',
    title: 'Food Categories - Explore Cuisines - FoodHub',
    description:
      'Discover Fast Food, Desi, Italian and Chinese food categories on FoodHub. Explore different cuisines and find your favorite dishes.',
  },
  {
    path: 'about',
    title: 'About FoodHub - Online Food Ordering Platform',
    description:
      'Learn about FoodHub, our mission and our online food ordering platform designed to make browsing meals and placing orders simple and convenient.',
  },
]

function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

export default defineConfig(({ command }) => ({
  define:
    command === 'build'
      ? {
          'import.meta.env.VITE_API_URL': JSON.stringify(''),
        }
      : {},

  plugins: [
    react(),
    {
      name: 'foodhub-static-seo',
      apply: 'build',

      closeBundle() {
        const dist = resolve(process.cwd(), 'dist')

        const template = readFileSync(
          resolve(dist, 'index.html'),
          'utf8'
        )

        for (const page of pages) {
          const url = `${BASE_URL}/${page.path}`
          const title = escapeHtml(page.title)
          const description = escapeHtml(page.description)

          const html = template
            .replace(
              /<title>[\s\S]*?<\/title>/i,
              `<title>${title}</title>`
            )
            .replace(
              /<meta\s+name="description"[^>]*>/i,
              `<meta name="description" content="${description}" />`
            )
            .replace(
              /<link\s+rel="canonical"[^>]*>/i,
              `<link rel="canonical" href="${url}" />`
            )
            .replace(
              /<meta\s+property="og:title"[^>]*>/i,
              `<meta property="og:title" content="${title}" />`
            )
            .replace(
              /<meta\s+property="og:description"[^>]*>/i,
              `<meta property="og:description" content="${description}" />`
            )
            .replace(
              /<meta\s+property="og:url"[^>]*>/i,
              `<meta property="og:url" content="${url}" />`
            )

          writeFileSync(
            resolve(dist, `${page.path}.html`),
            html,
            'utf8'
          )

          console.log(
            `[SEO] Generated ${page.path}.html`
          )
        }
      },
    },
  ],
}))