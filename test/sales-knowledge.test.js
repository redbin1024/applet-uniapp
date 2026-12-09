import assert from 'node:assert/strict'
import test from 'node:test'
import { createEndpoints } from '../src/api/endpoints.js'
import {
  classifyKnowledgeResponse,
  createSalesKnowledgeApi,
  KNOWLEDGE_CONFLICT,
  KNOWLEDGE_ERROR_KIND,
  validateKnowledgeEntryForm,
} from '../src/api/salesKnowledge.js'
import {
  advanceSupplementTask,
  buildSupplementSubmitPayload,
  clearSupplementTaskCache,
  generateSupplementRequestId,
  payloadOf,
  resetTaskForResubmit,
  taskFor,
} from '../src/api/supplementTasks.js'
import { getSessionStore, SALES_KNOWLEDGE_MANAGE_PERMISSION } from '../src/stores/session.js'
import { clearMemoryStorageFallback } from '../src/stores/storage.js'

test('专属私有模型训练端点路径严格拼接 /mp/ai/customer-sales-knowledge 前缀', () => {
  const eps = createEndpoints('https://api.example.com/')
  assert.equal(
    eps.salesKnowledgeSupplements,
    'https://api.example.com/mp/ai/customer-sales-knowledge/supplements',
  )
  assert.equal(
    eps.salesKnowledgeEntries,
    'https://api.example.com/mp/ai/customer-sales-knowledge/entries',
  )
})

test('session Store 仅对管理员与销售主管开放专属私有模型训练菜单权限，并按权限区分管理能力', () => {
  clearMemoryStorageFallback()
  const session = getSessionStore()
  session.setToken('tok-1')

  session.setProfile({ roleCode: 'SALES', tenantId: '1001', userId: 'u1' })
  assert.equal(session.canAccessSalesKnowledge, false)
  assert.equal(session.canManageSalesKnowledge, false)

  session.setProfile({
    roleCode: 'SALES',
    tenantId: '1001',
    userId: 'u1',
    perms: [SALES_KNOWLEDGE_MANAGE_PERMISSION],
  })
  assert.equal(session.canAccessSalesKnowledge, false)
  assert.equal(session.canManageSalesKnowledge, true)

  for (const roleCode of [
    'SALES_MANAGER',
    'BOSS',
    'ADMIN',
    'APP_SUPER_ADMIN',
    'SUPERADMIN',
    'TENANT_ADMIN',
  ]) {
    session.setProfile({ roleCode, tenantId: '1001', userId: 'u2' })
    assert.equal(session.canAccessSalesKnowledge, true)
    assert.equal(session.canManageSalesKnowledge, true)
  }

  for (const roleCode of ['NURSE', 'POSTPARTUM', 'CHEF']) {
    session.setProfile({ roleCode, tenantId: '1001', userId: 'u3' })
    assert.equal(session.canAccessSalesKnowledge, false)
    assert.equal(session.canManageSalesKnowledge, false)
  }
})

test('validateKnowledgeEntryForm 去首尾空白后校验全部七字段和版本号', () => {
  const valid = validateKnowledgeEntryForm({
    version: 3,
    problem: '  改期后，原房能否连续入住？  ',
    summary: ' 已签约客户因出院安排可能改期，希望在原房连续住满。 ',
    customerPsychology: ' 客户可能担心中途换房影响入住。 ',
    responseLogic: [' 确认最早与最晚到店时间。 ', ' 请排房核实原房能否覆盖应住天数。 '],
    taboos: ' 房态确认前避免承诺保留原房。 ',
    solution: ' 原房可用时回复已核实的日期。 ',
    talkTrack: ' 您预计最早和最晚哪天能到店？ ',
  })
  assert.equal(valid.ok, true)
  assert.deepEqual(valid.payload, {
    version: 3,
    problem: '改期后，原房能否连续入住？',
    summary: '已签约客户因出院安排可能改期，希望在原房连续住满。',
    customerPsychology: '客户可能担心中途换房影响入住。',
    responseLogic: ['确认最早与最晚到店时间。', '请排房核实原房能否覆盖应住天数。'],
    taboos: '房态确认前避免承诺保留原房。',
    solution: '原房可用时回复已核实的日期。',
    talkTrack: '您预计最早和最晚哪天能到店？',
  })

  assert.equal(
    validateKnowledgeEntryForm({ ...valid.payload, problem: 'a'.repeat(121) }).ok,
    false,
  )
  assert.equal(
    validateKnowledgeEntryForm({ ...valid.payload, summary: '   ' }).ok,
    false,
  )
  assert.equal(
    validateKnowledgeEntryForm({ ...valid.payload, responseLogic: [] }).ok,
    false,
  )
  assert.equal(
    validateKnowledgeEntryForm({ ...valid.payload, responseLogic: ['1', '2', '3', '4', '5', '6', '7'] }).ok,
    false,
  )
  assert.equal(
    validateKnowledgeEntryForm({ ...valid.payload, responseLogic: ['正常', '   '] }).ok,
    false,
  )
  assert.equal(
    validateKnowledgeEntryForm({ ...valid.payload, responseLogic: ['x'.repeat(251)] }).ok,
    false,
  )
  assert.equal(
    validateKnowledgeEntryForm({ ...valid.payload, solution: 'x'.repeat(2001) }).ok,
    false,
  )
  assert.equal(
    validateKnowledgeEntryForm({ ...valid.payload, talkTrack: 'x'.repeat(1001) }).ok,
    false,
  )
})

