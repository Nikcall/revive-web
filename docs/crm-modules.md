# Как устроена CRM

Живая система: `/var/www/revive-crm`, адрес `https://crm.revive.su`.

Ниже разделы идут так же, как пункты в меню слева, сверху вниз. У каждого раздела три вещи: что видит человек, какой файл открывать, чего не менять заодно.

Код пока лежит в общих папках, не в `src/modules`. Карта нужна, чтобы править один смысл и не открывать весь проект.

`server/services/moduleRegistry.js` только включает и выключает функции в настройках. Папки он не задаёт.

## Куда смотреть

Экран лежит в `src/pages` и `src/components`. Общие правила для экрана и сервера лежат в `shared/`. Запросы лежат в `server/controllers`. Расчёты и запись в базу лежат в `server/services`. Меню — `src/components/Sidebar.vue`. Адреса экранов — `src/router/index.js`.

Поменяли только экран: в папке CRM выполнить `npm run build`. Процесс `revive-crm` не перезапускать. Поменяли файлы в `server/`: `pm2 restart revive-crm`. Процесс `revive-telegram-bot` не перезапускать.

Чтобы увидеть новый экран, закройте вкладку и откройте CRM заново. В файле `dist/app.html` будет новое имя `app-*.js`.

## 1. Требует внимания

Адрес `#/attention`. Это первый экран после входа.

Человек видит, с какой заявки начать смену: выдача, ремонт, просроченное действие, диагностика.

Файл экрана: `src/pages/AttentionPage.vue`. Текст «что сделать сейчас» берётся из `shared/orderNextAction.js`. Список заявок тот же, что на дашборде: `server/services/analyticsService.js`, запрос `GET /api/analytics/dashboard-summary`.

## 2. Дашборд

Адрес `#/dashboard`.

Сверху счётчики: новые, диагностика, запчасти, готово к выдаче, касса за день. Под ними короткие сигналы: без оплаты, нет следующего действия, долг. Ниже три окна: приёмка, быстрая заявка, склад. Ещё ниже список «С чего начать» и график недели.

Файл экрана: `src/pages/DashboardPage.vue`. Графики: `src/components/dashboard/`. Цифры приходят из того же `analyticsService.js`.

Касса на этой карточке — деньги, которые пришли сегодня, минус деньги, которые ушли сегодня. Вчерашний остаток в ящике сюда не входит.

## 3. Лиды

Адрес `#/leads`.

Это обращения, которые ещё не стали заявкой.

Экран: `src/pages/LeadsPage.vue`. Сервер: `server/controllers/leadsController.js`. Заявки с сайта: `server/controllers/websiteLeadsController.js` и `server/controllers/tildaWebhookController.js`. Статусы лида: `shared/leadStatus.js`. Откуда пришёл человек: `shared/leadAcquisition.js`.

## 4. Заявки

Адрес `#/orders`. Это главный модуль.

Список: `src/pages/OrdersPage.vue`. Карточка в списке: `src/components/OrderCard.vue`. Окно «новая заявка»: `src/components/NewOrderModal.vue`. Открытая заявка: `src/components/OrderDetailPanel.vue`. Ниже сначала путь мастера, потом файлы вкладок.

Сервер заявки: `server/controllers/ordersController.js`. Смена статуса, выдача и привязка устройства: `server/services/orderCompletionService.js`. Следующее действие: `shared/orderNextAction.js`. Суммы заявки: `shared/orderEstimate.js` и `shared/orderMoneySnapshot.js`.

Долг не собирается из предоплаты. Разницу «работа минус оплачено» не называем долгом по зарплате.

### Шапка

Верх открытой заявки. Номер, метки «Срочно», «Гарантия», «Проведена». Кнопки: закрыть, предыдущая, следующая, на весь экран, печать. Под номером строка «что сделать сейчас», имя клиента, «Позвонить» и WhatsApp. Справа сумма и долг. Ниже полоска статусов: Новая, Принята, Диагностика, Ремонт, Ожидание запчастей, Готово, Выдано, Отказ.

Файл шапки: `src/components/orders/OrderDetailHeader.vue`. Смена статуса, печать и переход к другой заявке остаются в `src/components/OrderDetailPanel.vue`: шапка только показывает их и сообщает о нажатии.

### Работы и запчасти

Вкладка «Работы и запчасти». Состав ремонта: работы и запчасти, цены, выбор из прайса.

