/**
 * AI 分析全屏面板（共用）
 *
 * 支持两种内容：
 *   mode = 'followup'  跟进点评（写跟进页草稿 / 单条历史记录）
 *   mode = 'analysis'  客资 AI 分析（客资分析与小叮当专家建议同屏展示）
 *
 * 写跟进页、客户详情、客资详情都通过这个组件渲染，保证窗口结构、
 * 状态流转与视觉完全一致。数据与请求仍由页面持有，组件只负责展示，
 * 把「退出 / 重试 / 刷新」抛回页面。
 */
Component({
  options: {
    // 面板内用到 app.wxss 里的 icon-svg / icon-sparkles
    addGlobalClass: true
  },

  properties: {
    show: { type: Boolean, value: false },
    // 'followup' 跟进点评 / 'analysis' 客资 AI 分析（含专家建议两段）
    mode: { type: String, value: 'followup' },
    status: { type: String, value: 'idle' }, // 'idle' | 'streaming' | 'done' | 'error'
    advice: { type: Object, value: null },   // followup 模式：归一化后的点评
    analysis: { type: Object, value: null }, // analysis 模式：归一化后的客资报告
    title: { type: String, value: '记录 AI 分析' },
    name: { type: String, value: '' },           // 标题旁的对象名称（客资姓名）
    meta: { type: String, value: '' },           // 分析模式工具栏说明
    refreshable: { type: Boolean, value: false },
    context: { type: String, value: '' },        // 副标题：分析的是哪条记录
    thinking: { type: String, value: '' },
    thinkingTrimmed: { type: Boolean, value: false },
    error: { type: String, value: '' },
    partial: { type: Boolean, value: false },
    // followup 模式：与点评同时展示的客资分析及专家建议
    customerAnalysis: { type: String, value: '' },
    customerBasis: { type: String, value: '' },
    expertAdvice: { type: String, value: '' },
    customerLoading: { type: Boolean, value: false },
    customerStatus: { type: String, value: 'idle' },
    customerError: { type: String, value: '' },

    // 自定义导航栏的页面（如写跟进页）才需要：面板铺到状态栏下方，
    // 头部要自己让开状态栏和右上角胶囊；原生导航栏页面传 false 即可
    immersive: { type: Boolean, value: false },

    // 文案按页面/场景覆盖，默认值即客户详情页的说法
    errorTitle: { type: String, value: '暂时无法生成分析' },
    emptyTitle: { type: String, value: '本次没有生成有效分析' },
    emptyText: { type: String, value: '可以重新分析这条记录' },
    loadingTitle: { type: String, value: '正在分析这段跟进' },
    loadingSub: { type: String, value: '结果会实时出现，请勿退出' },
    retryText: { type: String, value: '重试' }
  },

  data: {
    headerTop: 0,        // px，沉浸模式下头部内容顶部偏移
    capsuleReserve: 32,  // px，沉浸模式下头部右侧给胶囊让出的宽度
    activeTab: 'advice'  // 分析模式：'advice' | 'profile' | 'talk'
  },

  observers: {
    // 每次重新打开面板回到默认页签
    show(val) {
      if (val) this.setData({ activeTab: 'advice' });
    }
  },

  lifetimes: {
    attached() {
      if (!this.data.immersive) return;
      // 与首页同一套算法：头部内容对齐胶囊，右侧留出胶囊宽度
      let headerTop = 44;
      let capsuleReserve = 32;
      try {
        const sysInfo = wx.getSystemInfoSync();
        headerTop = (sysInfo.statusBarHeight || 24) + 8;
        const capsule = wx.getMenuButtonBoundingClientRect();
        if (capsule && capsule.bottom) {
          headerTop = capsule.top;
          capsuleReserve = sysInfo.windowWidth - capsule.left + 16;
        }
      } catch (err) {}
      this.setData({ headerTop, capsuleReserve });
    }
  },

  methods: {
    onClose() {
      this.triggerEvent('close');
    },

    onRetry() {
      this.triggerEvent('retry');
    },

    /** 分析模式：刷新报告（force 重读，由页面决定） */
    onRefresh() {
      this.triggerEvent('refresh');
    },

    /** 点评模式：客资分析失败后手动重试 */
    onCustomerRetry() {
      this.triggerEvent('customerretry');
    },

    /** 分析模式：切换报告页签 */
    switchTab(e) {
      const tab = e.currentTarget.dataset.tab;
      if (tab && tab !== this.data.activeTab) {
        this.setData({ activeTab: tab });
      }
    },

    /** 面板内的 catchtouchmove 占位，挡住穿透到页面滚动的触摸 */
    noop() {},

    onCopy(e) {
      const text = e.currentTarget.dataset.text;
      if (!text) return;
      wx.setClipboardData({
        data: text,
        success() {
          wx.showToast({ title: '话术已复制', icon: 'none', duration: 1600 });
        }
      });
    }
  }
});