test('classifyKnowledgeResponse 准确区分 400/401/403/404 与 409 三类冲突', () => {
  let unauthorizedCalled = 0
  const r401 = classifyKnowledgeResponse(
    200,
    { code: 401, msg: '未登录' },
    { onUnauthorized: () => (unauthorizedCalled += 1) },
  )
  assert.equal(r401.ok, false)
  assert.equal(r401.error.kind, KNOWLEDGE_ERROR_KIND.AUTH)
  assert.equal(unauthorizedCalled, 1)

  const r400 = classifyKnowledgeResponse(200, { code: 400, msg: '请先选择商户' })
  assert.equal(r400.ok, false)
  assert.equal(r400.error.kind, KNOWLEDGE_ERROR_KIND.VALIDATION)
  assert.equal(r400.error.message, '请先选择商户')

  const r403 = classifyKnowledgeResponse(403, { code: 403, msg: '当前商户尚未启用' })
  assert.equal(r403.ok, false)
  assert.equal(r403.error.kind, KNOWLEDGE_ERROR_KIND.FORBIDDEN)
  assert.equal(r403.error.message, '当前商户尚未启用')

  const r404 = classifyKnowledgeResponse(200, { code: 404, msg: '条目不存在' })
  assert.equal(r404.ok, false)
  assert.equal(r404.error.kind, KNOWLEDGE_ERROR_KIND.NOT_FOUND)

  const rVersion = classifyKnowledgeResponse(200, { code: 409, msg: 'VERSION_CONFLICT' })
  assert.equal(rVersion.ok, false)
  assert.equal(rVersion.error.conflict, KNOWLEDGE_CONFLICT.VERSION_CONFLICT)

  const rDup = classifyKnowledgeResponse(409, { code: 409, msg: 'DUPLICATE_ENTRY' })
  assert.equal(rDup.ok, false)
  assert.equal(rDup.error.conflict, KNOWLEDGE_CONFLICT.DUPLICATE_ENTRY)

  const rReq = classifyKnowledgeResponse(200, { code: 409, msg: 'REQUEST_ID_CONFLICT' })
  assert.equal(rReq.ok, false)
  assert.equal(rReq.error.conflict, KNOWLEDGE_CONFLICT.REQUEST_ID_CONFLICT)
})

