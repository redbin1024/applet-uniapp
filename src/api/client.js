import { createEndpoints } from './endpoints.js'
import { resolveEnvironment } from './environment.js'
import { createTransport, RequestError } from './request-core.js'
import { expireSession, readToken } from '../stores/session-storage.js'

const environment = resolveEnvironment(
  typeof uni !== 'undefined' ? uni.getAccountInfoSync?.()?.miniProgram?.envVersion : undefined,
  import.meta.env?.VITE_API_BASE_URL || undefined,
)
export const endpoints = createEndpoints(environment.baseUrl)
const send = createTransport({
  request: options => uni.request(options),
  readToken,
  onUnauthorized: expireSession,
})

export async function apiRequest(url, options = {}) {
  const { data } = await send({ url, ...options })
  if (![0, 200].includes(Number(data?.code))) {
    throw new RequestError(data?.msg || '操作失败', 'business', data)
  }
  return data
}
