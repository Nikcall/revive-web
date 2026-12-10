/**
 * Loads article drafts from cms/seed/articles-drafts.json into Directus `posts`.
 * Usage: node cms/schema/posts-seed.mjs [--publish]
 * Without --publish articles are created as drafts and stay out of the sitemap.
 * Existing slugs are skipped, so edited articles are never overwritten.
 */
import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const envPath = fileURLToPath(new URL('../../.env', import.meta.url))
if (existsSync(envPath)) process.loadEnvFile(envPath)

const DIRECTUS = process.env.DIRECTUS_URL || 'http://localhost:8055'
const EMAIL = process.env.DIRECTUS_ADMIN_EMAIL || 'admin@revive.su'
const PASSWORD = process.env.DIRECTUS_ADMIN_PASSWORD
const publish = process.argv.includes('--publish')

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

const now = new Date()
for (const [index, article] of articles.entries()) {
  const found = await api(`/items/posts?filter[slug][_eq]=${encodeURIComponent(article.slug)}&limit=1`, {}, token)
  if (found.data?.length) {
    console.log(`= ${article.slug}`)
    continue
  }
  const publishedAt = new Date(now.getTime() - index * 86400000).toISOString()
  await api('/items/posts', {
    method: 'POST',
    body: JSON.stringify({
      ...article,
      author: 'REVIVE Service',
      sort: index,
      status: publish ? 'published' : 'draft',
      published_at: publishedAt,
    }),
  }, token)
  console.log(`+ ${article.slug} (${publish ? 'published' : 'draft'})`)
}
