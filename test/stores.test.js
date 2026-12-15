import assert from 'node:assert/strict'
import test from 'node:test'
import { clearMemoryStorageFallback, getStorageItem, setStorageItem } from '../src/stores/storage.js'
import { getAppFlowStore } from '../src/stores/app-flow.js'
import { getPreferenceStore } from '../src/stores/preference.js'
import { getSessionStore } from '../src/stores/session.js'
import { expireSession, readToken } from '../src/stores/session-storage.js'

test('appFlow Store 以纯内存管理跨页流转状态且不写入持久化存储', () => {
  clearMemoryStorageFallback()
  const appFlow = getAppFlowStore()
  appFlow.reset()

  appFlow.markRoomRefresh()
  assert.equal(getStorageItem('refreshIf', ''), '')
  assert.equal(appFlow.consumeRoomRefresh(), true)
  assert.equal(appFlow.consumeRoomRefresh(), false)

  appFlow.setCustomerOperateDraft({ intentLeve: '高意向', customerTagId: '101' })
  assert.equal(getStorageItem('customerOperateBO', ''), '')
  assert.deepEqual(appFlow.customerOperateDraft, { intentLeve: '高意向', customerTagId: '101' })
  appFlow.clearCustomerOperateDraft()
  assert.equal(appFlow.customerOperateDraft, null)

  appFlow.setActiveEventId('998877665544332211')
  assert.equal(appFlow.consumeActiveEventId(), '998877665544332211')
  assert.equal(appFlow.consumeActiveEventId(), '')

  appFlow.setSignatureImage('/tmp/sign.png')
  assert.equal(appFlow.signatureImage, '/tmp/sign.png')
  appFlow.reset()
  assert.equal(appFlow.signatureImage, '')
})

test('preference Store 统一管理记住账号偏好、清理明文密码并维护补充记录去重表', () => {
  clearMemoryStorageFallback()
  setStorageItem('savedPassWord', 'legacy-secret')
  const preference = getPreferenceStore()

  preference.saveLoginPreference(true, '13800138000')
  assert.equal(preference.rememberAccount, true)
  assert.equal(preference.savedUserName, '13800138000')
  assert.equal(getStorageItem('savedPassWord', ''), '')

  preference.hydrateLoginPreference()
  assert.equal(preference.savedUserName, '13800138000')

  preference.saveLoginPreference(false, '13800138000')
  assert.equal(preference.savedUserName, '')
  assert.equal(getStorageItem('savedUserName', ''), '')

  const refsKey = 'aiSupplementRefs:t1:u1'
  preference.setSupplementRefs(refsKey, [{ key: 'k1', taskId: 'task-1' }])
  assert.deepEqual(preference.getSupplementRefs(refsKey), [{ key: 'k1', taskId: 'task-1' }])
})

test('session Store 与请求桥接双向同步，过期或退出时清空内存与临时流转态', () => {
  clearMemoryStorageFallback()
  const session = getSessionStore()
  const appFlow = getAppFlowStore()

  session.setToken('tok-abc')
  session.setProfile({
    roleCode: 'SALES',
    tenantId: '194338',
    userId: '20260001',
    companyName: '馨心月子会所',
    isRoomSystem: true,
  })
  session.setBirthdayTemplateId('tmpl-001')
  appFlow.markRoomRefresh()

  assert.equal(readToken(), 'tok-abc')
  assert.equal(session.role, 'SALES')
  assert.equal(session.isRoomSystem, true)
  assert.equal(session.canUseFollowUpAi, true)
  assert.equal(session.birthdayTemplateId, 'tmpl-001')

  expireSession()
  assert.equal(session.token, '')
  assert.equal(session.role, '')
  assert.equal(session.birthdayTemplateId, '')
  assert.equal(readToken(), '')
  assert.equal(appFlow.roomNeedRefresh, false)
})

test('销售管理员和销售角色均可分析跟进历史，管理员身份独立判断', () => {
  const session = getSessionStore()
  session.setToken('test-token')
  for (const roleCode of ['ADMIN', 'APP_SUPER_ADMIN', 'BOSS']) {
    session.setProfile({ roleCode })
    assert.equal(session.isSalesAdmin, true, roleCode)
    assert.equal(session.canUseFollowUpAi, true, roleCode)
  }
  for (const roleCode of ['SALES', 'SALES_MANAGER']) {
    session.setProfile({ roleCode })
    assert.equal(session.isSalesAdmin, false, roleCode)
    assert.equal(session.canUseFollowUpAi, true, roleCode)
  }
  expireSession()
})
