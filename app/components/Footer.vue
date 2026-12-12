<script setup lang="ts">
import type { CmsContacts, CmsNavItem, CmsSettings } from '~/types/cms'

const props = defineProps<{
  settings: CmsSettings
  contacts: CmsContacts
}>()

const year = new Date().getFullYear()
const services = computed(() => props.settings.nav?.find((item) => item.children?.length)?.children || [] as CmsNavItem[])
function openAnalyticsSettings() {
  window.dispatchEvent(new Event('revive:open-analytics-settings'))
}
</script>

<template>
  <footer class="ft">
    <div class="wrap inner">
      <div class="brand">
        <p class="logo"><BrandText text="REVIVE" tone="light" /></p>
        <p class="tag">Техника снова в деле</p>
        <p class="about">Ремонт компьютеров, ноутбуков, смартфонов и другой техники в Сургуте.</p>
        <div class="soc">
          <a :href="contacts.phone_href" aria-label="Телефон"><SocialIcon name="phone" variant="glyph" /></a>
          <a :href="contacts.telegram" target="_blank" rel="nofollow" aria-label="Telegram"><SocialIcon name="telegram" variant="glyph" /></a>
          <a :href="contacts.whatsapp" target="_blank" rel="nofollow" aria-label="WhatsApp"><SocialIcon name="whatsapp" variant="glyph" /></a>
          <a v-if="contacts.max" :href="contacts.max" target="_blank" rel="nofollow" aria-label="MAX"><SocialIcon name="max" variant="glyph" /></a>
          <a :href="contacts.vk" target="_blank" rel="nofollow" aria-label="VK"><SocialIcon name="vk" variant="glyph" /></a>
        </div>
      </div>
      <div>
        <p class="col-title">Услуги</p>
        <ul>
          <li><NuxtLink to="/uslugi">Все устройства</NuxtLink></li>
          <li v-for="item in services.slice(0, 10)" :key="item.href">
            <NuxtLink :to="item.href">{{ item.label }}</NuxtLink>
          </li>
          <li><NuxtLink to="/prices">Цены</NuxtLink></li>
        </ul>
      </div>
      <div>
        <p class="col-title">Клиентам</p>
        <ul>
          <li><a href="/#services">Как проходит ремонт</a></li>
          <li><NuxtLink to="/track">Статус ремонта</NuxtLink></li>
          <li><NuxtLink to="/b2b">Для бизнеса</NuxtLink></li>
          <li><a href="/#faq">Вопросы и ответы</a></li>
          <li><NuxtLink to="/privacy">Конфиденциальность</NuxtLink></li>
          <li><button type="button" class="privacy-settings" @click="openAnalyticsSettings">Настройки аналитики</button></li>
          <li><NuxtLink to="/oferta">Публичная оферта</NuxtLink></li>
        </ul>
      </div>
      <div>
        <p class="col-title">Компания</p>
        <ul>
          <li><a href="/#about">О нас</a></li>
          <li><NuxtLink to="/contacts">Контакты</NuxtLink></li>
          <li><NuxtLink to="/cases">Кейсы</NuxtLink></li>
          <li><NuxtLink to="/articles">Статьи</NuxtLink></li>
        </ul>
        <p class="place">Сургут</p>
        <p class="meta"><a :href="contacts.phone_href">{{ contacts.phone }}</a> · городской</p>
        <p class="meta">{{ contacts.hours }}</p>
        <p class="meta">{{ contacts.email }}</p>
      </div>
    </div>
    <div class="wrap bottom">
      <p>© {{ year }}. Все права защищены.</p>
    </div>
    <p class="wrap disclaimer">
      Независимая мастерская. Упомянутые товарные знаки принадлежат их правообладателям.
    </p>
  </footer>
</template>

<style scoped>
.ft {
  background: #111;
  color: #fff;
  padding: 36px 0 28px;
  font-size: 14px;
  line-height: 1.6;
}
.inner {
  display: grid;
  grid-template-columns: 1.3fr 1fr 1fr 1.1fr;
  gap: 32px 28px;
  padding-bottom: 28px;
}
.logo {
  font-size: 22px;
  font-weight: 800;
  letter-spacing: -0.04em;
}
.tag {
  margin: 6px 0 12px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.45);
}
.about {
  max-width: 260px;
  color: rgba(255, 255, 255, 0.55);
  margin-bottom: 16px;
}
.soc {
  display: flex;
  gap: 8px;
}
.soc a {
  width: 36px;
  height: 36px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.06);
  color: #fff;
}
.soc a:hover { color: var(--brand); }
.col-title {
  font-size: 13px;
  font-weight: 700;
  margin-bottom: 12px;
}
ul { list-style: none; display: grid; gap: 8px; }
  a { color: rgba(255, 255, 255, 0.72); }
a:hover { color: #fff; }
.privacy-settings {
  padding: 0;
  border: 0;
  background: transparent;
  color: rgba(255, 255, 255, 0.72);
  font: inherit;
  cursor: pointer;
  text-align: left;
}
.privacy-settings:hover { color: #fff; }
.place {
  margin-top: 18px;
  font-weight: 700;
}
  .meta { color: rgba(255, 255, 255, 0.55); font-size: 13px; }
.bottom {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding-top: 16px;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  color: rgba(255, 255, 255, 0.38);
  font-size: 12px;
}
.disclaimer {
  margin-top: 12px;
  font-size: 11px;
  color: rgba(255, 255, 255, 0.28);
  line-height: 1.5;
}
@media (max-width: 980px) {
  .inner { grid-template-columns: 1fr 1fr; }
}
@media (max-width: 560px) {
  .inner {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 24px 18px;
  }
  .inner > div { min-width: 0; }
  .about { font-size: 13px; }
  .bottom { flex-direction: column; }
}
@media (max-width: 390px) {
  .inner { grid-template-columns: 1fr; }
}
</style>
