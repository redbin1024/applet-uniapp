import assert from 'node:assert/strict'
import test from 'node:test'
import { ref } from 'vue'
import { getSessionStore } from '../src/stores/session.js'
import { useTrainingCards } from '../src/sub-pages/sales-training-sub/useTrainingCards.js'

const cards = [
  { id: 'S1-013', title: '多送五天', scene: '价格异议', script: '先算笔账。', ref: ['S2-007'] },
  { id: 'S2-007', title: '老店装修', scene: '价值塑造', script: '先看看服务。' },
  { id: 'S1-001', title: '成本', scene: '价格异议', script: '咱们一起核对。' },
]

function setup(t) {
  const requests = []
  const scrolls = []
  const session = getSessionStore()
  session.setToken('test-token')
  const previousUni = globalThis.uni
  const previousWx = globalThis.wx
  globalThis.uni = { request: options => requests.push(options) }
  globalThis.wx = { pageScrollTo: options => scrolls.push(options.selector) }
  const question = ref('')
  const catalog = useTrainingCards(question)
  t.after(() => {
    catalog.dispose()
    session.logout()
    if (previousUni === undefined) delete globalThis.uni
    else globalThis.uni = previousUni
    if (previousWx === undefined) delete globalThis.wx
    else globalThis.wx = previousWx
  })
  function respond(data) {
    requests.at(-1).success({ statusCode: 200, data: { code: 200, data } })
  }
  return { catalog, requests, respond, scrolls, question }
}

test('实战卡沿用登录会话和后台排名，场景按钮按原顺序去重，筛选不改变排名', async t => {
  const { catalog, requests, respond, scrolls } = setup(t)
  const pending = catalog.loadCards('S1-001')
  assert.equal(catalog.loading.value, true)
  await catalog.loadCards()
  assert.equal(requests.length, 1)
  assert.equal(requests[0].method, 'GET')
  assert.match(requests[0].url, /\/mp\/ai\/customer-sales-knowledge\/training-cards$/)
  assert.equal(requests[0].header.Authorization, 'Bearer test-token')
  respond(cards)
  await pending
  assert.equal(catalog.total.value, 3)
  assert.equal(catalog.systemTotal.value, 0)
  assert.deepEqual(catalog.scenes.value, ['价值塑造', '价格异议'])
  assert.deepEqual(catalog.filteredCards.value, cards)
  assert.deepEqual(scrolls, [])
  await catalog.pageReady()
  assert.deepEqual(scrolls, ['#card-S1-001'])
  assert.equal(catalog.expandedIds.value['S1-001'], true)
  catalog.onSelectScene('价格异议')
  assert.deepEqual(catalog.filteredCards.value, [cards[0], cards[2]])
  await catalog.onOpenRelated(cards[0].ref[0])
  assert.equal(catalog.scene.value, '')
  assert.equal(catalog.expandedIds.value['S2-007'], true)
  await catalog.onOpenRelated('missing')
  assert.deepEqual(scrolls, ['#card-S1-001', '#card-S2-007'])
})

test('先完成页面渲染再失败重试，定位只执行一次，并能按系统标识筛选', async t => {
  const { catalog, requests, respond, scrolls } = setup(t)
  const pending = catalog.loadCards('S2-007')
  await catalog.pageReady()
  requests[0].fail({})
  await pending
  assert.match(catalog.loadError.value, /网络/)
  assert.equal(catalog.loading.value, false)
  assert.deepEqual(scrolls, [])
  const retry = catalog.loadCards()
  const extra = { id: 'S9-123', scene: '新场景', title: '新标题', sys: true }
  respond([extra, ...cards])
  await retry
  assert.equal(catalog.loadError.value, '')
  assert.deepEqual(scrolls, ['#card-S2-007'])
  assert.deepEqual(catalog.scenes.value, ['价值塑造', '价格异议', '新场景'])
  assert.equal(catalog.systemTotal.value, 1)
  catalog.onToggleSystem()
  assert.deepEqual(catalog.filteredCards.value, [extra])
})

test('区分接口异常和空列表，均不回退到离线卡', async t => {
  const { catalog, respond } = setup(t)
  const invalid = catalog.loadCards()
  respond(null)
  await invalid
  assert.match(catalog.loadError.value, /数据异常/)
  const empty = catalog.loadCards()
  respond([])
  await empty
  assert.equal(catalog.loadError.value, '')
  assert.equal(catalog.total.value, 0)
  assert.deepEqual(catalog.scenes.value, [])
})

test('加载过程中提问或退出页面时，迟到的响应不会触发卡片定位', async t => {
  const { catalog, respond, scrolls, question } = setup(t)
  const pending = catalog.loadCards('S1-013')
  await catalog.pageReady()
  question.value = '如何介绍服务？'
  respond(cards)
  await pending
  assert.deepEqual(scrolls, [])
  question.value = ''
  const late = catalog.loadCards('S2-007')
  catalog.dispose()
  respond([cards[1]])
  await late
  assert.deepEqual(scrolls, [])
  assert.deepEqual(catalog.filteredCards.value, cards)
})