Файл списка: `src/components/orders/OrderDetailWorks.vue`. Он показывает работы, запчасти, количество, цену и поставку. Кнопки «Работа» и «Запчасть» открывают выбор в `OrderDetailPanel.vue`. Смена статуса запчасти тоже остаётся там.

### Финансы

Вкладка «Финансы». Смета, сколько уже внесено, долг и список оплат по этой заявке. В редактировании заявки тот же блок: скидка, аванс, оплаты, остаток и маржа.

Файл экрана: `src/components/orders/OrderDetailFinance.vue`. Приём оплаты остаётся в `src/components/OrderPaymentsPanel.vue`: экран финансов только показывает его и сообщает, что оплату приняли. Сервер: `server/controllers/orderPaymentsController.js` и `server/services/orderPaymentLedger.js`.

### Документы

Вкладка «Документы» внутри заявки. Печать, версии и проведение по этой заявке.

Файл вкладки: `src/components/orders/OrderDetailDocuments.vue`. Список бланков остаётся в `src/components/DocumentRegistry.vue`: вкладка только показывает его и сообщает, что документ открыли или создали на основании. Сервер: `server/controllers/orderDocumentsController.js`, `server/controllers/documentController.js`, `server/controllers/documentLinksController.js`. Общий каталог бланков: `shared/documentCatalog.js`. Подготовка к печати: `shared/prepareOrderForPrint.js`.

Журнал всех документов мастерской — отдельный пункт меню, раздел 5. Это не та же вкладка.

### История

Вкладка «История» внутри заявки. Что менялось в этой заявке: статус, суммы, работы, комментарии.

Файл вкладки: `src/components/orders/OrderDetailHistory.vue`. Сама лента остаётся в `src/components/OrderHistoryPanel.vue`: вкладка только открывает её для этой заявки.

История устройства — другое место. Она на карточке устройства, раздел 9: `src/components/DeviceHistoryTimeline.vue` и `server/controllers/serviceHistoryController.js`.

### Как мастер ведёт заявку

Полоска статусов и вкладки — разные вещи. Статус говорит, на каком этапе ремонт. Вкладка говорит, какой кусок карточки открыт.

Создать заявку можно двумя дверями.

Обычная дверь — список «Заявки», кнопка новой заявки. Открывается окно `NewOrderModal.vue`. С карточки устройства CRM тоже открывает это окно, а не страницу приёмки.

Вторая дверь — страница `#/intake`, файла `src/pages/IntakeWizardPage.vue`. В меню слева её нет. На ней пять блоков: клиент и телефон, устройство, неисправность, фото, условия ремонта. Кнопка создаёт заявку и возвращает на список. Саму заявку страница не открывает. Фото с обеих дверей после создания записываются в заявку как снимки приёма. Если предоплата больше нуля, мастер выбирает, как приняли деньги: наличные, карта, безнал или онлайн. Без выбора предоплата уходит в кассу как наличные.

Дальше мастер открывает заявку и идёт по вкладкам.

Обзор. Строка «что сделать сейчас», сумма, долг.

Приём. Только просмотр: слова клиента, комплектация, состояние корпуса, аппарат, IMEI или серийный номер, первичная проверка. Проверки: включение, экран, тач, камеры, Face ID или отпечаток, звук, кнопки, зарядка, сеть. «Не проверялось» не значит «работает». Кнопка «Открыть приём» уводит в редактирование. Правила проверки: `shared/intakeEvidence.js`. Экран вкладки: `src/components/OrderWorkspacePanel.vue`, секция `intake`.

Пока статус «Новая» или «Принята» и не заполнены клиент, устройство, неисправность и следующий шаг со сроком, в редактировании висит подсказка «Заполните приём».

Диагностика. Жалоба клиента, уточнение мастера, что уже сделано, следующее действие и срок. Отсюда же регламент и тесты. Та же панель, секция `diagnostics`.

Работы и запчасти, финансы, документы, история — отдельные файлы, они описаны выше.

Редактирование — вкладка `details`. Здесь правят клиента, устройство, неисправность, скидку и следующее действие. Чат: `src/components/OrderChat.vue`. Фото уже созданной заявки: `src/components/OrderPhotos.vue`.

Статусы на полоске, по порядку: Новая, Принята, Диагностика, Ремонт, Ожидание запчастей, Готово, Выдано. В стороне — Отказ. Смена статуса остаётся в панели заявки, не во вкладке «Приём».

### Хранение, обращение и доказательная база

