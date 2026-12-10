export type QuizLeadSnapshot = {
  device: string
  deviceId: string
  serviceName: string
  serviceKey: string
  problem: string
  problemId: string
  priceLabel: string
  phone: string
  name: string
}

const EMPTY: QuizLeadSnapshot = {
  device: '',
  deviceId: '',
  serviceName: '',
  serviceKey: '',
  problem: '',
  problemId: '',
  priceLabel: '',
  phone: '',
  name: '',
}

const STORAGE_KEY = 'revive_quiz_lead'

function readStored(): QuizLeadSnapshot {
  if (!import.meta.client) return { ...EMPTY }
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY)
    if (!raw) return { ...EMPTY }
    return { ...EMPTY, ...JSON.parse(raw) }
  } catch {
    return { ...EMPTY }
  }
}

function persist(lead: QuizLeadSnapshot) {
  if (!import.meta.client) return
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ ...lead }))
}

export function useQuizLead() {
  const state = useState<QuizLeadSnapshot>('revive-quiz-lead', () => ({ ...EMPTY }))
  const restored = useState<boolean>('revive-quiz-lead-restored', () => false)
  const lead = state.value

  onMounted(() => {
    if (restored.value) return
    Object.assign(lead, readStored())
    restored.value = true
  })

  function apply(patch: Partial<QuizLeadSnapshot>) {
    Object.assign(lead, patch)
    persist(lead)
  }

  function clear() {
    Object.assign(lead, EMPTY)
    if (import.meta.client) sessionStorage.removeItem(STORAGE_KEY)
  }

  return { lead, apply, clear }
}
