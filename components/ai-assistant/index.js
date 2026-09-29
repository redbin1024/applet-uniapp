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
    loadingHistory: false,
    sending: false,
    inputValue: '',
    conversationId: '',
    messages: [],
    suggestions: SUGGESTIONS,
    scrollIntoView: '',
    scrollWithAnimation: true,
    actionBusyId: '',
    headerTop: 48, // 头部内容顶部偏移（px），attached 阶段按胶囊精确计算
    capsuleReserve: 100, // 头部右侧给胶囊让出的宽度（px），同样 attached 阶段计算
  },

  lifetimes: {
    attached() {
      this.calculateHeaderTop();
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
     * 计算头部内容的避让参数。面板是全屏的，头部浅色底铺到屏幕顶部（含状态栏区域），
     * 所以算的不是面板上沿，而是：
     * - headerTop：内容行顶部。与胶囊同高对齐，而不是被压到胶囊下面 —— 压下去会在
     *   头部上方空出一大条
     * - capsuleReserve：右侧让给胶囊的宽度，关闭按钮才能紧贴胶囊左边而不被遮挡
     */
    calculateHeaderTop() {
      let headerTop = 0;
      let capsuleReserve = 0;
      try {
        const sysInfo = wx.getSystemInfoSync();
        // 兜底：状态栏下方 4px；右侧按典型胶囊宽 + 右边距 + 间距估算
        headerTop = (sysInfo.statusBarHeight || 24) + 4;
        capsuleReserve = 100;
        const capsule = wx.getMenuButtonBoundingClientRect();
        if (capsule && capsule.bottom) {
          headerTop = capsule.top;
          capsuleReserve = sysInfo.windowWidth - capsule.left + 16;
        }
      } catch (err) {
        console.warn('[ai-assistant] 计算头部安全区失败:', err);
      }
      this.setData({ headerTop, capsuleReserve });
    },

    onLauncherTap() {
      const hasMessages = this.data.messages.length > 0;
      // 已有消息（复用会话）：面板一打开即定位到底部；并延迟再定位一次兜底，
      // 避免首次挂载时 scroll-into-view 未生效导致停留在顶部
      this.setData({
        expanded: true,
        scrollWithAnimation: false,
        scrollIntoView: hasMessages ? `message_anchor_${Date.now()}` : '',
      });
      if (hasMessages) {
        setTimeout(() => this.setData({ scrollIntoView: `message_anchor_${Date.now()}` }), 60);
      }
      return this.ensureConversation().catch(error => this.showError(error));
    },

    onCloseTap() {
      this.setData({ expanded: false });
    },

    /**
     * 原生 page-container 拦到返回（右滑 / 安卓物理键 / 左上角返回）时触发。
     * 此时小程序已把容器的 show 置为 false，这里把面板状态同步收起来，
     * 否则数据仍是 true，下次再展开时 setData 值没变、面板就弹不出来了。
     */
    onBackClose() {
      if (this.data.expanded) {
        this.setData({ expanded: false });
      }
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
        this.setData({
          conversationId: conversation.conversationId,
          messages: [],
        });
        return conversation.conversationId;
      });
    },

    loadMessages(conversationId) {
      this.setData({ loadingHistory: true });
      return assistantApi.listMessages(conversationId)
        .then(page => {
          const records = (page && (page.records || page.rows)) || [];
          // 按后端返回顺序展示，无需再 reverse：最新消息位于列表底部，符合聊天习惯
          const messages = records.map(item => ({
            id: `history_${item.messageId}`,
            role: item.type === 'USER' ? 'user' : 'assistant',
            content: item.type === 'USER'
              ? (item.content || '') : formatAssistantContent(item.content),
          }));
          // 消息与锚点同一次 setData 渲染：scroll-view 已在加载态挂载，
          // 渲染时即滚动到底部；关闭动画避免"滚动过程"，也不留顶部闪烁
          this.setData({
            messages,
            loadingHistory: false,
            scrollWithAnimation: false,
            scrollIntoView: `message_anchor_${Date.now()}`,
          });
        })
        .catch(error => {
          this.setData({ loadingHistory: false });
          throw error;
        });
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

      // 先落占位气泡再建会话：让“正在思考中”在等待会话/接口时即刻可见，
      // 同时 sending 同步置位，避免建会话期间重复发送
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

      this.ensureConversation().then(conversationId => {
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
      }).catch(error => {
        // 消息已上屏，这里补一条失败文案，避免气泡永远停留在“正在思考中”
        this.finishStream(assistantMessageId, '抱歉，会话初始化失败，请稍后再试。');
        this.showError(error);
      });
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
      // 追加/流式输出：新锚点每次唯一，开启动画平滑跟随到底
      this.setData({ scrollWithAnimation: true, scrollIntoView: anchor });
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