Заявка — не один файл. Карточка в таблице `orders`. Снимки — файлы на сервере и строки `order_photos` с контрольной суммой. Смена статуса — `order_status_log`. Оплаты — касса, не поле «аванс» на заявке. Бланки и снимки печати — документы заявки и журнал мастерской. История устройства — `service_history`: черновик с «Принята» до «Готово», окончательная запись при «Выдано».

Кто видит заявку.

В CRM владелец видит телефон и кассу. Роль мастера телефон клиента не получает и оплату не принимает. Клиент смотрит свою заявку на публичной странице по номеру и телефону: статус, аппарат, жалоба, работы, сумма и публичная заметка. Фото приёмки, первичная проверка и внутренние комментарии туда не отдаются. Долгий токен личного кабинета через поиск по номеру и телефону не выдаётся.

Что считается доказательством и когда оно запечатывается.

Пока статус «Новая», слова клиента, комплектацию, состояние, проверки и фото приёма ещё можно менять и удалять. Как только статус уходит с «Новая», приём фиксируется: эти поля и снимки этапа «приём» больше не меняются. То же делает отдельная команда «зафиксировать приём». «Не проверялось» по-прежнему не значит «работает». Фото ремонта и выдачи живут отдельно и этой печатью не закрываются.

Проведение — другая печать. Метка «Проведена» и складские движения ставятся на «Выдано», а также на скрытые статусы «закрыта», «оплачена» и «завершена». Статус «Готово» склад ещё не проводит. Выдать или закрыть с непогашенным остатком нельзя. Отказ без причины не сохраняется. При «Новая» и «Принята» готовится квитанция. При «Готово» и «Выдано» — квитанция, акт и гарантия, если срок гарантии задан. На выдаче добавляется продажа. Новый бланк не плодится, если содержимое снимка печати не изменилось.

Скидку у проведённой заявки менять нельзя. Долг не выводится из предоплаты. Разницу «работа минус оплачено» долгом по зарплате не называем.

## 5. Журнал

Адрес `#/documents`.

Все документы мастерской списком, не одна заявка.

Экран: `src/pages/DocumentJournalPage.vue`. Та же карточка документа, что во вкладке заявки: `src/components/DocumentRegistry.vue`.

## 6. Клиенты

Адрес `#/clients`. Компании открываются там же: `#/clients?type=company`.

Экран: `src/pages/ClientsPage.vue`. Карточка клиента: `src/components/ClientEditModal.vue`. Сервер: `server/controllers/clientsController.js`. Баланс: `server/services/clientBalanceService.js`. Карточка клиента как единого человека: `server/services/clientMasterService.js`.

## 7. Звонки

Кнопка звонка живёт в заявке и в рабочем дне. Отдельного пункта меню нет.

Экран: `src/components/CallsPanel.vue`. В открытой заявке записи стоят на обзоре и на боковой вкладке «Звонки». Сервер отдаёт разговоры этой заявки и разговоры с телефоном клиента, не показывая номер мастеру. Кнопка «Слушать запись» включает уже сохранённый файл. Сервер: `server/controllers/callsController.js` и `server/controllers/pbxWebhookController.js`. Запись и краткое содержание: `server/services/callRecordingStorage.js`, `server/services/callSummaryService.js`, `server/services/callsService.js`.

АТС и схему звонков из этого раздела не переделываем. Запись уже приходит с PBX.

## 8. Календарь и задачи

Календарь `#/calendar`: `src/pages/CalendarPage.vue`, окно события `src/components/CalendarEventModal.vue`, сервер `server/controllers/calendarEventsController.js`.

Задачи `#/tasks`: `src/pages/TasksPage.vue`, карточка `src/components/tasks/TaskDetailPanel.vue`, сервер `server/controllers/tasksController.js`.

## 9. Склад и устройства

Склад `#/stock`. Остатки, приход, списание.

Экран: `src/pages/StockPage.vue`. Карточка позиции: `src/components/StockItemModal.vue`. Окно прихода: `src/components/warehouse/StockIntakeModal.vue`. Сервер: `server/controllers/warehouseController.js` и `server/controllers/stockIntakeController.js`. Остатки: `shared/stockLedger.js`. Ячейки: `shared/stockBins.js`.

Приход на склад и печать документов — разные действия. Экран склада не создаёт бланк заявки.

Устройства `#/devices`: `src/pages/DevicesPage.vue`, карточка `src/components/devices/DeviceDetailPanel.vue`, сервер `server/controllers/deviceController.js`. История ремонтов устройства — `src/components/DeviceHistoryTimeline.vue`.

