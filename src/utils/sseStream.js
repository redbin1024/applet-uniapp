import { expireSession } from '../stores/session-storage.js'

export const SSE_ERROR_KIND = {
  BUSINESS: 'business',
  AUTH: 'auth',
  FORBIDDEN: 'forbidden',
  TIMEOUT: 'timeout',
  NETWORK: 'network',
  HTTP: 'http',
  INCOMPLETE: 'incomplete',
}

const IDLE_TIMEOUT = 30000
const TOTAL_TIMEOUT = 110000
const CHUNKED_SDK_MIN_VERSION = '2.20.2'

/**
 * 判断字节是否为 UTF-8 续字节（10xxxxxx）。
 *
 * @param {number} value 单字节值
 * @returns {boolean} 是否为续字节
 */
function isContinuationByte(value) {
  return (value & 0xc0) === 0x80
}

/**
 * 根据 UTF-8 首字节判断字符序列总字节长度。
 *
 * @param {number} firstByte 首字节值
 * @returns {number} 字节长度（1~4）
 */
function sequenceLength(firstByte) {
  if (firstByte <= 0x7f) return 1
  if (firstByte >= 0xc2 && firstByte <= 0xdf) return 2
  if (firstByte >= 0xe0 && firstByte <= 0xef) return 3
  if (firstByte >= 0xf0 && firstByte <= 0xf4) return 4
  return 1
}

/**
 * 计算字节数组中完整 UTF-8 字符的前缀长度，截断尾部未完成多字节字符。
 *
 * @param {Uint8Array} bytes 待解码字节流
 * @returns {number} 可安全解码的长度
 */
function completeByteLength(bytes) {
  if (!bytes.length) return 0
  let start = bytes.length - 1
  while (start >= 0 && isContinuationByte(bytes[start])) start -= 1
  if (start < 0) return 0
  const expected = sequenceLength(bytes[start])
  return expected > bytes.length - start ? start : bytes.length
}

/**
 * 将完整 UTF-8 字节数组解码为字符串。
 *
 * @param {Uint8Array} bytes 完整 UTF-8 字节数组
 * @returns {string} 解码后的文本
 */
function decodeUtf8Bytes(bytes) {
  const parts = []
  let i = 0
  while (i < bytes.length) {
    const b1 = bytes[i]
    if (b1 <= 0x7f) {
      parts.push(String.fromCharCode(b1))
      i += 1
      continue
    }
    const b2 = bytes[i + 1]
    if (b1 >= 0xc2 && b1 <= 0xdf && isContinuationByte(b2)) {
      parts.push(String.fromCharCode(((b1 & 0x1f) << 6) | (b2 & 0x3f)))
      i += 2
      continue
    }
    const b3 = bytes[i + 2]
    if (b1 >= 0xe0 && b1 <= 0xef && isContinuationByte(b2) && isContinuationByte(b3)) {
      parts.push(String.fromCharCode(((b1 & 0x0f) << 12) | ((b2 & 0x3f) << 6) | (b3 & 0x3f)))
      i += 3
      continue
    }
    const b4 = bytes[i + 3]
    if (b1 >= 0xf0 && b1 <= 0xf4 && isContinuationByte(b2) && isContinuationByte(b3) && isContinuationByte(b4)) {
      const cp = ((b1 & 0x07) << 18) | ((b2 & 0x3f) << 12) | ((b3 & 0x3f) << 6) | (b4 & 0x3f)
      const offset = cp - 0x10000
      parts.push(String.fromCharCode(0xd800 + (offset >> 10), 0xdc00 + (offset & 0x3ff)))
      i += 4
      continue
    }
    parts.push('\uFFFD')
    i += 1
  }
  return parts.join('')
}

/**
 * 创建支持跨分块残留字节缓存的流式 UTF-8 解码器。
 *
 * @returns {{ decode: (chunk?: ArrayBuffer | Uint8Array, options?: { stream?: boolean }) => string }} 流式解码器
 */
export function createUtf8StreamDecoder() {
  let pending = new Uint8Array(0)
  return {
    decode(chunk, options = {}) {
      const incoming = chunk ? new Uint8Array(chunk) : new Uint8Array(0)
      const bytes = new Uint8Array(pending.length + incoming.length)
      bytes.set(pending)
      bytes.set(incoming, pending.length)
      const len = options.stream === true ? completeByteLength(bytes) : bytes.length
      pending = options.stream === true ? bytes.slice(len) : new Uint8Array(0)
      return decodeUtf8Bytes(bytes.subarray(0, len))
    },
  }
}

