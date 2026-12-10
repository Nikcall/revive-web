<script setup lang="ts">
import { REPAIR_PROCESS_STEPS } from '~/config/repair-process'
import { iconSvg } from '~/config/icons'

const steps = [
  { n: '01', icon: 'file', title: 'Введите данные заказа', text: 'Номер заказа и телефон' },
  { n: '02', icon: 'search', title: 'Узнайте текущий статус', text: 'Этап ремонта и сообщения' },
  { n: '03', icon: 'clock', title: 'Получите обновление', text: 'Сообщим, когда всё готово' },
]
</script>

<template>
  <section class="track-cta" id="status">
    <div class="track-card">
      <div class="track-main">
        <img
          class="track-scene"
          src="/images/media/track-status-laptop.webp"
          alt=""
          width="1740"
          height="904"
          loading="lazy"
          decoding="async"
          aria-hidden="true"
        >
        <div class="track-copy">
          <p class="eyebrow">Техника уже в ремонте?</p>
          <h2>Статус заказа</h2>
          <p class="lead">Введите номер заказа и телефон, чтобы узнать текущий этап ремонта и прочитать сообщения мастера.</p>
          <div class="preview-fields" aria-hidden="true">
            <span><small>Номер заказа</small>Например, R0001</span>
            <span><small>Телефон</small>+7 (___) ___-__-__</span>
          </div>
          <NuxtLink to="/track" class="check-button">Проверить <span aria-hidden="true">→</span></NuxtLink>
        </div>

        <div class="trust" aria-hidden="true">
          <span class="trust-icon" v-html="iconSvg('shield')" />
          <span>Статус обновляет мастер</span>
        </div>

        <div class="laptop" aria-hidden="true">
          <div class="laptop-lid">
            <span class="camera" />
            <div class="screen">
              <div class="screen-head">
                <span class="screen-logo"><b>RE</b>VIVE</span>
                <span>Текущий статус заказа</span>
              </div>
              <div class="screen-body">
                <div class="screen-order">
                  <small>Заказ № R0001</small>
                  <strong>Идёт диагностика</strong>
                </div>
                <ol class="screen-stages">
                  <li v-for="(step, i) in REPAIR_PROCESS_STEPS" :key="step" :class="{ done: i === 0, active: i === 1 }">
                    <span />
                    <b>{{ step }}</b>
                  </li>
                </ol>
                <div class="screen-message">
                  <span class="tool" v-html="iconSvg('tools')" />
                  <p><strong>Проверяем устройство</strong><small>Определяем причину неисправности</small></p>
                  <b>Текущий этап</b>
                </div>
              </div>
            </div>
          </div>
          <div class="laptop-base"><span /></div>
        </div>
      </div>

      <div class="how">
        <h3>Как это работает?</h3>
        <ol>
          <li v-for="step in steps" :key="step.n">
            <span class="how-icon" aria-hidden="true" v-html="iconSvg(step.icon)" />
            <p><small>{{ step.n }}</small><strong>{{ step.title }}</strong><span>{{ step.text }}</span></p>
          </li>
        </ol>
      </div>
    </div>
  </section>
</template>

