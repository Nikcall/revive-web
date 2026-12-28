const STORAGE = 'rv-utm-visits-v1'
const WINDOW = 30 * 60 * 1000
const keys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'] as const
type Visit = { id: string; key: string; at: number; sent: boolean }
let entries: Visit[] | undefined
const pending = new Set<string>()

function consent() {
  return document.cookie.split(';').some(part => part.trim() === 'revive_cookie_consent=accepted')
}

function save() {
  try { sessionStorage.setItem(STORAGE, JSON.stringify(entries)) } catch { /* memory only */ }
}

function recent() {
  if (!entries) {
    try { entries = JSON.parse(sessionStorage.getItem(STORAGE) || '[]') } catch { entries = [] }
  }
  entries = Array.isArray(entries) ? entries.filter(v => v && Date.now() - v.at < WINDOW) : []
  return entries
}

export function currentVisitId() {
  return consent() ? recent()[0]?.id : undefined
}

export async function trackUtmVisit() {
  if (!consent()) {
    entries = []
    try { sessionStorage.removeItem(STORAGE) } catch { /* unavailable */ }
    return
  }
  const query = new URLSearchParams(location.search)
  if (!query.has('utm_source')) return
  const values = keys.map(k => (query.get(k) || '').trim())
  if (!values[0] || values.some(v => !/^[a-zA-Z0-9._-]{0,100}$/.test(v))) {
    entries = []
    save()
    return
  }
  const key = JSON.stringify(values)
  const list = recent()
  const visit = list.find(v => v.key === key) ||
    { key, at: Date.now(), id: crypto.randomUUID(), sent: false }
  entries = [visit, ...list.filter(v => v !== visit)].slice(0, 40)
  save()
  if (visit.sent || pending.has(visit.id)) return
  pending.add(visit.id)
  try {
    const body = Object.fromEntries(keys.map((k, i) => [k, values[i]]))
    const result = await $fetch<{ success: boolean }>('/api/utm-visit', {
      method: 'POST', body: { ...body, visit_id: visit.id }, timeout: 5000, retry: 0,
    })
    if (result?.success && consent() && entries?.includes(visit)) {
      visit.sent = true
      save()
    }
  } finally {
    pending.delete(visit.id)
  }
}