/**
 * 创建附带错误分类与状态码的标准化异常对象。
 *
 * @param {string} kind 错误分类
 * @param {string} message 展示文案
 * @param {number | string} [code] 业务码
 * @param {number} [status] HTTP 状态码
 * @returns {Error} 标准化错误对象
 */
export function makeSseError(kind, message, code, status) {
  const error = new Error(message)
  error.kind = kind
  error.code = code
  error.status = status
  return error
}

/**
 * 比较两个点分版本号字符串的大小。
 *
 * @param {string} a 版本 A
 * @param {string} b 版本 B
 * @returns {number} 1 表示 a > b，-1 表示 a < b，0 表示相等
 */
export function compareVersion(a, b) {
  const pa = String(a || '0').split('.')
  const pb = String(b || '0').split('.')
  const len = Math.max(pa.length, pb.length)
  for (let i = 0; i < len; i += 1) {
    const na = parseInt(pa[i], 10) || 0
    const nb = parseInt(pb[i], 10) || 0
    if (na > nb) return 1
    if (na < nb) return -1
  }
  return 0
}

/**
 * 检测当前小程序基础库是否支持 wx.request 分块接收（enableChunked）。
 *
 * @returns {boolean} 是否支持分块流式请求
 */
export function supportsChunkedRequest() {
  try {
    const info = uni.getSystemInfoSync()
    return compareVersion(info?.SDKVersion, CHUNKED_SDK_MIN_VERSION) >= 0
  } catch {
    return false
  }
}

/**
 * 清除登录令牌及会话状态并重定向到登录页。
 *
 * @returns {void}
 */
export function redirectToLogin() {
  expireSession()
}

/**
 * 尝试将文本解析为 JSON 对象。
 *
 * @param {string} text 原始文本
 * @returns {Record<string, any> | null} 解析结果或 null
 */
function tryParseJson(text) {
  const raw = (text || '').trim()
  if (!raw || raw[0] !== '{') return null
  try {
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object' ? parsed : null
  } catch {
    return null
  }
}

/**
 * 解析单个 SSE 文本块为 `{ event, data }` 对象。
 *
 * @param {string} block SSE 帧文本
 * @returns {{ event: string, data: any } | null} 解析结果
 */
export function parseSseBlock(block) {
  let event = ''
  const dataLines = []
  String(block || '')
    .split(/\r?\n/)
    .forEach(line => {
      if (!line || line.startsWith(':')) return
      if (line.startsWith('event:')) event = line.slice(6).trim()
      else if (line.startsWith('data:')) dataLines.push(line.slice(5).replace(/^ /, ''))
    })
  if (!event && !dataLines.length) return null
  let data = {}
  if (dataLines.length) {
    try {
      data = JSON.parse(dataLines.join('\n'))
    } catch {
      return null
    }
  }
  return { event: event || 'message', data: data && typeof data === 'object' ? data : {} }
}

/**
 * 创建增量 SSE 帧解析器，按空行切分事件块并回调分发。
 *
 * @param {(evt: { event: string, data: any }) => void} onEvent 完整事件回调
 * @returns {{ push: (text: string) => void, flush: () => void }} 增量解析器
 */
export function createSseParser(onEvent) {
  let buffer = ''
  const dispatch = block => {
    const parsed = parseSseBlock(block)
    if (parsed && onEvent) onEvent(parsed)
  }
  return {
    push(text) {
      if (!text) return
      buffer += text
      const blocks = buffer.split(/\r?\n\r?\n/)
      buffer = blocks.pop() || ''
      blocks.forEach(dispatch)
    },
    flush() {
      const rest = buffer
      buffer = ''
      if (rest.trim()) dispatch(rest)
    },
  }
}

/**
 * 打开基于小程序 enableChunked 的 POST SSE 流，并返回可取消句柄。
 *
 * @param {Record<string, any>} options 流配置项
 * @returns {{ abort: () => void }} 取消句柄
 */
