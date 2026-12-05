import { apiRequest, endpoints } from './client.js'
import { clientConfig } from './environment.js'
import { createUtf8StreamDecoder } from '../utils/sseStream.js'
import { getSessionStore } from '../stores/session.js'

/**
 * 组装 AI 助手接口请求头（含 Bearer Token 与 Clientid）。
 *
 * @returns {Record<string, string>} 请求头对象
 */
function buildHeaders() {
  const headers = {
    'content-type': 'application/json',
    Clientid: clientConfig.clientId,
    'content-language': 'zh_CN',
  }
  const token = getSessionStore().token
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }
  return headers
}

/**
 * 新建 AI 经营助手会话。
 *
 * @param {string} [title='新对话'] 会话标题
 * @returns {Promise<Record<string, any>>} 会话对象
 */
export async function createConversation(title = '新对话') {
  const res = await apiRequest(endpoints.assistantConversations, {
    method: 'POST',
    data: { title },
  })
  return res.data
}

/**
 * 查询历史会话列表。
 *
 * @returns {Promise<Array<Record<string, any>>>} 会话数组
 */
export async function listConversations() {
  const res = await apiRequest(endpoints.assistantConversations)
  return res.data || []
}

/**
 * 查询指定会话的历史消息分页。
 *
 * @param {string} conversationId 会话 ID
 * @returns {Promise<Record<string, any>>} 消息分页结果
 */
export async function listMessages(conversationId) {
  const res = await apiRequest(`${endpoints.assistantConversations}/${conversationId}/messages`, {
    data: { pageNum: 1, pageSize: 100 },
  })
  return res.data || {}
}

/**
 * 确认执行 AI 助手生成的写入操作卡片。
 *
 * @param {string} actionId 操作卡片 ID
 * @returns {Promise<Record<string, any>>} 执行结果
 */
export async function confirmAction(actionId) {
  const res = await apiRequest(`${endpoints.assistantActions}/${actionId}/confirm`, {
    method: 'POST',
  })
  return res.data
}

/**
 * 取消 AI 助手生成的写入操作卡片。
 *
 * @param {string} actionId 操作卡片 ID
 * @returns {Promise<Record<string, any>>} 取消结果
 */
export async function cancelAction(actionId) {
  const res = await apiRequest(`${endpoints.assistantActions}/${actionId}/cancel`, {
    method: 'POST',
  })
  return res.data
}

/**
 * 发起 AI 经营助手 SSE 流式对话请求。
 *
 * @param {object} options 流式回调参数
 * @param {string} options.conversationId 会话 ID
 * @param {string} options.userMessage 用户提问文本
 * @param {(chunk: string) => void} [options.onMessage] 增量文本回调
 * @param {(action: Record<string, any>) => void} [options.onAction] 确认动作卡片回调
 * @param {(err: Error) => void} [options.onError] 异常回调
 * @param {() => void} [options.onComplete] 完成回调
 * @returns {any} 微信 RequestTask 实例
 */
export function streamChat({
  conversationId,
  userMessage,
  onMessage,
  onAction,
  onError,
  onComplete,
}) {
  const decoder = createUtf8StreamDecoder()
  let buffer = ''
  let rawText = ''
  let parsedEventCount = 0

  /**
   * 解析单个 SSE 事件块并派发增量内容或客户端动作。
   *
   * @param {string} block 事件文本块
   * @returns {void}
   */
  function dispatchBlock(block) {
    if (!block.trim()) return
    let eventName = 'message'
    const dataLines = []
    block.split(/\r?\n/).forEach((line) => {
      if (line.startsWith('event:')) {
        eventName = line.slice(6).trim()
      } else if (line.startsWith('data:')) {
        dataLines.push(line.slice(5).trimStart())
      }
    })
    if (!dataLines.length) return
    try {
      const payload = JSON.parse(dataLines.join('\n'))
      parsedEventCount += 1
      if (eventName === 'client-action' || payload.type === 'client_action') {
        onAction && onAction(payload.action)
        return
      }
      const content = payload.choices?.[0]?.delta?.content
      if (content) {
        onMessage && onMessage(content)
      }
    } catch (error) {
      console.warn('[ai-assistant] 忽略无法解析的 SSE 事件:', error)
    }
  }

  /**
   * 消费解码后的增量文本并按空行切分事件块。
   *
   * @param {string} text 新增文本
   * @param {boolean} [flush=false] 是否在流结束时刷出剩余缓冲
   * @returns {void}
   */
  function consume(text, flush = false) {
    buffer += text
    const blocks = buffer.split(/\r?\n\r?\n/)
    buffer = blocks.pop() || ''
    blocks.forEach(dispatchBlock)
    if (flush && buffer.trim()) {
      dispatchBlock(buffer)
      buffer = ''
    }
  }

  const task = wx.request({
    url: endpoints.assistantChat,
    method: 'POST',
    data: { conversationId, userMessage },
    header: buildHeaders(),
    enableChunked: true,
    responseType: 'arraybuffer',
    success(res) {
      consume(decoder.decode(), true)
      if (res.statusCode !== 200) {
        onError && onError(new Error(`服务请求失败（${res.statusCode}）`))
        return
      }
      if (!parsedEventCount && rawText.trim()) {
        try {
          const body = JSON.parse(rawText)
          if (body.code !== 0 && body.code !== 200) {
            onError && onError(new Error(body.msg || 'AI 助手暂时不可用'))
            return
          }
        } catch (error) {
          console.warn('[ai-assistant] 流式响应未包含可识别事件:', error)
        }
      }
      onComplete && onComplete()
    },
    fail(error) {
      if (error && error.errMsg && error.errMsg.includes('abort')) return
      onError && onError(error)
    },
  })

  if (task && typeof task.onChunkReceived === 'function') {
    task.onChunkReceived((res) => {
      const text = decoder.decode(new Uint8Array(res.data), { stream: true })
      rawText += text
      consume(text)
    })
  }

  return task
}
