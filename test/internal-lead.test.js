import test from 'node:test'
import assert from 'node:assert/strict'
import { directions, intentLevels, internalSources, leadForm, saveLead, sourcePersonField } from '../src/sub-pages/internal/leadForm.js'
import { getSessionStore } from '../src/stores/session.js'

const customerId = '1999999999999999999'
const profile = {
  name: '张女士', tel: '', centerName: '测试中心', channelId: '12', notes: '',
  province: '', city: '', district: '', directions: ['系统', '直播'], basicNotes: '门店即将开业',
  trafficDiscussed: false, trafficRemark: '',
  systemDiscussed: true, systemRemark: '需要演示',
  fullPlanDiscussed: false, fullPlanRemark: '',
}

test('销售和销售主管能修改自营客资，管理员仅能查看', () => {
  const session = getSessionStore()
  for (const roleCode of ['SALES', 'SALES_MANAGER', 'ADMIN', 'BOSS', 'APP_SUPER_ADMIN', 'SUPERADMIN', 'superadmin', '']) {
    session.setProfile({ roleCode, businessType: 'INTERNAL_SALES' })
    assert.equal(session.canEditInternalLeads, ['SALES', 'SALES_MANAGER'].includes(roleCode), roleCode)
    session.setProfile({ roleCode, businessType: 'CENTER' })
    assert.equal(session.canEditInternalLeads, false)
  }
})

test('818801 仅查看跟进历史，保留客资编辑和已有跟进的 AI 分析权限', t => {
  const session = getSessionStore()
  const { profile, token } = session
  t.after(() => { session.profile = profile; session.token = token })
  session.token = 'test'
  for (const roleCode of ['SALES', 'SALES_MANAGER', 'ADMIN']) {
    for (const tenantId of [818801, '818801', '881801', '194338', undefined]) {
      session.profile = { roleCode, tenantId, businessType: 'INTERNAL_SALES' }
      assert.equal(session.followUpHistoryOnly, String(tenantId) === '818801')
      assert.equal(session.canEditInternalLeads, roleCode !== 'ADMIN')
      assert.equal(session.canUseFollowUpAi, true)
    }
  }
})

test('修改时三项业务分别选是才要求对应备注，改为否时提交会清空对应备注', async () => {
  for (const key of ['traffic', 'system', 'fullPlan']) {
    const discussed = key + 'Discussed'
    const remark = key + 'Remark'
    const form = leadForm({ ...profile, systemDiscussed: false, [discussed]: true, [remark]: '原沟通内容' })
    const payloads = []
    const api = async (...args) => payloads.push(args)
    const submit = () => saveLead(api, { id: customerId, form, options: { intentLevels } })
    form[remark] = ' '
    await assert.rejects(submit(), /沟通备注/)
    form[remark] = ' 新沟通内容 '
    await submit()
    form[discussed] = false
    await submit()
    assert.equal(payloads.length, 2)
    assert.equal(payloads[0][0], 'leads/' + customerId)
    assert.equal(payloads[0][1][remark], '新沟通内容')
    assert.equal(payloads[1][1][discussed], false)
    assert.equal(payloads[1][1][remark], '')
  }
})

test('录入和旧客资不预选沟通状态，编辑回显数值、布尔值、方向与省市区', () => {
  assert.deepEqual(directions, ['系统', '流量', '直播', '全案'])
  for (const row of [undefined, { notes: '原备注' }]) {
    const form = leadForm(row)
    assert.deepEqual(form.directions, [])
    assert.equal(form.basicNotes, '')
    assert.equal(form.trafficDiscussed, null)
    assert.equal(form.systemDiscussed, null)
    assert.equal(form.fullPlanDiscussed, null)
    assert.equal(form.notes, row?.notes || '')
  }
  const region = { province: '湖南省', city: '长沙市', district: '岳麓区' }
  const form = leadForm({ ...profile, ...region, trafficDiscussed: 0, systemDiscussed: 1, fullPlanRemark: '过期内容' })
  assert.deepEqual(form, { ...profile, ...region, sourcePerson: '', intent: '' })
  assert.notEqual(form.directions, profile.directions)
})

test('客户方向与基本情况必填，三种业务均需明确选择，选是后不能缺少对应沟通备注', async () => {
  const api = () => assert.fail('校验失败不能提交客资')
  const submit = (patch) => saveLead(api, { form: { ...profile, ...patch }, options: { intentLevels } })
  await assert.rejects(submit({ directions: [] }), /客户方向/)
  await assert.rejects(submit({ directions: ['无效'] }), /客户方向/)
  await assert.rejects(submit({ directions: ['系统', '系统'] }), /客户方向/)
  await assert.rejects(submit({ basicNotes: '  \n' }), /基本情况备注/)
  await assert.rejects(submit({ basicNotes: '字'.repeat(1001) }), /1000/)
  for (const [field, name] of [['traffic', '流量'], ['system', '系统'], ['fullPlan', '全案']]) {
    const discussed = field + 'Discussed'
    const remark = field + 'Remark'
    const missing = new RegExp(name + '业务是否沟通')
    for (const answer of [null, undefined, '', 'false']) {
      await assert.rejects(submit({ [discussed]: answer }), missing)
    }
    await assert.rejects(submit({ [discussed]: true, [remark]: '  ' }), new RegExp(name + '业务沟通备注'))
    await assert.rejects(submit({ [discussed]: true, [remark]: '字'.repeat(501) }), /500/)
  }
})

