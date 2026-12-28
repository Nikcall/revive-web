import { trackUtmVisit } from '../utils/utmVisits'

export default defineNuxtPlugin(() => {
  const router = useRouter()
  const { capture } = useAttribution()
  const update = () => {
    capture()
    void trackUtmVisit().catch(() => { /* analytics must not block forms */ })
  }
  update()
  router.afterEach(update)
  window.addEventListener('revive:analytics-consent', update)
})
