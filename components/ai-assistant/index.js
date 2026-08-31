const assistantApi = require('../../services/aiAssistant.js');

const SUGGESTIONS = [
  '总结本月经营情况',
  '今天新增了多少客资？',
  '分析本月渠道表现',
  '帮我录入一条新客资',
];

const PREVIEW_LABELS = {
  name: '客户姓名',
  tel: '联系方式',
  source: '客户来源',
  dueDate: '预产期',
  intentLevel: '意向度',
  notes: '备注',
  follower: '跟进销售',
};

function messageId(prefix) {
  return `${prefix}_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
}

function formatAssistantContent(content) {
  if (!content) return '';
  const lines = content.replace(/\*\*([^*]+)\*\*/g, '$1').split('\n');
  return lines
    .filter(line => !/^\s*\|?[\s:|-]+\|?\s*$/.test(line))
    .map(line => {
      const withoutHeading = line.replace(/^\s*#{1,6}\s*/, '');
      const trimmed = withoutHeading.trim();
      if (/^\|.*\|$/.test(trimmed)) {
        const cells = trimmed.split('|').map(cell => cell.trim()).filter(Boolean);
        if (cells.length === 2) {
          return cells[0] === '字段' && cells[1] === '内容'
            ? '' : `${cells[0]}：${cells[1]}`;
        }
      }
      return withoutHeading.replace(/^(\s*)[-*]\s+/, '$1• ');
    })
    .filter((line, index, values) => line || index === 0 || values[index - 1])
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

Component({
  data: {
    expanded: false,
    historyVisible: false,
    loadingHistory: false,
    sending: false,
    inputValue: '',
    conversationId: '',
    conversations: [],
    messages: [],
    suggestions: SUGGESTIONS,
    scrollIntoView: '',
    actionBusyId: '',
    panelTop: 96, // 面板顶部初始值（px），attached 阶段按胶囊按钮精确计算
  },

  lifetimes: {
    attached() {
      this.calculatePanelTop();
    },
    detached() {
      if (this.streamTask) {
        this.streamTask.abort();
        this.streamTask = null;
      }
    },
  },

  methods: {
    /**
     * 计算面板顶部偏移，使头部关闭/历史按钮避开右上角微信胶囊按钮
     * 以胶囊底部为基准再留出一段安全间距，保证任何机型都不会被遮挡
     */
    calculatePanelTop() {
      let panelTop = 96;
      try {
        const sysInfo = wx.getSystemInfoSync();
        // 兜底：状态栏高度基础上的估算值
        panelTop = (sysInfo.statusBarHeight || 24) + 60;
        const capsule = wx.getMenuButtonBoundingClientRect();
        if (capsule && capsule.bottom) {
          // 胶囊底部再拉开 20px 间距
          panelTop = capsule.bottom + 20;
        }
      } catch (err) {
        console.warn('[ai-assistant] 计算面板顶部失败:', err);
      }
      this.setData({ panelTop });
    },

    onLauncherTap() {
      this.setData({ expanded: true });
      return this.ensureConversation().then(() => this.scrollToBottom()).catch(error => {
        this.showError(error);
      });
    },

    onCloseTap() {
      this.setData({ expanded: false, historyVisible: false });
    },

    stopPropagation() {},

    noop() {},

    ensureConversation() {
      if (this.conversationReady) {
        return this.conversationReady;
      }
      if (this.data.conversationId) {
        return Promise.resolve(this.data.conversationId);
      }
      this.setData({ loadingHistory: true });
      this.conversationReady = assistantApi.listConversations()
        .then(conversations => {
          const list = conversations || [];
          this.setData({ conversations: list });
          if (list.length) {
            const conversationId = list[0].conversationId;
            this.setData({ conversationId });
            return this.loadMessages(conversationId).then(() => conversationId);
          }
          return this.createConversation();
        })
        .finally(() => {
          this.conversationReady = null;
          this.setData({ loadingHistory: false });
        });
      return this.conversationReady;
    },

    createConversation() {
      return assistantApi.createConversation().then(conversation => {
        const conversations = [conversation].concat(this.data.conversations || []);
        this.setData({
          conversationId: conversation.conversationId,
          conversations,
          messages: [],
          historyVisible: false,
        });
        return conversation.conversationId;
      });
    },

    loadMessages(conversationId) {
      this.setData({ loadingHistory: true });
      return assistantApi.listMessages(conversationId)
        .then(page => {
          const records = (page && (page.records || page.rows)) || [];
          const messages = records.slice().reverse().map(item => ({
            id: `history_${item.messageId}`,
            role: item.type === 'USER' ? 'user' : 'assistant',
            content: item.type === 'USER'
              ? (item.content || '') : formatAssistantContent(item.content),
          }));
          this.setData({ messages });
          this.scrollToBottom();
        })
        .finally(() => this.setData({ loadingHistory: false }));
    },

    onHistoryTap() {
      this.setData({ historyVisible: true, loadingHistory: true });
      assistantApi.listConversations()
        .then(conversations => this.setData({ conversations: conversations || [] }))
        .catch(error => this.showError(error))
        .finally(() => this.setData({ loadingHistory: false }));
    },

    onHistoryClose() {
      this.setData({ historyVisible: false });
    },

    onConversationTap(e) {
      if (this.data.sending) return;
      const conversationId = e.currentTarget.dataset.id;
      if (!conversationId) return;
      this.setData({ conversationId, historyVisible: false });
      this.loadMessages(conversationId).catch(error => this.showError(error));
    },

    onNewConversationTap() {
      if (this.data.sending) return;
      this.setData({ loadingHistory: true });
      this.createConversation()
        .catch(error => this.showError(error))
        .finally(() => this.setData({ loadingHistory: false }));
    },

    onInput(e) {
      this.setData({ inputValue: e.detail.value });
    },

    onSuggestionTap(e) {
      if (this.data.sending) return;
      const text = e.currentTarget.dataset.text;
      this.setData({ inputValue: text });
      this.sendMessage(text);
    },

    onSendTap() {
      this.sendMessage(this.data.inputValue);
    },

    sendMessage(rawText) {
      const text = (rawText || '').trim();
      if (!text || this.data.sending) return;
      this.ensureConversation().then(conversationId => {
        const assistantMessageId = messageId('assistant');
        const messages = this.data.messages.concat([
          { id: messageId('user'), role: 'user', content: text },
          { id: assistantMessageId, role: 'assistant', content: '', streaming: true },
        ]);
        this.setData({
          messages,
          inputValue: '',
          sending: true,
        });
        this.scrollToBottom();

        this.streamTask = assistantApi.streamChat({
          conversationId,
          userMessage: text,
          onMessage: chunk => this.appendAssistantChunk(assistantMessageId, chunk),
          onAction: action => this.appendClientAction(action),
          onComplete: () => this.finishStream(assistantMessageId),
          onError: error => {
            this.finishStream(assistantMessageId, '抱歉，服务暂时不可用，请稍后再试。');
            this.showError(error);
          },
        });
      }).catch(error => this.showError(error));
    },

    appendAssistantChunk(id, chunk) {
      const messages = this.data.messages.map(item => (
        item.id === id ? { ...item, content: `${item.content}${chunk}` } : item
      ));
      this.setData({ messages });
      this.scrollToBottom();
    },

    appendClientAction(action) {
      if (!action || action.type !== 'CONFIRM_ACTION') return;
      const payload = action.payload || {};
      const preview = payload.preview || {};
      const previewItems = Object.keys(preview).map(key => ({
        key,
        label: PREVIEW_LABELS[key] || key,
        value: preview[key] === null || preview[key] === undefined ? '未填写' : String(preview[key]),
      }));
      const messages = this.data.messages.concat([{
        id: messageId('action'),
        role: 'action',
        actionId: payload.actionId,
        title: action.title || '确认操作',
        description: action.description || '',
        previewItems,
        status: 'PENDING',
      }]);
      this.setData({ messages });
      this.scrollToBottom();
    },

    finishStream(id, fallbackContent = '') {
      const messages = this.data.messages.map(item => {
        if (item.id !== id) return item;
        return {
          ...item,
          streaming: false,
          content: formatAssistantContent(
            item.content || fallbackContent || '已完成处理。'
          ),
        };
      });
      this.streamTask = null;
      this.setData({ messages, sending: false });
      this.scrollToBottom();
    },

    onConfirmAction(e) {
      this.handleAction(e.currentTarget.dataset.id, 'confirm');
    },

    onCancelAction(e) {
      this.handleAction(e.currentTarget.dataset.id, 'cancel');
    },

    handleAction(actionId, operation) {
      if (!actionId || this.data.actionBusyId) return;
      const isConfirm = operation === 'confirm';
      this.setData({ actionBusyId: actionId });
      const actionRequest = isConfirm
        ? assistantApi.confirmAction(actionId)
        : assistantApi.cancelAction(actionId);
      actionRequest.then(action => {
        const messages = this.data.messages.map(item => {
          if (item.actionId !== actionId) return item;
          return {
            ...item,
            status: action.status,
            resultMessage: action.result && action.result.message,
          };
        });
        this.setData({ messages });
        wx.showToast({
          title: isConfirm ? '客资录入成功' : '已取消',
          icon: isConfirm ? 'success' : 'none',
        });
      }).catch(error => this.showError(error))
        .finally(() => this.setData({ actionBusyId: '' }));
    },

    scrollToBottom() {
      const anchor = `message_anchor_${Date.now()}`;
      this.setData({ scrollIntoView: '' }, () => {
        this.setData({ scrollIntoView: anchor });
      });
    },

    showError(error) {
      console.error('[ai-assistant]', error);
      wx.showToast({
        title: (error && error.message) || '操作失败，请稍后重试',
        icon: 'none',
        duration: 2500,
      });
    },
  },
});