export function openSseStream(options = {}) {
  const { onEvent, onError, onComplete } = options
  const redirectOnAuthError = options.redirectOnAuthError !== false
  const idleTimeout = options.idleTimeout || IDLE_TIMEOUT
  const totalTimeout = options.totalTimeout || TOTAL_TIMEOUT

  const decoder = createUtf8StreamDecoder()
  const parser = createSseParser(handleEvent)
  let rawText = ''
  let receivedChunk = false
  let receivedAnyEvent = false
  let receivedResult = false
  let finished = false
  let idleTimer = null
  let totalTimer = null
  let task = null

  /**
   * 清理空闲与总超时定时器。
   */
  function clearTimers() {
    if (idleTimer) {
      clearTimeout(idleTimer)
      idleTimer = null
    }
    if (totalTimer) {
      clearTimeout(totalTimer)
      totalTimer = null
    }
  }

  /**
   * 标记流已结束并释放定时器。
   */
  function finish() {
    finished = true
    clearTimers()
  }

  /**
   * 终止流并触发错误回调。
   *
   * @param {Error} error 异常对象
   */
  function fail(error) {
    if (finished) return
    finish()
    task?.abort?.()
    onError?.(error)
  }

  /**
   * 重置连接空闲超时计时器。
   */
  function resetIdleTimer() {
    if (idleTimer) clearTimeout(idleTimer)
    idleTimer = setTimeout(() => {
      fail(makeSseError(SSE_ERROR_KIND.TIMEOUT, '连接已中断，请重试'))
    }, idleTimeout)
  }

  /**
   * 处理单个完整 SSE 事件并转发给调用方。
   *
   * @param {{ event: string, data: any }} evt 解析出的事件对象
   */
  function handleEvent(evt) {
    if (finished || !evt) return
    receivedAnyEvent = true
    if (evt.event === 'result') receivedResult = true
    resetIdleTimer()
    const keepAlive = onEvent ? onEvent(evt) : true
    if (keepAlive === false) {
      finish()
      task?.abort?.()
    }
  }

  try {
    task = uni.request({
      url: options.url,
      method: 'POST',
      data: options.data,
      header: options.header,
      enableChunked: true,
      responseType: 'arraybuffer',
      timeout: options.requestTimeout || 120000,
      success(res) {
        if (finished) return
        let responseJson = null
        if (!receivedChunk) {
          const body = res?.data
          if (typeof body === 'string') rawText = body
          else if (body instanceof ArrayBuffer) rawText = decoder.decode(body)
          else if (body && typeof body === 'object') responseJson = body
          if (rawText) parser.push(rawText)
        }
        parser.push(decoder.decode())
        parser.flush()
        if (finished) return

        const status = res?.statusCode
        const parsed = receivedAnyEvent ? null : responseJson || tryParseJson(rawText)
        const code = parsed ? parsed.code : undefined
        finish()

        if (status === 401 || code === 401) {
          if (redirectOnAuthError) redirectToLogin()
          onError?.(
            makeSseError(
              SSE_ERROR_KIND.AUTH,
              redirectOnAuthError
                ? '登录已过期，请重新登录'
                : parsed?.msg || '当前暂未开放免登录访问，请登录后体验',
              code,
              status,
            ),
          )
          return
        }
        if (status === 403 || code === 403) {
          onError?.(makeSseError(SSE_ERROR_KIND.FORBIDDEN, parsed?.msg || '当前角色无权使用该功能', code, status))
          return
        }
        if (code !== undefined && code !== 0 && code !== 200) {
          onError?.(makeSseError(SSE_ERROR_KIND.BUSINESS, parsed?.msg || 'AI建议暂时不可用，请稍后重试', code, status))
          return
        }
        if (status !== 200) {
          onError?.(makeSseError(SSE_ERROR_KIND.HTTP, parsed?.msg || `服务请求失败（${status}）`, status, status))
          return
        }
        if (receivedResult) {
          onComplete?.()
          return
        }
        if (parsed?.data) {
          onEvent?.({ event: 'result', data: parsed.data })
          onComplete?.()
          return
        }
        onError?.(makeSseError(SSE_ERROR_KIND.INCOMPLETE, '生成中断，未收到完整结果，请重试'))
      },
      fail(err) {
        if (finished) return
        finish()
        const errMsg = err?.errMsg || ''
        if (errMsg.includes('abort')) return
        if (errMsg.includes('timeout')) {
          onError?.(makeSseError(SSE_ERROR_KIND.TIMEOUT, '生成超时，请稍后重试'))
          return
        }
        onError?.(makeSseError(SSE_ERROR_KIND.NETWORK, '网络异常，请检查网络后重试'))
      },
    })
  } catch {
    fail(makeSseError(SSE_ERROR_KIND.NETWORK, '请求发起失败，请稍后重试'))
    return { abort() {} }
  }

  if (task && typeof task.onChunkReceived === 'function') {
    task.onChunkReceived(res => {
      receivedChunk = true
      const text = decoder.decode(new Uint8Array(res.data), { stream: true })
      rawText += text
      parser.push(text)
    })
  }

  totalTimer = setTimeout(() => {
    fail(makeSseError(SSE_ERROR_KIND.TIMEOUT, '生成超时，请稍后重试'))
  }, totalTimeout)
  resetIdleTimer()

  return {
    abort() {
      if (finished) return
      finish()
      task?.abort?.()
    },
  }
}
