import assert from 'node:assert/strict'
import test from 'node:test'
import { buildAdviceCards, useTrainingAdvice } from '../src/sub-pages/sales-training-sub/useTrainingAdvice.js'
import { getSessionStore } from '../src/stores/session.js'

const plan = {
  title: '价格异议',
  evidence: '别家更便宜',
  customerPsychology: '担心多花钱',
  responseLogic: ['先认可', '了解对比项'],
  taboos: '不要贬低同行',
  solution: '逐项核对套餐',
  talkTrack: '您最在意哪些服务？',
}

function setup(t) {
  const original = globalThis.uni
  const requests = []
  const session = getSessionStore()
  session.setToken('test-token')
  session.setProfile({ roleCode: 'SALES', tenantId: 'test', userId: 'sales' })
  globalThis.uni = {
    getSystemInfoSync: () => ({ SDKVersion: '3.6.6' }),
    request(options) {
      let receive
      const task = {
        options,
        abort() { task.aborted = true },
        onChunkReceived(callback) { receive = callback },
        send(event, data) {
          const frame = new TextEncoder().encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`)
          receive({ data: frame.slice(0, 18).buffer })
          receive({ data: frame.slice(18).buffer })
        },
        finish(data) {
          task.send('result', data)
          options.success({ statusCode: 200 })
        },
      }
      requests.push(task)
      return task
    },
  }
  const qa = useTrainingAdvice()
  t.after(() => {
    qa.clear()
    if (original === undefined) delete globalThis.uni
    else globalThis.uni = original
    session.logout()
  })
  return { qa, requests }
}

test('提问只发送一次，按流式分段生成实战卡，重复提问仍调用接口', t => {
  const { qa, requests } = setup(t)
  qa.question.value = '  '
  assert.equal(qa.ask(), false)
  qa.question.value = ' 别家更便宜怎么办？ '
  assert.equal(qa.ask(), true)
  assert.equal(qa.ask(), false)
  assert.equal(requests.length, 1)
  const [task] = requests
  assert.match(task.options.url, /\/mp\/ai\/customer-follow-up\/expert-advice\/stream$/)
  assert.equal(task.options.enableChunked, true)
  assert.equal(task.options.method, 'POST')
  assert.equal(task.options.header.Authorization, 'Bearer test-token')
  assert.deepEqual(task.options.data, { content: '别家更便宜怎么办？' })
  task.send('issuePlans', [plan])
  assert.equal(qa.streaming.value, true)
  assert.equal(qa.answers.value[0].psych, plan.customerPsychology)
  task.send('section', { field: 'summary', value: '先认可，再对比' })
  assert.equal(qa.answers.value[0].core, '先认可，再对比')
  task.finish({ issuePlans: [plan], talkTracks: [{ content: plan.talkTrack }] })
  assert.equal(qa.streaming.value, false)
  const [card] = qa.answers.value
  assert.equal(card.title, plan.title)
  assert.equal(card.quote, plan.evidence)
  assert.deepEqual(card.logic, plan.responseLogic)
  assert.equal(card.script, plan.talkTrack)
  assert.equal(card.taboo, plan.taboos)
  assert.equal(card.solution, plan.solution)
  qa.ask()
  assert.equal(requests.length, 2)
})

test('清空中止生成，迟到的响应不覆盖新问答；空结果和中断可以重试', t => {
  const { qa, requests } = setup(t)
  qa.question.value = '原问题'
  qa.ask()
  qa.clear()
  assert.equal(requests[0].aborted, true)
  assert.equal(qa.submittedQuestion.value, '')
  qa.question.value = '新问题'
  qa.ask()
  requests[0].finish({ issuePlans: [plan] })
  assert.deepEqual(qa.answers.value, [])
  requests[1].finish({})
  assert.match(qa.error.value, /未生成有效回答/)
  qa.retry()
  assert.deepEqual(requests[2].options.data, { content: '新问题' })
  requests[2].options.fail({ errMsg: 'network error' })
  assert.match(qa.error.value, /网络/)
  qa.retry()
  requests[3].finish({ talkTracks: [{ content: '先问需求' }] })
  assert.equal(qa.error.value, '')
  assert.equal(qa.answers.value[0].script, '先问需求')
})

test('多个问题按标题分配话术，通用建议单独成卡', () => {
  const cards = buildAdviceCards({
    issuePlans: [plan, { problem: '家人意见', solution: '邀请家人到店' }],
    talkTracks: [
      { scenario: '家人意见', content: '家人什么时候方便？' },
      { scenario: '回访', content: '明天再联系您好吗？' },
    ],
    suggestions: [{ title: '跟进', action: '记录回访日期' }],
  }, '如何跟进？')
  assert.equal(cards.length, 3)
  assert.equal(cards[0].script, plan.talkTrack)
  assert.equal(cards[1].script, '家人什么时候方便？')
  assert.equal(cards[2].script, '回访：明天再联系您好吗？')
  assert.deepEqual(cards[2].plays, ['跟进：记录回访日期'])
})
