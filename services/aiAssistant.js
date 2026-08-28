const api = require('../config/api.js');
const request = require('../utils/request.js').default;
const { createUtf8StreamDecoder } = require('../utils/utf8StreamDecoder.js');

function getHeaders() {
  const headers = {
    'content-type': 'application/json',
    'Clientid': '428a8310cd442757ae699df5d894f051',
    'content-language': 'zh_CN',
  };
  const token = wx.getStorageSync('token');
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

function unwrap(response) {
  const body = response && response.data;
  if (!body || (body.code !== 0 && body.code !== 200)) {
    throw new Error((body && body.msg) || '请求失败，请稍后重试');
  }
  return body.data;
}

function createConversation(title = '新对话') {
  return request.post(api.assistantConversations, { title }).then(unwrap);
}

function listConversations() {
  return request.get(api.assistantConversations).then(unwrap);
}

function listMessages(conversationId) {
  const url = `${api.assistantConversations}/${conversationId}/messages`;
  return request.get(url, { pageNum: 1, pageSize: 100 }).then(unwrap);
}

function confirmAction(actionId) {
  return request.post(`${api.assistantActions}/${actionId}/confirm`).then(unwrap);
}

function cancelAction(actionId) {
  return request.post(`${api.assistantActions}/${actionId}/cancel`).then(unwrap);
}

function streamChat({ conversationId, userMessage, onMessage, onAction, onError, onComplete }) {
  const decoder = createUtf8StreamDecoder();
  let buffer = '';
  let rawText = '';
  let parsedEventCount = 0;

  function dispatchBlock(block) {
    if (!block.trim()) return;
    let eventName = 'message';
    const dataLines = [];
    block.split(/\r?\n/).forEach(line => {
      if (line.startsWith('event:')) {
        eventName = line.slice(6).trim();
      } else if (line.startsWith('data:')) {
        dataLines.push(line.slice(5).trimStart());
      }
    });
    if (!dataLines.length) return;
    try {
      const payload = JSON.parse(dataLines.join('\n'));
      parsedEventCount += 1;
      if (eventName === 'client-action' || payload.type === 'client_action') {
        onAction && onAction(payload.action);
        return;
      }
      const content = payload.choices
        && payload.choices[0]
        && payload.choices[0].delta
        && payload.choices[0].delta.content;
      if (content) {
        onMessage && onMessage(content);
      }
    } catch (error) {
      console.warn('[ai-assistant] 忽略无法解析的 SSE 事件:', error);
    }
  }

  function consume(text, flush = false) {
    buffer += text;
    const blocks = buffer.split(/\r?\n\r?\n/);
    buffer = blocks.pop() || '';
    blocks.forEach(dispatchBlock);
    if (flush && buffer.trim()) {
      dispatchBlock(buffer);
      buffer = '';
    }
  }

  const task = wx.request({
    url: api.assistantChat,
    method: 'POST',
    data: { conversationId, userMessage },
    header: getHeaders(),
    enableChunked: true,
    responseType: 'arraybuffer',
    success(res) {
      consume(decoder.decode(), true);
      if (res.statusCode !== 200) {
        onError && onError(new Error(`服务请求失败（${res.statusCode}）`));
        return;
      }
      if (!parsedEventCount && rawText.trim()) {
        try {
          const body = JSON.parse(rawText);
          if (body.code !== 0 && body.code !== 200) {
            onError && onError(new Error(body.msg || 'AI 助手暂时不可用'));
            return;
          }
        } catch (error) {
          console.warn('[ai-assistant] 流式响应未包含可识别事件:', error);
        }
      }
      onComplete && onComplete();
    },
    fail(error) {
      if (error && error.errMsg && error.errMsg.includes('abort')) return;
      onError && onError(error);
    },
  });

  task.onChunkReceived(res => {
    const text = decoder.decode(new Uint8Array(res.data), { stream: true });
    rawText += text;
    consume(text);
  });
  return task;
}

module.exports = {
  createConversation,
  listConversations,
  listMessages,
  confirmAction,
  cancelAction,
  streamChat,
};
