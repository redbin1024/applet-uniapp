import assert from 'node:assert/strict'
import test from 'node:test'
import { callLead } from '../src/api/internal.js'
import { getSessionStore } from '../src/stores/session.js'

test('自营管理员只读，销售主管可查看轨迹，个人销售和其他租户无轨迹权限', () => {
  const session = getSessionStore()
  for (const roleCode of ['ADMIN', 'APP_SUPER_ADMIN', 'BOSS', 'SUPERADMIN', 'superadmin', 'SALES_MANAGER', 'SALES', '']) {
    session.setProfile({ businessType: 'INTERNAL_SALES', roleCode })
    if (session.canViewTrajectory) assert.equal(session.isBusinessRole, true, roleCode)
    assert.equal(session.isInternalAdmin, !['SALES_MANAGER', 'SALES', ''].includes(roleCode), roleCode)
    assert.equal(session.canViewTrajectory, !['SALES', ''].includes(roleCode), roleCode)
    session.setProfile({ businessType: 'CENTER', roleCode })
    assert.equal(session.isInternalAdmin, false)
    assert.equal(session.canViewTrajectory, false)
  }
})

test('成功发起拨号才记录，管理员和切换租户后不写入销售轨迹', async (t) => {
  const session = getSessionStore()
  const lead = { customerId: '1987654321000000001', tel: '13800000000' }
  const calls = []
  const requests = []
  const original = globalThis.uni
  t.after(() => { globalThis.uni = original })
  globalThis.uni = {
    makePhoneCall: (call) => calls.push(call),
    request(options) {
      requests.push(options)
      options.success({ statusCode: 200, data: { code: 200 } })
    },
  }
  session.token = 'test'
  session.profile = { tenantId: 'sample', businessType: 'INTERNAL_SALES', roleCode: 'SALES' }
  callLead(lead)
  assert.equal(calls[0].phoneNumber, lead.tel)
  assert.equal(requests.length, 0)
  await calls[0].success()
  assert.equal(requests.length, 1)
  assert.equal(requests[0].method, 'POST')
  assert.ok(requests[0].url.endsWith('/leads/' + lead.customerId + '/call'))
  assert.deepEqual(requests[0].data, {})
  callLead(lead)
  session.profile.tenantId = 'other'
  calls[1].success()
  session.profile.roleCode = 'ADMIN'
  callLead(lead)
  calls[2].success()
  assert.equal(requests.length, 1)
})
