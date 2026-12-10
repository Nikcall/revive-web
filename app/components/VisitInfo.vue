<script setup lang="ts">
import type { CmsSettings } from '~/types/cms'
import { iconSvg } from '~/config/icons'

const props = defineProps<{ settings: CmsSettings }>()
const hoursLabel = computed(() => (props.settings.hours || 'Ежедневно 10:00–20:00').replace(/Ежедневно\s+(\d{2}:\d{2})[–-](\d{2}:\d{2})/, 'Ежедневно с $1 до $2'))
const bookHref = computed(() => {
  const base = props.settings.whatsapp || '#order-form'
  if (!base.includes('wa.me')) return base
  return `${base}${base.includes('?') ? '&' : '?'}text=${encodeURIComponent('Здравствуйте! Хочу договориться о приёме техники в ремонт.')}`
})
const ways = [
  { icon: 'briefcase', title: 'Передать лично', text: 'Согласуем место и время приёма, чтобы вам не пришлось ждать.' },
  { icon: 'package', title: 'Заказать забор и доставку', text: 'Можем забрать технику и вернуть после ремонта по Сургуту. Условия и стоимость согласуем заранее.' },
  { icon: 'chat', title: 'Сначала написать нам', text: 'Опишите устройство и неисправность — подскажем, как удобнее передать технику.' },
]
</script>

<template>
  <section class="visit" id="contacts-block">
    <div class="wrap">
      <div class="visit-kicker">
        <span>REVIVE</span><i aria-hidden="true" /><small>Сервис, которому доверяют</small>
        <small class="visit-kicker__right">Техника в хороших руках</small>
      </div>

      <div class="visit-layout">
        <div class="visit-info">
          <h2>Как передать технику<br class="desktop-break" /> в ремонт</h2>
          <div class="visit-meta">
            <p><span aria-hidden="true" v-html="iconSvg('clock')" />{{ hoursLabel }}</p>
            <small>Приём техники — по предварительной договорённости.</small>
          </div>

          <p class="ways-title">Выберите удобный способ</p>
          <ol class="ways">
            <li v-for="(way, index) in ways" :key="way.title">
              <span class="way-num">{{ String(index + 1).padStart(2, '0') }}</span>
              <span class="way-icon" aria-hidden="true" v-html="iconSvg(way.icon)" />
              <span class="way-copy"><strong>{{ way.title }}</strong><span>{{ way.text }}</span></span>
            </li>
          </ol>

          <a class="btn-fill visit-cta" :href="bookHref" :target="bookHref.startsWith('http') ? '_blank' : undefined" :rel="bookHref.startsWith('http') ? 'noopener nofollow' : undefined">
            Написать и договориться <span aria-hidden="true">→</span>
          </a>
        </div>

        <aside class="handover-scene" aria-label="Передача техники в ремонт">
          <div class="scene-copy"><h3>Удобный<br />способ передачи<br />техники</h3><p>Согласуем время — вы привозите, или мы забираем и возвращаем после ремонта.</p></div>
          <div class="scene-map" aria-hidden="true"><span class="scene-map__grid" /><span class="scene-map__pin" /><strong>Сургут<br />Приём по записи</strong></div>
          <div class="scene-pickup"><span aria-hidden="true" v-html="iconSvg('package')" /><p><strong>Заберём<br />по Сургуту</strong><small>И привезём обратно<br />после ремонта</small></p></div>
          <div class="scene-trust"><span><i aria-hidden="true" v-html="iconSvg('clock')" />По предварительной<br />договорённости</span><span><i aria-hidden="true" v-html="iconSvg('shield')" />Бережное обращение<br />с вашей техникой</span></div>
          <p class="scene-note">Важные вещи<br />в надёжных руках</p>
        </aside>
      </div>
    </div>
  </section>
</template>