test('三项都选否且未选省市区可以保存，改选否不会带入旧备注', async () => {
  const form = { ...profile, systemDiscussed: false, trafficRemark: '流量', fullPlanRemark: '全案' }
  let saved
  await saveLead(async (_, data) => { saved = data }, { form, options: {} })
  assert.deepEqual(saved, { ...profile, systemDiscussed: false, systemRemark: '' })
  assert.equal(form.systemRemark, '需要演示')
})

test('录入与编辑使用相同的三档意向，并保留历史客资的空意向', () => {
  assert.deepEqual(intentLevels, ['高意向', '中意向', '低意向'])
  assert.equal(leadForm().intent, '低意向')
  assert.equal(leadForm({ ...profile, intent: null }).intent, '')
  for (const intent of intentLevels) {
    assert.deepEqual(leadForm({ ...profile, intent, salesId: 1, customerId }), { ...profile, sourcePerson: '', intent })
  }
})

test('内部来源与渠道、负责人独立，回显并保留历史姓名，支持改选和清空', async () => {
  const options = { intentLevels, supportsSourcePerson: true }
  const calls = []
  const api = async (...args) => { calls.push(args); return customerId }
  const form = leadForm({ ...profile, source: '展会', salesName: '销售甲', sourcePerson: '介绍人乙' })
  assert.equal(form.sourcePerson, '介绍人乙')
  const edit = () => saveLead(api, { id: customerId, form, options, originalSourcePerson: '介绍人乙' })
  await edit()
  assert.deepEqual(calls.pop(), ['leads/' + customerId, profile, 'POST'])
  form.sourcePerson = ' 小马哥 '
  await edit()
  assert.deepEqual(calls.pop(), ['leads/' + customerId, { ...profile, sourcePerson: '小马哥' }, 'POST'])
  form.sourcePerson = '  '
  await edit()
  assert.deepEqual(calls.pop(), ['leads/' + customerId, { ...profile, sourcePerson: '' }, 'POST'])
})

test('新增内部来源按导入模板选填，只接收魏宁或小马哥，旧服务不误报保存成功', async () => {
  const form = leadForm(profile)
  const calls = []
  const api = async (...args) => { calls.push(args); return customerId }
  const add = (options) => saveLead(api, { form, options })
  assert.equal(leadForm().sourcePerson, '')
  await add({})
  assert.deepEqual(calls.pop(), ['leads', profile, 'POST'])
  assert.deepEqual(internalSources, ['魏宁', '小马哥'])
  for (const sourcePerson of internalSources) {
    form.sourcePerson = sourcePerson
    await add({ supportsSourcePerson: true })
    assert.deepEqual(calls.pop(), ['leads', { ...profile, sourcePerson }, 'POST'])
    await assert.rejects(add({}), /暂不支持保存内部来源/)
  }
  form.sourcePerson = '展会'
  await assert.rejects(add({ supportsSourcePerson: true }), /请选择有效的内部来源/)
  assert.equal(calls.length, 0)
})

test('旧服务下内部来源只读，新增和编辑其他资料都不提交来源人', async () => {
  const calls = []
  const api = async (...args) => { calls.push(args); return customerId }
  for (const options of [{}, { supportsSourcePerson: false }]) {
    for (const [id, originalSourcePerson] of [[undefined, ''], [customerId, ''], [customerId, '历史介绍人']]) {
      const form = leadForm({ ...profile, sourcePerson: originalSourcePerson })
      const field = sourcePersonField(options, form.sourcePerson, originalSourcePerson)
      assert.equal(field.editable, false)
      assert.equal(field.changed, false)
      form.notes = '补充备注'
      await saveLead(api, { id, form, options, originalSourcePerson })
      assert.deepEqual(calls.shift(), [id ? 'leads/' + id : 'leads', { ...profile, notes: '补充备注' }, 'POST'])
    }
  }
})

test('编辑期间服务不再支持内部来源，改选和清空都可单独撤销，其他改动保留', async () => {
  const calls = []
  const api = async (...args) => { calls.push(args); return customerId }
  for (const [originalSourcePerson, sourcePerson] of [['', '小马哥'], ['历史介绍人', '魏宁'], ['历史介绍人', '']]) {
    const form = leadForm({ ...profile, sourcePerson, basicNotes: '修改后的备注' })
    assert.equal(sourcePersonField({ supportsSourcePerson: true }, sourcePerson, originalSourcePerson).editable, true)
    const options = {}
    const field = sourcePersonField(options, form.sourcePerson, originalSourcePerson)
    assert.equal(field.editable, false)
    assert.equal(field.changed, true)
    const edit = () => saveLead(api, { id: customerId, form, options, originalSourcePerson })
    await assert.rejects(edit(), /撤销该项修改/)
    assert.equal(calls.length, 0)
    form.sourcePerson = originalSourcePerson
    await edit()
    assert.deepEqual(calls.shift(), ['leads/' + customerId, { ...profile, basicNotes: '修改后的备注' }, 'POST'])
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
