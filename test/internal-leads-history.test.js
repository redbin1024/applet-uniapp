import test from 'node:test'
import assert from 'node:assert/strict'
import { effectScope, nextTick, reactive } from 'vue'
import { useLeadHistory } from '../src/sub-pages/internal/useLeadHistory.js'

function card(t, fetchPage) {
  const props = reactive({ customerId: '1999999999999999999', lastFollow: null, revision: 0 })
  const scope = effectScope()
  const history = scope.run(() => useLeadHistory(props, fetchPage))
  t.after(() => scope.stop())
  return { props, scope, ...history }
}

test('客资卡片仅在首次展开时读跟进，折叠保留页数，末页不再请求', async t => {
  const requests = []
  const log = card(t, async (id, page) => {
    requests.push([id, page])
    return { rows: [{ id: page }], total: '2' }
  })
  assert.equal(log.expanded.value, false)
  assert.equal(requests.length, 0)
  const first = log.toggle()
  log.toggle()
  log.toggle()
  await first
  assert.deepEqual(requests, [[log.props.customerId, 1]])
  await Promise.all([log.loadMore(), log.loadMore()])
  log.toggle()
  await log.toggle()
  await log.loadMore()
  assert.deepEqual(log.page.value.rows, [{ id: 1 }, { id: 2 }])
  assert.deepEqual(requests.map(r => r[1]), [1, 2])
})

test('筛选换客户和卸载时，过期的跟进响应不能覆盖当前客户或触发续页', async t => {
  const pending = []
  const log = card(t, () => new Promise(resolve => pending.push(resolve)))
  const old = log.toggle()
  log.props.customerId = '202'
  await nextTick()
  assert.equal(log.expanded.value, false)
  const fresh = log.toggle()
  pending[1]({ rows: [], total: 0 })
  await fresh
  pending[0]({ rows: [{ id: 1 }], total: 1 })
  await old
  assert.equal(log.page.value.total, 0)
  assert.deepEqual(log.page.value.rows, [])
  log.props.customerId = '303'
  await nextTick()
  const late = log.toggle()
  log.scope.stop()
  pending[2]({ rows: [{ id: 2 }], total: 2 })
  await late
  assert.equal(log.page.value, null)
})

test('首次与翻页失败均可原页重试，翻页失败时保留记录', async t => {
  let failure = true
  const log = card(t, async (_, n) => {
    if (failure) throw new Error('请求失败')
    return { rows: [{ id: n }], total: 2 }
  })
  await log.toggle()
  assert.equal(log.error.value, '请求失败')
  failure = false
  await log.retry()
  assert.equal(log.error.value, '')
  failure = true
  await log.loadMore()
  assert.deepEqual(log.page.value.rows, [{ id: 1 }])
  failure = false
  await log.retry()
  assert.deepEqual(log.page.value.rows, [{ id: 1 }, { id: 2 }])
})

test('新跟进写入后展开的卡片实时更新，已折叠的留到下次展开再加载', async t => {
  let count = 0
  const log = card(t, async () => ({ rows: [{ id: ++count }], total: 1 }))
  await log.toggle()
  log.props.revision++
  await nextTick()
  await new Promise(resolve => setImmediate(resolve))
  assert.equal(log.page.value.rows[0].id, 2)
  log.toggle()
  log.props.lastFollow = '2026-12-24 14:30:00'
  await nextTick()
  assert.equal(count, 2)
  assert.equal(log.page.value, null)
  await log.toggle()
  assert.equal(log.page.value.rows[0].id, 3)
})