<style scoped>
.visit { padding: 80px 0; background: #f7f7f6; }
.visit-kicker { display: flex; align-items: center; gap: 12px; margin-bottom: 32px; color: #818894; font-size: 12px; font-weight: 800; letter-spacing: .2em; text-transform: uppercase; }
.visit-kicker i { width: 26px; height: 1px; background: #a8adb4; }.visit-kicker small { font-size: 10px; letter-spacing: .12em; color: #a0a5ae; }.visit-kicker__right { margin-left: auto; }
.visit-layout { display: grid; grid-template-columns: minmax(0, .88fr) minmax(0, 1.12fr); gap: clamp(28px, 4vw, 64px); align-items: stretch; }.visit-info { padding: 6px 0 0; }
@media (min-width:1240px) { .visit .wrap { max-width:1320px; }.visit-layout { grid-template-columns:minmax(0,.84fr) minmax(0,1.16fr);gap:56px; } }
h2 { margin: 0 0 22px; color: #090909; font-size: clamp(38px, 4.3vw, 66px); line-height: .98; letter-spacing: -.065em; font-weight: 850; }
.visit-meta { margin-bottom: 30px; }.visit-meta p { display: flex; align-items: center; gap: 11px; margin: 0 0 8px; color: #17191c; font-size: 18px; font-weight: 650; line-height: 1.35; }.visit-meta p :deep(svg) { width: 24px; height: 24px; color: var(--brand); stroke-width: 1.8; }.visit-meta small { display: block; margin-top: 12px; color: #747984; font-size: 15px; line-height: 1.45; }
.ways-title { margin: 0 0 10px; color: #777f8d; font-size: 12px; font-weight: 800; letter-spacing: .13em; text-transform: uppercase; }.ways { display: grid; gap: 10px; padding: 0; margin: 0 0 18px; list-style: none; }.ways li { display: grid; grid-template-columns: 56px 52px minmax(0, 1fr); align-items: center; gap: 14px; min-height: 104px; padding: 14px 18px; border: 1px solid #dde1e6; border-radius: 16px; background: rgba(255,255,255,.8); }.way-num { display: grid; place-items: center; width: 48px; height: 48px; border-radius: 50%; background: #fff0e9; color: var(--brand); font-size: 17px; font-weight: 750; }.way-icon :deep(svg) { width: 32px; height: 32px; color: #121212; stroke-width: 1.55; }.way-copy strong,.way-copy > span { display: block; }.way-copy strong { margin-bottom: 5px; color: #121212; font-size: 17px; font-weight: 800; letter-spacing: -.025em; }.way-copy > span { color: #69717d; font-size: 14px; line-height: 1.4; }
.visit-cta { display: flex; width: 100%; min-height: 62px; margin-bottom: 12px; justify-content: center; font-size: 17px; box-shadow: none; }.visit-cta:hover { box-shadow: none; }.visit-cta > span { margin-left: 14px; font-size: 25px; font-weight: 400; line-height: .6; }.links { display: grid; grid-template-columns: 1fr 1.1fr; gap: 8px; }.links a { display: inline-flex; min-height: 58px; align-items: center; justify-content: center; gap: 9px; border: 1px solid #d7dce3; border-radius: 14px; color: #232936; background: rgba(255,255,255,.65); font-size: 14px; font-weight: 650; text-align: center; transition: border-color .2s ease,color .2s ease; }.links a:hover { border-color: var(--brand); color: var(--brand); }.links b { font-size: 16px; font-weight: 500; }.map-ico { position: relative; display: inline-grid; width: 22px; height: 22px; flex: 0 0 22px; place-items: center; }.map-ico--2gis { border-radius: 50%; background: #1fad61; box-shadow: inset 0 0 0 2px rgba(255,255,255,.16),0 1px 2px rgba(21,104,56,.2); color: #fff; font-family:Arial,sans-serif; font-size:17px; font-weight:900; line-height:1; }.map-ico--yandex { width: 21px; height: 24px; }.map-ico--yandex::before { position: absolute; width: 18px; height: 18px; border-radius: 50% 50% 50% 0; background: #fa3d1c; box-shadow: 0 2px 3px rgba(250,61,28,.2); content: ''; transform: rotate(-45deg); }.map-ico--yandex i { position: relative; width: 6px; height: 6px; border-radius: 50%; background: #fff; transform: translate(-1px,-2px); }
.handover-scene { position: relative; min-height: 668px; overflow: hidden; border-radius: 22px; isolation: isolate; background: #eeecea url('/images/media/visit-handover-v2.png') 54% center / cover no-repeat; }.handover-scene::after { position: absolute; z-index: -1; inset: 0; content: ''; background: linear-gradient(100deg,rgba(250,250,249,.92) 0%,rgba(250,250,249,.7) 34%,rgba(250,250,249,.06) 67%); }.scene-copy { position: absolute; top: 54px; left: 52px; max-width: 310px; }.scene-copy h3 { margin: 0 0 15px; color: #111; font-size: clamp(31px,2.65vw,45px); font-weight: 800; line-height: .99; letter-spacing: -.055em; }.scene-copy p { margin: 0; color: #6e7581; font-size: 17px; line-height: 1.35; }
.scene-map { position: absolute; top: 38px; right: 30px; width: 238px; height: 188px; overflow: hidden; border: 10px solid rgba(255,255,255,.72); border-radius: 27px; background: #e3e9e7; box-shadow: 0 16px 32px rgba(43,47,54,.12); transform: rotate(4deg); }.scene-map__grid { position: absolute; inset: -35%; opacity: .72; background: repeating-linear-gradient(30deg,transparent 0 25px,#fff 26px 30px,transparent 31px 56px),repeating-linear-gradient(-48deg,transparent 0 36px,#cad8d4 37px 40px,transparent 41px 75px); }.scene-map__pin { position: absolute; top: 69px; left: 88px; width: 40px; height: 40px; border: 11px solid #ff601e; border-radius: 50% 50% 50% 0; background: #fff; box-shadow: 0 0 0 15px rgba(255,96,30,.11); transform: rotate(-45deg); }.scene-map strong { position: absolute; right: 10px; bottom: 14px; padding: 11px 13px; border-radius: 10px; background: rgba(255,255,255,.93); color: #353941; font-size: 11px; line-height: 1.35; transform: rotate(-4deg); }
.scene-pickup { position: absolute; top: 284px; right: 28px; display: flex; align-items: center; gap: 13px; width: 220px; padding: 17px; border-radius: 17px; background: rgba(255,255,255,.91); box-shadow: 0 14px 28px rgba(32,35,39,.1); }.scene-pickup > span { display: grid; width: 45px; height: 45px; flex: 0 0 45px; place-items: center; border-radius: 50%; background: #fff0e9; color: var(--brand); }.scene-pickup :deep(svg) { width: 24px; height: 24px; }.scene-pickup p { margin: 0; }.scene-pickup strong,.scene-pickup small { display: block; }.scene-pickup strong { color: #141414; font-size: 15px; line-height: 1.05; }.scene-pickup small { margin-top: 5px; color: #737987; font-size: 12px; line-height: 1.25; }
.scene-trust { position: absolute; bottom: 30px; left: 36px; display: flex; width: min(470px,calc(100% - 190px)); overflow: hidden; border-radius: 16px; background: rgba(255,255,255,.88); box-shadow: 0 10px 24px rgba(28,33,36,.06); }.scene-trust span { display: flex; align-items: center; flex: 1; gap: 10px; padding: 15px; color: #656d7a; font-size: 12px; line-height: 1.25; }.scene-trust span + span { border-left: 1px solid #e0e2e3; }.scene-trust i { width: 28px; height: 28px; flex: 0 0 28px; color: #20242a; }.scene-trust :deep(svg) { width: 28px; height: 28px; stroke-width: 1.45; }.scene-note { position: absolute; right: 22px; bottom: 32px; max-width:128px; margin: 0; color: #77716b; font-family: cursive; font-size: 17px; font-style: italic; line-height: 1.08; text-align: center; transform: rotate(-8deg); }
@media (max-width:1120px) { .handover-scene { min-height:690px; }.scene-map { width:205px;height:162px; }.scene-pickup { top:260px;right:16px; }.scene-trust { left:24px;width:calc(100% - 48px); }.scene-note { display:none; } }
@media (max-width:880px) { .visit { padding:58px 0; }.visit-layout { grid-template-columns:1fr; }.visit-info { padding:0; }.handover-scene { min-height:540px; }.scene-copy { top:40px;left:34px; }.scene-map { right:34px; }.scene-pickup { top:238px;right:34px; }.scene-trust { left:34px;bottom:28px;width:min(520px,calc(100% - 68px)); } }
@media (max-width:560px) { .visit { padding:44px 0; }.visit-kicker { margin-bottom:25px;font-size:10px; }.visit-kicker small { font-size:8px; }.visit-kicker__right { display:none; } h2 { font-size:clamp(37px,11vw,50px); }.desktop-break { display:none; }.visit-meta p { align-items:flex-start;font-size:16px; }.visit-meta p :deep(svg) { flex:0 0 22px;margin-top:1px; }.ways li { grid-template-columns:42px 36px minmax(0,1fr);gap:10px;min-height:0;padding:13px 12px;border-radius:14px; }.way-num { width:38px;height:38px;font-size:14px; }.way-icon :deep(svg) { width:27px;height:27px; }.way-copy strong { font-size:15px; }.way-copy > span { font-size:13px; }.links { grid-template-columns:1fr; }.links a { min-height:52px; }.handover-scene { min-height:450px;border-radius:18px;background-position:58% center; }.handover-scene::after { background:linear-gradient(130deg,rgba(250,250,249,.93) 0%,rgba(250,250,249,.61) 65%,rgba(250,250,249,.12) 100%); }.scene-copy { top:30px;left:24px;max-width:235px; }.scene-copy h3 { font-size:31px; }.scene-copy p { font-size:14px; }.scene-map { top:30px;right:18px;width:128px;height:108px;border-width:5px;border-radius:17px; }.scene-map__pin { top:41px;left:48px;width:26px;height:26px;border-width:7px;box-shadow:0 0 0 9px rgba(255,96,30,.11); }.scene-map strong { display:none; }.scene-pickup { top:auto;right:18px;bottom:89px;width:164px;padding:11px;gap:8px;border-radius:14px; }.scene-pickup > span { width:34px;height:34px;flex-basis:34px; }.scene-pickup :deep(svg) { width:20px;height:20px; }.scene-pickup strong { font-size:12px; }.scene-pickup small { font-size:10px; }.scene-trust { right:18px;bottom:17px;left:18px;width:auto; }.scene-trust span { gap:7px;padding:10px;font-size:10px; }.scene-trust i,.scene-trust :deep(svg) { width:22px;height:22px;flex-basis:22px; } }
</style>
