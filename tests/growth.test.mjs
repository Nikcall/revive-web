import test from 'node:test'
import assert from 'node:assert/strict'
import { check, query, periods, report } from '../scripts/growth.mjs'

const item = {
  id:'WEB-099', paths:['/pc','/mac'], reviews:[],
  release:{ date:'2026-12-28', revision:'example' },
}
const result = {
  id:item.id, release:item.release.date, asOf:'2027-01-26',
  counts:{ before:{'/pc':0,'/mac':1,'*':4}, after:{'/pc':3,'/mac':0,'*':6} },
}

test('28 full days on both sides, excluding release day', () => {
  assert.deepEqual(periods(item.release.date), {
    before:['2026-11-30','2026-12-27'], after:['2026-12-29','2027-01-25'],
  })
  assert.throws(() => query({...item,release:null}))
  assert.throws(() => periods('2026-02-29'))
  const sql = query(item)
  assert.match(sql,/BEGIN READ ONLY/)
  assert.match(sql,/source='website' AND isdeleted IS NOT TRUE/)
  assert.match(sql,/2027-01-25/)
  assert.doesNotMatch(sql,/phone|email|customer/i)
})

test('incomplete or mismatched snapshots cannot be recorded', () => {
  for (const patch of [{id:'WEB-002'},{release:'2026-12-27'},{asOf:'2027-01-25'},
    {counts:{...result.counts,after:{'*':2}}},
    {counts:{...result.counts,after:{'/pc':2,'/mac':1,'*':1}}}]) {
    assert.throws(() => check(item,{...result,...patch},result.asOf))
  }
})

test('report separates service and site totals and handles zero baseline', () => {
  const review = check(item,result,result.asOf)
  const output = report({...item,reviews:[review]})
  assert.ok(output.includes('/pc  0 → 3 (+3)'))
  assert.ok(output.includes('Итого по страницам  1 → 3 (+2)'))
  assert.ok(output.includes('Весь сайт  4 → 6 (+2)'))
})
