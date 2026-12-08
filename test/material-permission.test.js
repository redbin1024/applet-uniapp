import assert from 'node:assert/strict'
import test from 'node:test'
import { createEndpoints } from '../src/api/endpoints.js'
import { RequestError } from '../src/api/request-core.js'
import {
  DEFAULT_MATERIAL_FORBIDDEN_MSG,
  resolveMaterialPermissionError,
  resolveMaterialPermissionResult,
  useMaterialPermission,
} from '../src/composables/useMaterialPermission.js'

test('materialPermission 端点路径严格指向 GET /mp/material/permission', () => {
  const endpoints = createEndpoints('https://api.example.com/')
  assert.equal(endpoints.materialPermission, 'https://api.example.com/mp/material/permission')
})

test('权限预检返回 allowed=true/false 时正确解析状态与文案', async () => {
  assert.deepEqual(
    resolveMaterialPermissionResult({ code: 200, msg: '操作成功', data: { allowed: true } }),
    { allowed: true, message: '', isConfigError: false, sessionExpired: false },
  )
  assert.deepEqual(
    resolveMaterialPermissionResult({ code: 200, msg: '操作成功', data: { allowed: false } }),
    { allowed: false, message: DEFAULT_MATERIAL_FORBIDDEN_MSG, isConfigError: false, sessionExpired: false },
  )

  const state = useMaterialPermission(async () => ({ code: 200, data: { allowed: true } }))
  assert.equal(state.canOperateMaterial.value, false)
  assert.equal(state.permissionChecked.value, false)

  await state.checkPermission()
  assert.equal(state.canOperateMaterial.value, true)
  assert.equal(state.permissionChecked.value, true)
  assert.equal(state.permissionError.value, '')
})

test('配置格式错误返回 HTTP 403 时拦截操作并透传管理员提示', async () => {
  const toasts = []
  const configError = new RequestError(
    '物料操作角色配置无效，请联系租户管理员',
    'http',
    { statusCode: 403, data: { code: 403, msg: '物料操作角色配置无效，请联系租户管理员' } },
  )
  const state = useMaterialPermission(
    async () => { throw configError },
    { showToast: payload => toasts.push(payload) },
  )

  const res = await state.checkPermission({ notifyOnConfigError: true })
  assert.equal(res.allowed, false)
  assert.equal(res.isConfigError, true)
  assert.equal(state.canOperateMaterial.value, false)
  assert.equal(state.permissionChecked.value, true)
  assert.equal(state.permissionError.value, '物料操作角色配置无效，请联系租户管理员')
  assert.deepEqual(toasts, [{ title: '物料操作角色配置无效，请联系租户管理员', icon: 'none' }])
})

test('401 会话过期不触发重复错误提示，网络异常按无权安全降级', () => {
  const expired = resolveMaterialPermissionError(
    new RequestError('登录已过期', 'unauthorized', { statusCode: 401 }, true),
  )
  assert.equal(expired.allowed, false)
  assert.equal(expired.sessionExpired, true)
  assert.equal(expired.message, '')

  const network = resolveMaterialPermissionError(
    new RequestError('服务器连接异常，请检查网络再试', 'network'),
  )
  assert.equal(network.allowed, false)
  assert.equal(network.isForbidden, false)
  assert.equal(network.message, '服务器连接异常，请检查网络再试')
})

test('并发预检仅采纳最新请求结果，markForbidden 可在 403 提交拦截后收回权限', async () => {
  let finishFirst
  let calls = 0
  const state = useMaterialPermission(() => {
    calls += 1
    if (calls === 1) return new Promise(resolve => { finishFirst = resolve })
    return Promise.resolve({ code: 200, data: { allowed: true } })
  })

  const first = state.checkPermission()
  const second = await state.checkPermission()
  assert.equal(second.allowed, true)
  assert.equal(state.canOperateMaterial.value, true)

  finishFirst({ code: 200, data: { allowed: false } })
  const firstRes = await first
  assert.equal(firstRes.stale, true)
  assert.equal(state.canOperateMaterial.value, true)

  state.markForbidden('当前角色无权操作物料，请联系租户管理员')
  assert.equal(state.canOperateMaterial.value, false)
  assert.equal(state.permissionError.value, '当前角色无权操作物料，请联系租户管理员')
})
