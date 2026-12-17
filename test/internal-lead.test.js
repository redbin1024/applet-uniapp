import test from 'node:test'
import assert from 'node:assert/strict'
import { intentLevels, leadForm, saveLead } from '../src/sub-pages/internal/leadForm.js'

const customerId = '1999999999999999999'
const profile = { name: '张女士', tel: '', centerName: '测试中心', channelId: '12', notes: '' }

test('录入与编辑使用相同的三档意向，并保留历史客资的空意向', () => {
  assert.deepEqual(intentLevels, ['高意向', '中意向', '低意向'])
  assert.equal(leadForm().intent, '低意向')
  assert.equal(leadForm({ ...profile, intent: null }).intent, '')
  for (const intent of intentLevels) {
    assert.deepEqual(leadForm({ ...profile, intent, salesId: 1, customerId }), { ...profile, intent })
  }
})

test('支持意向的接口一次提交完整客资，未改变意向的编辑不覆盖后台新值', async () => {
  const options = { intentLevels }
  const calls = []
  const api = async (...args) => { calls.push(args); return customerId }
  for (const intent of intentLevels) {
    const form = { ...profile, intent }
    assert.deepEqual(await saveLead(api, { form, options }), { customerId })
    assert.deepEqual(calls.shift(), ['leads', form, 'POST'])
    await saveLead(api, { id: customerId, form, originalIntent: intent, options })
    assert.deepEqual(calls.shift(), ['leads/' + customerId, profile, 'POST'])
    await saveLead(api, { id: customerId, form, originalIntent: '', options })
    assert.deepEqual(calls.shift(), ['leads/' + customerId, form, 'POST'])
  }
  assert.equal(calls.length, 0)
})

test('旧接口新增高、中意向后使用原始长 ID 更新状态，低意向无需补写', async () => {
  const calls = []
  const api = async (...args) => { calls.push(args); return customerId }
  for (const intent of intentLevels) {
    await saveLead(api, { form: { ...profile, intent }, options: {} })
    assert.deepEqual(calls.shift(), ['leads', profile, 'POST'])
    if (intent !== '低意向') {
      assert.deepEqual(calls.shift(), ['leads/' + customerId + '/state', { intent }, 'POST'])
    }
    assert.equal(calls.length, 0)
  }
})

test('旧接口补写失败保留已建档 ID，重试改成低意向也不会再次新建', async () => {
  const calls = []
  const failure = new Error('写入超时')
  const api = async (...args) => {
    calls.push(args)
    if (calls.length === 2) throw failure
    return customerId
  }
  const form = { ...profile, intent: '高意向' }
  const result = await saveLead(api, { form, options: {} })
  assert.deepEqual(result, { customerId, intentError: failure })
  form.intent = '低意向'
  await saveLead(api, { id: result.customerId, form, options: {} })
  assert.deepEqual(calls.map(([path]) => path), [
    'leads', 'leads/' + customerId + '/state', 'leads/' + customerId, 'leads/' + customerId + '/state',
  ])
  assert.deepEqual(calls[3][1], { intent: '低意向' })
})
