import assert from 'node:assert/strict'
import test from 'node:test'
import { createEndpoints } from '../src/api/endpoints.js'
import { resolveEnvironment } from '../src/api/environment.js'
import { createTransport } from '../src/api/request-core.js'

test('保留原有 URL、请求方法和业务响应结构', async () => {
  const env = resolveEnvironment('trial', 'https://example.com/')
  const endpoint = createEndpoints(env.baseUrl).getNurseList
  const response = { statusCode: 200, data: { code: 500, msg: '业务错误' } }
  const send = createTransport({
    readToken: () => 'session',
    request(options) {
      assert.equal(options.url, 'https://example.com/mp/field/config/getNurseList')
      assert.equal(options.method, 'POST')
      assert.equal(options.header.Authorization, 'Bearer session')
      assert.equal(options.header['content-type'], 'application/x-www-form-urlencoded')
      options.success(response)
    },
  })
  assert.equal(await send({ url: endpoint, method: 'POST', contentType: 'form' }), response)
})

test('HTTP 和业务 401 均结束请求，过期响应无法清除较新的登录态', async () => {
  let token = 'old'
  let expireCount = 0
  let reply
  const send = createTransport({
    readToken: () => token,
    onUnauthorized: () => { expireCount++ },
    request: options => { reply = options.success },
  })
  const stale = send({ url: '/profile' })
  token = 'new'
  reply({ statusCode: 401 })
  await assert.rejects(stale, { kind: 'unauthorized' })
  assert.equal(expireCount, 0)

  const current = send({ url: '/profile' })
  reply({ statusCode: 200, data: { code: '401' } })
  await assert.rejects(current, { kind: 'unauthorized' })
  assert.equal(expireCount, 1)
})

test('验证新凭证失败时保留原会话，登录请求不附加旧凭证', async () => {
  const send = createTransport({
    readToken: () => 'old',
    onUnauthorized() { assert.fail('不应清除原会话') },
    request(options) {
      assert.equal(options.header.Authorization, options.url === '/login' ? undefined : 'Bearer candidate')
      options.success({ statusCode: 401 })
    },
  })
  await assert.rejects(send({ url: '/login', auth: false }), { kind: 'unauthorized' })
  await assert.rejects(send({ url: '/profile', token: 'candidate' }), { kind: 'unauthorized' })
})
