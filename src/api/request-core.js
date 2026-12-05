import { clientConfig } from './environment.js'

export class RequestError extends Error {
  constructor(message, kind, response, sessionExpired = false) {
    super(message)
    this.name = 'RequestError'
    this.kind = kind
    this.response = response
    this.sessionExpired = sessionExpired
  }
}

export function createTransport({ request, readToken, onUnauthorized }) {
  return function send({ url, data = {}, method = 'GET', contentType = 'json', token, headers, auth = true }) {
    if (!url) return Promise.reject(new RequestError('缺少请求地址', 'configuration'))
    const requestToken = auth ? (token ?? readToken()) : ''
    return new Promise((resolve, reject) => {
      request({
        url,
        data,
        method,
        header: {
          'content-type': contentType === 'json' ? 'application/json' : 'application/x-www-form-urlencoded',
          Clientid: clientConfig.clientId,
          'content-language': 'zh_CN',
          ...(requestToken ? { Authorization: 'Bearer ' + requestToken } : {}),
          ...headers,
        },
        success(response) {
          if (response.statusCode === 401 || Number(response.data?.code) === 401) {
            const sessionExpired = auth && token == null
            try {
              if (sessionExpired && requestToken === readToken()) onUnauthorized?.()
            } finally {
              reject(new RequestError(response.data?.msg || '登录已过期', 'unauthorized', response, sessionExpired))
            }
            return
          }
          if (response.statusCode === 200) {
            resolve(response)
            return
          }
          reject(new RequestError(response.data?.msg || '服务器请求失败', 'http', response))
        },
        fail(error) {
          reject(new RequestError('服务器连接异常，请检查网络再试', 'network', error))
        },
      })
    })
  }
}
