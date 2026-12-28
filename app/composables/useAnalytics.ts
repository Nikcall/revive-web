export function useAnalytics() {
  const config = useRuntimeConfig()
  const counterId = Number(config.public.yandexMetrikaId)

  function reachGoal(goal: string, params?: Record<string, string>) {
    if (!import.meta.client || !counterId || !window.ym) return
    if (window.location.origin !== 'https://revive.su') return
    if (!document.cookie.split(';').some((part) => part.trim() === 'revive_cookie_consent=accepted')) return
    window.ym(counterId, 'reachGoal', goal, params)
  }

  return { reachGoal }
}