<style scoped>
.track-cta {
  padding: 88px 24px;
  overflow: hidden;
  background: #fff;
}
.track-card {
  width: min(1240px, 100%);
  margin: 0 auto;
}
.track-main,
.how {
  border: 1px solid rgba(18, 20, 22, .05);
  border-radius: 30px;
  background: #f7f7f5;
  box-shadow: 0 18px 55px rgba(26, 29, 32, .045);
}
.track-main {
  position: relative;
  min-height: 680px;
  overflow: hidden;
  border: 0;
  background:
    radial-gradient(circle at 82% 28%, rgba(255, 255, 255, .92), transparent 42%),
    linear-gradient(135deg, #fafafa 0%, #f4f4f2 58%, #ececea 100%);
}
.track-scene {
  position: absolute;
  z-index: 0;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
  user-select: none;
  pointer-events: none;
}
.track-main::before {
  content: '';
  position: absolute;
  left: -12%;
  bottom: -42%;
  width: 68%;
  height: 62%;
  border-radius: 50%;
  background: rgba(255, 255, 255, .7);
  filter: blur(18px);
}
.track-main::after {
  content: '';
  position: absolute;
  z-index: 1;
  inset: 0 auto 0 0;
  width: 58%;
  background: linear-gradient(90deg, rgba(255, 255, 255, .78), rgba(255, 255, 255, .5) 72%, transparent);
  pointer-events: none;
}
.track-copy {
  position: relative;
  z-index: 3;
  width: 50%;
  box-sizing: border-box;
  padding: 78px 0 64px 54px;
}
.eyebrow {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0 0 24px;
  color: var(--brand);
  font-size: 12px;
  font-weight: 800;
  letter-spacing: .1em;
  text-transform: uppercase;
}
.eyebrow::before {
  content: '';
  width: 24px;
  height: 2px;
  background: var(--brand);
}
h2 {
  margin: 0;
  color: #080808;
  font-size: clamp(48px, 5.2vw, 72px);
  font-weight: 850;
  line-height: .96;
  letter-spacing: -.05em;
}
.lead {
  max-width: 520px;
  margin: 28px 0 0;
  color: #63676c;
  font-size: 18px;
  line-height: 1.55;
}
.preview-fields {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin-top: 38px;
}
.preview-fields > span {
  min-height: 64px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  box-sizing: border-box;
  padding: 9px 16px;
  border: 1px solid #d8dadd;
  border-radius: 12px;
  background: rgba(255, 255, 255, .76);
  color: #8b8e93;
  font-size: 14px;
}
.preview-fields small {
  margin-bottom: 4px;
  color: #303338;
  font-size: 10px;
  font-weight: 750;
}
.check-button {
  width: 100%;
  min-height: 62px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  margin-top: 12px;
  padding: 0 24px;
  border-radius: 12px;
  background: #111;
  color: #fff;
  font-size: 16px;
  font-weight: 750;
  transition: background .2s, transform .2s;
}
.check-button span {
  position: absolute;
  margin-left: min(35vw, 380px);
  font-size: 22px;
  font-weight: 400;
}
.check-button:hover {
  background: var(--brand);
  transform: translateY(-2px);
}
.trust {
  position: absolute;
  z-index: 4;
  top: 54px;
  right: 40px;
  width: 285px;
  box-sizing: border-box;
  min-height: 90px;
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 0 22px;
  border-radius: 16px;
  background: #fff;
  box-shadow: 0 15px 40px rgba(24, 27, 30, .08);
  color: #202326;
  font-size: 14px;
  font-weight: 700;
  backdrop-filter: blur(12px);
}
.trust-icon {
  width: 25px;
  height: 25px;
  display: grid;
  place-items: center;
  color: var(--brand);
}
.trust-icon :deep(svg) { width: 25px; height: 25px; }
@media (min-width: 761px) {
  .trust { display: none; }
}
.laptop {
  display: none;
  position: absolute;
  z-index: 2;
  right: 0;
  bottom: 34px;
  width: 48%;
  transform: rotate(1deg);
  transform-origin: right bottom;
}
.laptop-lid {
  position: relative;
  padding: 16px 16px 23px;
  border: 3px solid #242629;
  border-radius: 19px 19px 7px 7px;
  background: linear-gradient(145deg, #151719, #45484c 48%, #17191b);
  box-shadow: 0 25px 60px rgba(20, 22, 25, .2), inset 0 0 0 1px #777b80;
}
.camera {
  position: absolute;
  z-index: 3;
  top: 6px;
  left: 50%;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: #050607;
}
.screen {
  aspect-ratio: 16 / 10;
  overflow: hidden;
  background: #fbfbfa;
}
.screen-head {
  height: 16%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 7%;
  border-bottom: 1px solid #ececed;
  color: #9a9da1;
  font-size: clamp(6px, .65vw, 9px);
}
.screen-logo {
  color: #111;
  font-size: clamp(18px, 1.9vw, 28px);
  font-weight: 900;
  letter-spacing: -.075em;
}
.screen-logo b { color: var(--brand); }
.screen-body {
  position: relative;
  min-height: 84%;
  box-sizing: border-box;
  padding: 7% 9%;
}
.screen-order { margin-bottom: 5%; }
.screen-order small,
.screen-order strong { display: block; }
.screen-order small {
  margin-bottom: 4px;
  color: #96999e;
  font-size: clamp(6px, .65vw, 9px);
}
.screen-order strong {
  color: #151719;
  font-size: clamp(14px, 1.7vw, 25px);
}
.screen-stages {
  position: relative;
  margin: 0;
  padding: 0;
  list-style: none;
}
.screen-stages::before {
  content: '';
  position: absolute;
  top: 8px;
  bottom: 9px;
  left: 8px;
  width: 2px;
  background: #c9ccd0;
}
.screen-stages li {
  position: relative;
  display: flex;
  align-items: center;
  gap: 14px;
  min-height: clamp(30px, 3.4vw, 47px);
  color: #91959a;
  font-size: clamp(8px, 1vw, 14px);
  font-weight: 500;
}
.screen-stages li > span {
  position: relative;
  z-index: 1;
  width: 18px;
  height: 18px;
  box-sizing: border-box;
  border: 2px solid #9da1a6;
  border-radius: 50%;
  background: #fbfbfa;
}
.screen-stages li.done > span {
  border-color: var(--brand);
  background: var(--brand);
}
.screen-stages li.active { color: #111; font-weight: 800; }
.screen-stages li.active > span {
  border: 5px solid rgba(253, 81, 25, .2);
  background: var(--brand);
  box-shadow: 0 0 0 2px var(--brand);
}
.screen-message {
  position: absolute;
  top: 42%;
  right: 5%;
  width: 37%;
  box-sizing: border-box;
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 11px;
  align-items: center;
  padding: 4%;
  border-radius: 12px;
  background: #f3f3f2;
  color: #74777c;
}
.tool {
  width: 20px;
  height: 20px;
  color: var(--brand);
}
.tool :deep(svg) { width: 20px; height: 20px; }
.screen-message p { margin: 0; }
.screen-message strong,
.screen-message small { display: block; }
.screen-message strong { color: #3e4145; font-size: clamp(6px, .72vw, 10px); }
.screen-message small { margin-top: 2px; font-size: clamp(5px, .58vw, 8px); }
.screen-message > b { display: none; }
.laptop-base {
  position: relative;
  left: -8%;
  width: 116%;
  height: 42px;
  margin-top: -2px;
  border-radius: 2px 2px 48% 48%;
  background: linear-gradient(180deg, #8b8e91, #e0e1e2 34%, #8b8e92 82%, #343639);
  box-shadow: 0 18px 24px rgba(18, 20, 22, .18);
}
.laptop-base span {
  position: absolute;
  top: 0;
  left: 41%;
  width: 18%;
  height: 8px;
  border-radius: 0 0 11px 11px;
  background: #6e7174;
}
.how {
  margin-top: 24px;
  padding: 38px 42px 42px;
  background: #fafafa;
}
.how h3 {
  margin: 0 0 30px;
  color: #101113;
  font-size: 28px;
  letter-spacing: -.025em;
}
.how ol {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  margin: 0;
  padding: 0;
  list-style: none;
}
.how li {
  display: grid;
  grid-template-columns: 60px 1fr;
  gap: 18px;
  align-items: center;
  min-width: 0;
  padding: 0 34px;
}
.how li:first-child { padding-left: 0; }
.how li:last-child { padding-right: 0; }
.how li + li { border-left: 1px solid #e1e2e3; }
.how-icon {
  width: 60px;
  height: 60px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: #f0f0ef;
  color: var(--brand);
}
.how-icon :deep(svg) { width: 26px; height: 26px; }
.how p { margin: 0; }
.how p > small,
.how p > strong,
.how p > span { display: block; }
.how p > small {
  margin-bottom: 6px;
  color: #85898e;
  font-size: 12px;
  font-weight: 750;
}
.how p > strong {
  color: #141517;
  font-size: 15px;
  line-height: 1.3;
}
.how p > span {
  margin-top: 5px;
  color: #85898e;
  font-size: 13px;
  line-height: 1.35;
}

@media (max-width: 980px) {
  .track-main { min-height: 590px; }
  .track-copy { width: 52%; padding-left: 38px; }
  .laptop { right: -3%; bottom: 24px; width: 51%; }
  .trust { top: 34px; right: 24px; }
  .how li { padding-inline: 20px; }
}

@media (max-width: 760px) {
  .track-cta { padding: 54px 14px; }
  .track-main {
    min-height: 0;
    display: flex;
    flex-direction: column;
    border: 1px solid rgba(18, 20, 22, .05);
    border-radius: 24px;
  }
  .track-scene {
    position: relative;
    inset: auto;
    order: 3;
    display: block;
    width: calc(100% - 24px);
    height: 260px;
    margin: 18px 12px 12px;
    border-radius: 18px;
    object-fit: cover;
    object-position: 76% 58%;
  }
  .track-main::before { display: none; }
  .track-main::after { display: none; }
  .track-copy {
    order: 1;
    width: 100%;
    padding: 34px 22px 0;
  }
  h2 { font-size: clamp(38px, 12vw, 48px); }
  .lead { margin-top: 20px; font-size: 15px; }
  .preview-fields { grid-template-columns: 1fr; margin-top: 24px; }
  .preview-fields > span { min-height: 56px; padding-inline: 12px; font-size: 12px; }
  .check-button { min-height: 56px; }
  .check-button span { right: 40px; margin-left: 0; }
  .trust {
    order: 2;
    position: relative;
    top: auto;
    right: auto;
    width: auto;
    align-self: flex-start;
    min-height: 50px;
    margin: 18px 22px 0;
    padding-inline: 15px;
    font-size: 11px;
  }
  .trust-icon,
  .trust-icon :deep(svg) { width: 20px; height: 20px; }
  .laptop { display: none; }
  .how { margin-top: 14px; padding: 28px 22px; border-radius: 24px; }
  .how h3 { margin-bottom: 22px; font-size: 24px; }
  .how ol { grid-template-columns: 1fr; gap: 0; }
  .how li,
  .how li:first-child,
  .how li:last-child {
    min-height: 92px;
    padding: 14px 0;
  }
  .how li + li { border-left: 0; border-top: 1px solid #e1e2e3; }
  .how-icon { width: 52px; height: 52px; }
  .how-icon :deep(svg) { width: 23px; height: 23px; }
}

@media (max-width: 390px) {
  .preview-fields > span { min-height: 47px; }
}
</style>