test('知识库列表、详情、编辑、删除接口严格遵守路径、方法与字符串 ID 规范', async () => {
  const calls = []
  const api = createSalesKnowledgeApi({
    entriesUrl: 'https://api.example.com/mp/ai/customer-sales-knowledge/entries',
    readToken: () => 'tok-test',
    onUnauthorized: () => {},
    request(opts) {
      calls.push(opts)
      if (opts.method === 'GET' && opts.url.includes('?')) {
        opts.success({
          statusCode: 200,
          data: {
            code: 200,
            data: {
              rows: [
                {
                  knowledgeId: 'SALES-K1234567890123456789',
                  problem: '改期后，原房能否连续入住？',
                  summary: '客户希望原房连续住满',
                  updatedAt: '2026-12-09 14:00:00',
                  version: 3,
                },
              ],
              total: 1,
            },
          },
        })
      } else if (opts.method === 'GET') {
        opts.success({
          statusCode: 200,
          data: {
            code: 200,
            data: {
              knowledgeId: 'SALES-K1234567890123456789',
              version: 3,
              updatedAt: '2026-12-09 14:00:00',
              problem: '改期后，原房能否连续入住？',
              summary: '已签约客户可能改期',
              customerPsychology: '担心中途换房',
              responseLogic: ['确认最早与最晚时间'],
              taboos: '确认前不承诺',
              solution: '核实连续空档',
              talkTrack: '您预计哪天到店？',
            },
          },
        })
      } else if (opts.method === 'PUT') {
        opts.success({
          statusCode: 200,
          data: {
            code: 200,
            data: { ...opts.data, knowledgeId: 'SALES-K1234567890123456789', version: 4, updatedAt: '2026-12-09 15:00:00' },
          },
        })
      } else if (opts.method === 'DELETE') {
        opts.success({
          statusCode: 200,
          data: {
            code: 200,
            data: { knowledgeId: 'SALES-K1234567890123456789', deleted: true },
          },
        })
      }
      return { abort() {} }
    },
  })

  const listRes = await api.listKnowledgeEntries({ keyword: '原房', pageNum: 1, pageSize: 200 })
  assert.equal(listRes.total, 1)
  assert.equal(listRes.rows[0].knowledgeId, 'SALES-K1234567890123456789')
  assert.match(calls[0].url, /keyword=%E5%8E%9F%E6%88%BF&pageNum=1&pageSize=100$/)
  assert.equal(calls[0].header.Authorization, 'Bearer tok-test')
  assert.equal(calls[0].header['content-type'], 'application/json')

  const detail = await api.getKnowledgeEntryDetail('SALES-K1234567890123456789')
  assert.equal(detail.version, 3)
  assert.equal(detail.knowledgeId, 'SALES-K1234567890123456789')
  assert.equal(
    calls[1].url,
    'https://api.example.com/mp/ai/customer-sales-knowledge/entries/SALES-K1234567890123456789',
  )

  const updated = await api.updateKnowledgeEntry('SALES-K1234567890123456789', detail)
  assert.equal(updated.version, 4)
  assert.equal(calls[2].method, 'PUT')
  assert.equal(calls[2].data.version, 3)

  const deleted = await api.deleteKnowledgeEntry('SALES-K1234567890123456789', 4)
  assert.deepEqual(deleted, { knowledgeId: 'SALES-K1234567890123456789', deleted: true })
  assert.equal(calls[3].method, 'DELETE')
  assert.equal(
    calls[3].url,
    'https://api.example.com/mp/ai/customer-sales-knowledge/entries/SALES-K1234567890123456789?version=4',
  )
})

test('补充载荷提取与提交不上传原文与客户隐私，并保障 requestId 幂等重试与删除后重建', async () => {
  clearMemoryStorageFallback()
  clearSupplementTaskCache()
  const session = getSessionStore()
  session.setToken('tok-sales')
  session.setProfile({ roleCode: 'SALES', tenantId: 'T1', userId: 'U1' })

  const draft = payloadOf(
    {
      title: '改期后，原房能否连续入住？',
      evidence: '客户张三（13800138000，房号808）说提前出院',
      solution: '先确认新的到店日期，再由排房核对原房的连续空档。',
      customerPsychology: '担心中途换房',
      responseLogic: ['确认日期', '核对房态'],
      taboos: '未核实前不承诺',
      talkTrack: '您预计哪天出院？',
    },
    { issueSummary: '客户已签约，出院可能提前，希望保留原房并连续入住。' },
  )

  assert.equal(draft.problem, '改期后，原房能否连续入住？')
  assert.equal(draft.summary, '客户已签约，出院可能提前，希望保留原房并连续入住。')
  assert.equal('evidence' in draft, false)

  const built = buildSupplementSubmitPayload(draft, {})
  assert.equal(built.ok, true)
  assert.ok(built.body.requestId.length > 0 && built.body.requestId.length <= 64)
  assert.equal('evidence' in built.body, false)

  const task = taskFor(draft)
  const sent = []
  let mode = 'fail-network'
  const deps = {
    supplementsUrl: 'https://api.example.com/mp/ai/customer-sales-knowledge/supplements',
    readToken: () => 'tok-sales',
    onUnauthorized: () => {},
    request(opts) {
      sent.push({ method: opts.method, url: opts.url, data: opts.data })
      if (mode === 'fail-network') {
        opts.fail({ errMsg: 'request:fail timeout' })
      } else if (mode === 'pending') {
        opts.success({
          statusCode: 200,
          data: {
            code: 200,
            data: { taskId: 'ac60d264-b422-4a9b-8db8-e65ec703841d', status: 'PENDING', result: null, message: null },
          },
        })
      } else if (mode === 'deleted') {
        opts.success({
          statusCode: 200,
          data: {
            code: 200,
            data: {
              taskId: 'ac60d264-b422-4a9b-8db8-e65ec703841d',
              status: 'SUCCEEDED',
              result: {
                knowledgeId: 'SALES-K1234567890123456789',
                problem: '改期后，原房能否连续入住？',
                summary: '客户已签约，出院可能提前',
                alreadyExists: false,
                entryStatus: 'DELETED',
                title: '改期后，原房能否连续入住？',
              },
              message: null,
            },
          },
        })
      } else if (mode === 'resubmit-ok') {
        opts.success({
          statusCode: 200,
          data: {
            code: 200,
            data: { taskId: 'new-task-id-002', status: 'PENDING', result: null, message: null },
          },
        })
      }
      return { abort() {} }
    },
  }

  // 1) 首次提交遭遇网络超时：保存 requestId 与 submittedBody
  await advanceSupplementTask(task, built.body, true, deps)
  assert.ok(task.message)
  const firstRequestId = task.requestId
  assert.equal(firstRequestId, built.body.requestId)

  // 2) 网络重试沿用同一个 requestId 与请求体
  mode = 'pending'
  await advanceSupplementTask(task, task.submittedBody, true, deps)
  assert.equal(sent[1].data.requestId, firstRequestId)
  assert.equal(task.status, 'PENDING')
  assert.equal(task.taskId, 'ac60d264-b422-4a9b-8db8-e65ec703841d')

  // 3) 轮询返回 SUCCEEDED 且 entryStatus = DELETED
  mode = 'deleted'
  await advanceSupplementTask(task, undefined, false, deps)
  assert.equal(sent[2].method, 'GET')
  assert.equal(task.status, 'SUCCEEDED')
  assert.equal(task.result.entryStatus, 'DELETED')
  assert.equal(task.result.knowledgeId, 'SALES-K1234567890123456789')

  // 4) 已删除后主动重新收录：resetTaskForResubmit + 生成新 requestId
  resetTaskForResubmit(task)
  assert.equal(task.requestId, '')
  assert.equal(task.taskId, '')
  const newReqId = generateSupplementRequestId()
  assert.notEqual(newReqId, firstRequestId)
  mode = 'resubmit-ok'
  const secondBuilt = buildSupplementSubmitPayload(draft, {}, newReqId)
  await advanceSupplementTask(task, secondBuilt.body, true, deps)
  assert.equal(sent[3].data.requestId, newReqId)
  assert.equal(task.taskId, 'new-task-id-002')

  // 5) 切换商户后任务缓存隔离
  session.setProfile({ roleCode: 'SALES', tenantId: 'T2', userId: 'U1' })
  const otherTenantTask = taskFor(draft)
  assert.notEqual(otherTenantTask, task)
  assert.equal(otherTenantTask.taskId, '')
})

