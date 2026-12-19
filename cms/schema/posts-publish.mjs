/**
 * Publishes articles from cms/seed/articles-drafts.json into Directus `posts`.
 * Unlike posts-seed.mjs, existing slugs are UPDATED instead of skipped, so an
 * already seeded draft is republished with the current text and SEO fields.
 *
 * Usage (on VPS, where .env holds the production Directus credentials):
 *   node cms/schema/posts-publish.mjs
 */
import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const envPath = fileURLToPath(new URL('../../.env', import.meta.url))
if (existsSync(envPath)) process.loadEnvFile(envPath)

const DIRECTUS = process.env.DIRECTUS_URL || 'http://localhost:8055'
const EMAIL = process.env.DIRECTUS_ADMIN_EMAIL || 'admin@revive.su'
const PASSWORD = process.env.DIRECTUS_ADMIN_PASSWORD

if (!PASSWORD) {
  console.error('Set DIRECTUS_ADMIN_PASSWORD')
  process.exit(1)
}

async function api(path, options = {}, token) {
  const headers = { 'Content-Type': 'application/json' }
  if (token) headers.Authorization = `Bearer ${token}`
  const res = await fetch(`${DIRECTUS}${path}`, { ...options, headers })
  const body = await res.json().catch(() => null)
  if (!res.ok) throw new Error(`${options.method || 'GET'} ${path} -> ${res.status} ${JSON.stringify(body)}`)
  return body
}

const articles = JSON.parse(readFileSync(new URL('../seed/articles-drafts.json', import.meta.url), 'utf8'))
const { data } = await api('/auth/login', { method: 'POST', body: JSON.stringify({ email: EMAIL, password: PASSWORD }) })
const token = data.access_token

const now = Date.now()
for (const [index, article] of articles.entries()) {
  const payload = {
    ...article,
    author: 'REVIVE Service',
    sort: index,
    status: 'published',
    published_at: new Date(now - index * 86400000).toISOString(),
  }
  const found = await api(`/items/posts?filter[slug][_eq]=${encodeURIComponent(article.slug)}&limit=1`, {}, token)
  const existing = found.data?.[0]
  if (existing) {
    await api(`/items/posts/${existing.id}`, { method: 'PATCH', body: JSON.stringify(payload) }, token)
    console.log(`~ ${article.slug} (published, обновлена)`)
  } else {
    await api('/items/posts', { method: 'POST', body: JSON.stringify(payload) }, token)
    console.log(`+ ${article.slug} (published)`)
  }
}

console.log(`Готово: ${articles.length} статей опубликованы.`)