Номенклатура `#/nomenclature`: `src/pages/NomenclaturePage.vue`.

Прайс `#/pricelist`: `src/pages/PriceListPage.vue`, куски в `src/components/pricelist/`, сервер `server/controllers/pricelistController.js`, сроки `shared/pricelistDuration.js`.

Короткие справочники, каждый своей страницей в `src/pages/`: категории `#/categories`, единицы `#/units`, неисправности `#/problems`, сборники `#/compendiums`.

## 10. Гарантия и возвраты

Гарантия `#/warranty`: `src/pages/WarrantyPage.vue`. Плашку «гарантия действует» показываем только когда ремонт уже выдан, срок задан и дата ещё не прошла.

Возвраты `#/returns`: `src/pages/ReturnsPage.vue`, окно `src/components/ReturnEditModal.vue`, сервер `server/controllers/returnsController.js`.

Страница для клиента `#/track/:token`: `src/pages/TrackOrderPage.vue`. Сервер: `/api/public/order` и `server/services/trackLookupAccess.js`.

## 11. Финансы

Адрес `#/finance`. Сборка вкладок: `src/pages/FinancePage.vue`. Куски уже лежат отдельно в `src/components/finance/`. Запросы: `server/controllers/financeRoutes.js`.

День кассы: `FinanceCashDayOverview.vue`. Лента операций: `FinanceCashLedger.vue`. Смены и Z-отчёт: `FinanceShiftHistory.vue` и `src/components/ShiftCloseModal.vue`. Счета: `FinanceInvoicesTab.vue`, `InvoiceModal.vue`, оплата картой `server/controllers/tinkoffController.js`. Вложения в оснащение: `FinanceInvestments.vue` и `server/controllers/investmentsController.js`.

Аудитор ищет расхождения денег: `FinanceSmartAudit.vue` и `server/services/smartFinanceAuditor.js`. Второй такой блок не добавляем.

Ядро считает очередь и запас запчастей по уже накопленным заявкам: `FinanceModel.vue` и `server/services/reviveIntelligence.js`, запрос `GET /api/finance/intelligence`. Точную вероятность не показываем, если примеров меньше восьми. Устройство, которое ещё на гарантии, успешным ремонтом не считаем.

## 12. Отчёты, оснащение, маркетинг, аналитика

Отчёты `#/reports`: `src/pages/ReportsPage.vue`, выгрузка `server/controllers/exportController.js`.

Оснащение `#/directions`: `src/pages/DirectionsPage.vue`, карточка направления `src/pages/DirectionDetailPage.vue`, сервер `server/controllers/equipmentController.js`, справочник затрат `shared/equipmentCostsReference.js`.

Маркетинг `#/marketing`: страница `src/pages/MarketingPage.vue`, уже вынесенные блоки `src/components/marketing/`. Яндекс и Авито: `server/services/yandexDirectService.js`, `server/services/yandexWordstatService.js`, `server/services/avitoAdsService.js`.

Radar `#/radar`: `src/pages/RadarPage.vue`, `server/controllers/radarController.js`, `server/services/radarStore.js`.

Аналитика `#/analytics`: `src/pages/AnalyticsPage.vue`, `server/controllers/analyticsController.js`, `server/services/analyticsService.js`, когорты `server/services/pnlLtvAnalyticsService.js`.

## 13. База знаний и настройки

База знаний `#/knowledge`: `src/pages/KnowledgePage.vue`, `server/controllers/knowledgeController.js`.

Настройки `#/settings`: `src/pages/SettingsPage.vue`. Подключения: `src/components/IntegrationsSettings.vue`. Безопасность: `src/components/SecuritySettings.vue`. Сервер: `server/controllers/settingsController.js`.

Вход: `src/pages/LoginPage.vue`, адрес сервера `/auth`.

Импорт `#/import`: `src/pages/ImportPage.vue`, `server/controllers/importController.js`.

Пароли и ключи в этот файл не записываем.

## Что уже можно править отдельно

Финансы, маркетинг, складской приход, карточка устройства, карточка задачи, графики дашборда и куски прайса уже лежат в своих папках внутри `src/components/`.

Карточка заявки уже разрезана по плану: шапка, работы и запчасти, финансы, документы, история. Приём, диагностика, редактирование и чат остаются в `OrderDetailPanel.vue`. Одним куском пока остаются список заявок, окно новой заявки, страница приёмки, журнал документов, настройки и страница маркетинга.
