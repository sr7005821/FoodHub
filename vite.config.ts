
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const BASE_URL =
  'https://foodhub.shahzaib-webdeve.workers.dev'

const pages = [
  {
    path: 'menu',
    title: 'Food Menu - FoodHub',
    description:
      'Explore the FoodHub menu and order your favorite meals, including Fast Food, Desi, Italian and Chinese cuisines.',
  },
  {
    path: 'categories',
    title: 'Food Categories - FoodHub',
    description:
      'Browse different food categories on FoodHub and discover your favorite dishes.',
  },
  {
    path: 'about',
    title: 'About Us - FoodHub',
    description:
      'Learn about FoodHub, our mission and our convenient online food ordering platform.',
  },
]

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

          const html = template
            .replace(
              /<title>[\s\S]*?<\/title>/i,
              `<title>${page.title}</title>`
            )
            .replace(
              /<meta\s+name="description"[^>]*>/i,
              `<meta name="description" content="${page.description}" />`
            )
            .replace(
              /<link\s+rel="canonical"[^>]*>/i,
              `<link rel="canonical" href="${url}" />`
            )
            .replace(
              /<meta\s+property="og:title"[^>]*>/i,
              `<meta property="og:title" content="${page.title}" />`
            )
            .replace(
              /<meta\s+property="og:description"[^>]*>/i,
              `<meta property="og:description" content="${page.description}" />`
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
