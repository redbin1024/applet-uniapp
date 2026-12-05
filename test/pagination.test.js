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
  finishOldPage({ rows: ['旧数据'] })
  await oldPage
  assert.deepEqual(page.items.value, ['新数据'])
  assert.equal(page.loading.value, false)
})
