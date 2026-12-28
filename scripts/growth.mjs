import { readFileSync, writeFileSync, renameSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
import assert from 'node:assert/strict'

const file = fileURLToPath(new URL('../docs/growth/history.json', import.meta.url))
const today = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Yekaterinburg' }).format(new Date())

function shift(day, n) {
  const d = new Date(day + 'T00:00:00Z')
  assert.ok(Number.isFinite(+d) && d.toISOString().slice(0,10) === day, 'Неверная дата')
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0,10)
}

export function periods(day) {
  return { before: [shift(day,-28), shift(day,-1)], after: [shift(day,1), shift(day,28)] }
}

export function query(item) {
  assert.ok(item.release, 'Выпуск не опубликован')
  const {before,after} = periods(item.release.date)
  assert.ok(/^WEB-\d+$/.test(item.id))
  assert.ok(item.paths.length && item.paths.every(p => /^\/[a-z0-9/-]*$/.test(p)))
  const paths = item.paths.map(p => "('" + p + "')").join(', ')
  return `BEGIN READ ONLY;
SET LOCAL TIME ZONE 'Asia/Yekaterinburg';
WITH periods(period,first_day,last_day) AS (
  VALUES ('before', DATE '${before[0]}', DATE '${before[1]}'),
         ('after', DATE '${after[0]}', DATE '${after[1]}')
), pages(path) AS (VALUES ${paths}, ('*')),
entries AS (
  SELECT id, createdat, coalesce(nullif(rtrim(regexp_replace(
    split_part(split_part(coalesce(nullif(landing_page,''),page_url), '?', 1), '#', 1),
    '^https?://(www[.])?revive[.]su(/|$)', '/', 'i'), '/'), ''), '/') AS path
  FROM leads
  WHERE source='website' AND isdeleted IS NOT TRUE
    AND createdat >= DATE '${before[0]}' AND createdat < DATE '${after[1]}' + 1
), counts AS (
  SELECT period, pages.path, count(e.id) AS n
  FROM periods CROSS JOIN pages
  LEFT JOIN entries e ON e.createdat >= first_day AND e.createdat < last_day + 1
    AND (pages.path='*' OR pages.path=e.path)
  GROUP BY period, pages.path
), totals AS (
  SELECT period, json_object_agg(path,n) AS vals FROM counts GROUP BY period
)
SELECT json_build_object('id','${item.id}','release','${item.release.date}',
  'asOf',CURRENT_DATE,'counts',json_object_agg(period,vals)) FROM totals;
ROLLBACK;`
}

export function check(item, result, now = today()) {
  assert.equal(result.id, item.id)
  assert.equal(result.release, item.release.date)
  assert.ok(shift(result.asOf,0) > periods(result.release).after[1] && result.asOf <= now,
    'Нужны полные 28 дней после выпуска и корректная дата выгрузки')
  const counts = {}
  for (const key of ['before','after']) {
    const row = result.counts[key]
    const fields = [...item.paths,'*']
    assert.deepEqual(Object.keys(row).sort(), fields.sort())
    assert.ok(fields.every(p => Number.isSafeInteger(row[p]) && row[p] >= 0))
    assert.ok(item.paths.reduce((sum,p) => sum + row[p],0) <= row['*'])
    counts[key] = row
  }
  return {asOf:result.asOf,counts,note:''}
}

export function report(item) {
  const lines = [item.id + ' · ' + item.title, item.changes, item.hypothesis, item.context]
  if (!item.release) return [...lines,'Не опубликовано. После проверки на сайте записать дату и ревизию.'].join('\n')
  const {date,revision} = item.release
  const p = periods(date)
  lines.push('Выпуск ' + date + ' · ' + revision, p.before.join(' — ') + ' / ' + p.after.join(' — '))
  if (!item.reviews.length) lines.push('Сравнение с ' + shift(date,29) + '. Данные CRM ещё не внесены.')
  for (const {asOf,counts,note} of item.reviews) {
    lines.push('Снимок ' + asOf + ' · заявки website')
    for (const path of [...item.paths,'Итого по страницам','*']) {
      const count = row => row[path] ?? item.paths.reduce((sum,key) => sum + row[key],0)
      const a = count(counts.before), b = count(counts.after)
      lines.push((path==='*'?'Весь сайт':path) + '  ' + a + ' → ' + b + ' (' + (b>a?'+':'') + (b-a) + ')')
    }
    if (note) lines.push(note)
  }
  return lines.join('\n')
}

function run([command='show', id, value, revision]) {
  const history = JSON.parse(readFileSync(file,'utf8'))
  assert.equal(new Set(history.map(i=>i.id)).size, history.length, 'Повтор ID')
  const items = history.filter(i => !id || i.id === id)
  assert.ok(items.length, 'Выпуск не найден')
  if (command === 'show' || command === 'studio') {
    for (const item of items) {
      if (command === 'show') console.log(report(item) + '\n')
      else console.log(JSON.stringify({
        title: item.id + ' · ' + item.title, area: 'SEO и лиды · revive.su',
        summary: report(item), verification: item.context,
        next: !item.release ? 'Проверить публикацию и записать дату и ревизию'
          : item.reviews.length ? 'Сверить поисковые переходы и обработку обращений'
          : 'Получить агрегаты CRM с ' + shift(item.release.date,29),
      },null,2))
    }
    return
  }
  assert.ok(id, 'Укажите WEB-ID')
  const [item] = items
  if (command === 'sql') return console.log(query(item))
  if (command === 'release') {
    assert.ok(!item.release && revision?.trim() && shift(value,0) >= item.date && value <= today(),
      'Проверьте дату и ревизию. Повторный выпуск фиксируется с новым ID.')
    item.release = {date:value, revision}
  } else if (command === 'record') {
    const review = check(item, JSON.parse(readFileSync(value,'utf8').replace(/^\uFEFF/,'')))
    assert.ok(!item.reviews.some(r => r.asOf === review.asOf), 'Снимок за эту дату уже есть')
    item.reviews.push(review)
  } else throw Error('Команды: show, studio, release, sql, record')
  writeFileSync(file+'.tmp',JSON.stringify(history,null,2)+'\n',{flag:'wx'})
  renameSync(file+'.tmp',file)
  console.log(report(item))
}

if (resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { run(process.argv.slice(2)) } catch (e) { console.error(e.message); process.exitCode = 1 }
}
