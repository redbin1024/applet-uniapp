import test from 'node:test'
import assert from 'node:assert/strict'
import { formatInternalFollowUp } from '../src/utils/followUp.js'
import { fetchInternalFollowUps } from '../src/api/internal.js'
import { getSessionStore } from '../src/stores/session.js'

test('自营跟进将同日工作日志的日期和正文分行展示，保留原文和正文中的其他日期', () => {
  for (const prefix of ['11.6 工作日志：', '11-06 工作日志: ', '11-06 ']) {
    const content = '已电话沟通，\n约 11.12 再联系'
    const row = { notes: prefix + content, followUpDate: '2026-11-06 00:00:00', issueSummary: '已约回访' }
    assert.deepEqual(formatInternalFollowUp(row), {
      ...row, displayDate: '2026-11-06', displayNotes: content,
    })
  }
})

test('手工跟进、不同日期和空正文均不误删，不拿总结顶替原文', () => {
  for (const [followUpDate, notes] of [
    ['2026-11-06 18:35:20', '11-06 计划下次沟通'],
    ['2026-11-06 00:00:00', '11.5 工作日志：回访'],
    ['2026-11-06 00:00:00', '11.06 万的预算'],
    ['2026-11-06 00:00:00', '11.6 工作日志：'],
    ['2026-11-06 00:00:00', null],
  ]) {
    const item = formatInternalFollowUp({ followUpDate, notes, issueSummary: '另有总结' })
    assert.equal(item.displayDate, followUpDate)
    assert.equal(item.displayNotes, notes || '')
  }
})

test('详情和完整历史按同一客户长 ID 加载，保留分页、作者和每次跟进正文', async t => {
  const session = getSessionStore()
  const prev = globalThis.uni
  const { token, profile } = session
  t.after(() => {
    globalThis.uni = prev
    session.token = token
    session.profile = profile
  })
  session.token = 'test'
  session.profile = { businessType: 'INTERNAL_SALES', tenantId: 'test', roleCode: 'BOSS' }
  const requests = []
  const customerId = '1999999999999999999'
  globalThis.uni = {
    request({ url, data, success }) {
      requests.push([url, data.pageNum])
      const rows = data.pageNum === 1 ? [
        { followUpDate: '2026-12-03 00:00:00', notes: '12-03 再次沟通', author: '销售甲' },
        { followUpDate: '2026-12-02 00:00:00', notes: '12-02 首次沟通', author: '销售乙' },
      ] : []
      success({ statusCode: 200, data: { code: 200, data: { rows, total: '2' } } })
    },
  }
  const page = await fetchInternalFollowUps(customerId)
  assert.equal(page.total, 2)
  assert.deepEqual(page.rows.map(r => [r.displayDate, r.displayNotes, r.author]), [
    ['2026-12-03', '再次沟通', '销售甲'], ['2026-12-02', '首次沟通', '销售乙'],
  ])
  assert.deepEqual((await fetchInternalFollowUps(customerId, 2)).rows, [])
  assert.deepEqual(requests.map(([url, n]) => [new URL(url).pathname, n]), [
    ['/mp/internal/leads/' + customerId + '/follow', 1], ['/mp/internal/leads/' + customerId + '/follow', 2],
  ])
})