test('专属模型补充训练按显式引入字段组装载荷，支持仅填跟进记录与问题总结或按项引入并修改清空', () => {
  const draft = payloadOf(
    {
      title: '客户担心月子餐吃不惯',
      evidence: '客户提出月子餐口味担忧',
      customerPsychology: '担心清淡无味影响产后胃口',
      responseLogic: ['先肯定口味偏好', '介绍每周定制试菜机制'],
      taboos: '不要说统一配餐不能调整',
      solution: '安排营养师建档按周微调菜单并邀约品鉴。',
    },
    { issueSummary: '客户对月子餐口味和定制灵活度有顾虑' },
  )

  // 默认未引入额外项时仅提交 problem + summary + requestId
  const minimal = buildSupplementSubmitPayload(
    draft,
    { problem: draft.problem, summary: draft.summary, explicitFields: true },
    'req-explicit-1',
  )
  assert.equal(minimal.ok, true)
  assert.deepEqual(minimal.body, {
    requestId: 'req-explicit-1',
    problem: '客户担心月子餐吃不惯',
    summary: '客户对月子餐口味和定制灵活度有顾虑',
  })

  // 引入客户心理、应对逻辑并修改，同时清空禁忌 -> 仅携带非空的已引入项
  const partial = buildSupplementSubmitPayload(
    draft,
    {
      problem: '客户关心月子餐口味可否定制',
      summary: '客户希望月子餐能结合口味偏好调整',
      customerPsychology: '担心吃不惯影响恢复',
      responseLogic: ['确认忌口清单', '  ', '邀约周末品鉴会'],
      taboos: '   ',
      solution: '由营养师一对一建档调餐。',
      explicitFields: true,
    },
    'req-explicit-2',
  )
  assert.equal(partial.ok, true)
  assert.deepEqual(partial.body, {
    requestId: 'req-explicit-2',
    problem: '客户关心月子餐口味可否定制',
    summary: '客户希望月子餐能结合口味偏好调整',
    customerPsychology: '担心吃不惯影响恢复',
    responseLogic: ['确认忌口清单', '邀约周末品鉴会'],
    solution: '由营养师一对一建档调餐。',
  })
})
