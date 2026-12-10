export type LastOrder = {
  number: string
  phone: string
  device?: string
  status?: string
  updatedAt?: string
}

const STORAGE_KEY = 'revive_last_order'
const LOOKUP_KEY = 'revive_track_lookup'

function read(): LastOrder | null {
  if (!import.meta.client) return null
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || sessionStorage.getItem(LOOKUP_KEY)
    if (!raw) return null
    const data = JSON.parse(raw)
    if (!data?.number || !data?.phone) return null
    return {
      number: String(data.number),
      phone: String(data.phone),
      device: data.device ? String(data.device) : '',
      status: data.status ? String(data.status) : '',
      updatedAt: data.updatedAt ? String(data.updatedAt) : '',
    }
  } catch {
    return null
  }
}

function write(data: LastOrder) {
  if (!import.meta.client) return
  const payload = JSON.stringify(data)
  try {
    localStorage.setItem(STORAGE_KEY, payload)
  } catch {
    // Ignore quota / private mode.
  }
  try {
    sessionStorage.setItem(LOOKUP_KEY, JSON.stringify({ number: data.number, phone: data.phone }))
  } catch {
    // Ignore.
  }
}

function remove() {
  if (!import.meta.client) return
  try { localStorage.removeItem(STORAGE_KEY) } catch { /* ignore */ }
  try { sessionStorage.removeItem(LOOKUP_KEY) } catch { /* ignore */ }
}

export function useLastOrder() {
  const order = useState<LastOrder | null>('revive-last-order', () => null)

  function load() {
    order.value = read()
    return order.value
  }

  function save(data: LastOrder) {
    write(data)
    order.value = data
  }

  function clear() {
    remove()
    order.value = null
  }

  return { order, load, save, clear }
}
