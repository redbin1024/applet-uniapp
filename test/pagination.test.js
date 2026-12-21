import assert from 'node:assert/strict'
import test from 'node:test'
import { usePagination } from '../src/composables/usePagination.js'

test('分页请求失败后重试原页，并按客户 ID 合并重复数据', async () => {
  const calls = []
  const page = usePagination(async number => {
    calls.push(number)
    if (calls.length === 2) throw new Error('网络异常')
    if (number === 1) return { rows: [{ id: 1 }, { id: 2 }] }
    return { rows: [{ id: 2, refreshed: true }] }
  }, { pageSize: 2, key: 'id' })

  await page.loadMore()
  await page.loadMore()
  assert.equal(page.error.value.message, '网络异常')
  await page.loadMore()
  assert.deepEqual(calls, [1, 2, 2])
  assert.deepEqual(page.items.value, [{ id: 1 }, { id: 2, refreshed: true }])
  assert.equal(page.hasMore.value, false)
})

test('刷新发起的新请求优先于尚未返回的旧请求', async () => {
  let finishOldPage
  let calls = 0
  const page = usePagination(() => {
    if (++calls === 1) return new Promise(resolve => { finishOldPage = resolve })
    return { rows: ['新数据'], total: 1 }
  })

  const oldPage = page.loadMore()
  await page.refresh()
  finishOldPage({ rows: ['旧数据'], total: 99 })
  await oldPage
  assert.deepEqual(page.items.value, ['新数据'])
  assert.equal(page.totalCount.value, 1)
  assert.equal(page.loading.value, false)
})

test('同日多次跟进分别展示，翻页失败保留已读记录与总数，重试后补齐', async () => {
  const calls = []
  const rows = Array.from({ length: 11 }, (_, i) => ({
    followUpDate: '2026-12-10 00:00:00', notes: '第' + (11 - i) + '次跟进',
  }))
  const history = usePagination(async number => {
    calls.push(number)
    if (calls.length === 2) throw new Error('网络异常')
    return { rows: number === 1 ? rows.slice(0, 10) : rows.slice(10), total: '11' }
  })
  await history.refresh()
  assert.equal(history.totalCount.value, 11)
  assert.equal(history.hasMore.value, true)
  await Promise.all([history.loadMore(), history.loadMore()])
  assert.equal(history.error.value.message, '网络异常')
  assert.equal(history.totalCount.value, 11)
  assert.deepEqual(history.items.value, rows.slice(0, 10))
  await history.loadMore()
  assert.equal(history.error.value, null)
  assert.deepEqual(history.items.value, rows)
  assert.equal(history.hasMore.value, false)
  assert.deepEqual(calls, [1, 2, 2])
})
