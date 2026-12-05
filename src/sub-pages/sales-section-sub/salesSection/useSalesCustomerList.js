import { ref, reactive } from 'vue'
import { getSessionStore } from '../../../stores/session.js'
import {
  fetchNotifications,
  fetchLeadStats,
  fetchTagGroup,
  fetchSalesOptions,
  fetchCustomerPageByRole,
  fetchMyStats,
  refundCustomerToSeas,
  buildCustomerExportUrl,
} from '../api.js'

/**
 * 统一错误提示。
 *
 * @param {string} msg 错误文案
 * @returns {void}
 */
export function showError(msg) {
  uni.showToast({ title: msg || '请求失败', icon: 'none', duration: 2000 })
}

/**
 * 空值字符串安全归一化，过滤后端返回的 "null"/"undefined" 字面量。
 *
 * @param {any} value 原始值
 * @returns {string} 清洗后的文本
 */
export function safeText(value) {
  if (value === null || value === undefined) return ''
  const text = String(value).trim()
  return text === 'null' || text === 'undefined' ? '' : text
}

/**
 * 归一化客资列表项的展示字段（保留长整型 customerId 原值不动）。
 *
 * @param {Record<string, any>} item 客户数据项
 * @returns {Record<string, any>} 归一化后的客户项
 */
export function normalizeCustomerDisplay(item) {
  item.name = safeText(item.name) || '未命名客户'
  item.tel = safeText(item.tel)
  item.followerName = safeText(item.followerName)
  item.intentLeve = safeText(item.intentLeve)
  item.createTime = safeText(item.createTime)
  item.dueDate = safeText(item.dueDate)
  return item
}

/**
 * 将 Date 对象格式化为 YYYY-MM-DD。
 *
 * @param {Date} date 日期对象
 * @returns {string} 日期字符串
 */
export function getDateStr(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

/**
 * 获取本月起止日期范围（月初至月末）。
 *
 * @returns {{ start: string, end: string }} 起止日期
 */
export function getMonthRange() {
  const now = new Date()
  const start = new Date(now.getFullYear(), now.getMonth(), 1)
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 0)
  return { start: getDateStr(start), end: getDateStr(end) }
}

/**
 * 按自然月偏移日期并自动收敛至目标月末。
 *
 * @param {Date} date 基准日期
 * @param {number} delta 偏移月数
 * @returns {Date} 偏移后的日期
 */
export function shiftMonths(date, delta) {
  const d = new Date(date.getTime())
  const day = d.getDate()
  d.setDate(1)
  d.setMonth(d.getMonth() + delta)
  const lastDay = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()
  d.setDate(Math.min(day, lastDay))
  return d
}

/**
 * 获取最近三个月起止日期范围。
 *
 * @returns {{ start: string, end: string }} 起止日期
 */
export function getLastThreeMonthsRange() {
  const now = new Date()
  return { start: getDateStr(shiftMonths(now, -3)), end: getDateStr(now) }
}

/**
 * 获取本周起止日期范围（周一至今天）。
 *
 * @returns {{ start: string, end: string }} 起止日期
 */
export function getWeekRange() {
  const now = new Date()
  const day = now.getDay() || 7
  const start = new Date(now)
  start.setDate(now.getDate() - day + 1)
  return { start: getDateStr(start), end: getDateStr(now) }
}

/**
 * 获取当日日期范围。
 *
 * @returns {{ start: string, end: string }} 起止日期
 */
export function getDayRange() {
  const today = getDateStr(new Date())
  return { start: today, end: today }
}

/**
 * 计算转化漏斗四宫格占总客的比例（最小 2% 可见）。
 *
 * @param {Record<string, any>} [stats={}] 线索统计对象
 * @returns {{ total: number, valid: number, arrival: number, deal: number }} 百分比集合
 */
export function buildFunnelPct(stats = {}) {
  const base = Number(stats.totalLeads) || 0
  const share = (value) => {
    if (!base) return 0
    const v = Number(value) || 0
    if (v <= 0) return 0
    return Math.max(2, Math.min(100, Math.round((v / base) * 100)))
  }
  return {
    total: base ? 100 : 0,
    valid: share(stats.validLeads),
    arrival: share(stats.arrivals),
    deal: share(stats.deals),
  }
}

/**
 * 客资管理页与 AI 客资分析页共用的列表、统计、筛选与导出组合式逻辑。
 *
 * @returns {Record<string, any>} 页面响应式状态与交互处理函数
 */
export function useSalesCustomerList() {
  const isSalesRole = ref(false)
  const isAdmin = ref(false)
  const keyword = ref('')
  const currentIndex = ref(0)
  const intentLeve = ref('高意向')
  const pageSize = 10
  const pageNum = ref(1)
  const types = ref('')
  const toLoad = ref(false)
  const myPageList = ref([])

  const userId = ref('')
  const choiceIndex1 = ref(-1)
  const nickname = ref('负责人')
  const userPage = ref([])
  const tagGroupList = ref([])
  const newMonth = ref(-1)
  const year = ref('')
  const leadStats = ref({})
  const funnelPct = ref({ total: 0, valid: 0, arrival: 0, deal: 0 })
  const myReminders = ref([])

  const timeTabIndex = ref(1)
  const timeTabList = [
    { month: -3, name: '今日' },
    { month: -1, name: '本月' },
    { month: 5, name: '历史' },
  ]
  const monthStartDate = ref('')
  const monthEndDate = ref('')
  const showTag = ref(false)
  const startDate = ref('')
  const endDate = ref('')

  const tabList = [
    { name: '高意向', activeColor: '#3F6FFF' },
    { name: '中意向', activeColor: '#F84343' },
    { name: '低意向', activeColor: '#0BBD71' },
    { name: '全部', activeColor: '#aaaaaa' },
  ]
  const myStats = ref({})
  const remindList = ['全部', '已提醒', '未提醒']
  const remindIndex = ref(0)
  const bgColor = ref('')
  const wzColor = ref('')

  // 导出抽屉状态
  const exportPanelVisible = ref(false)
  const exportLoading = ref(false)
  const exportFollowerIndex = ref(0)
  const exportFollowerList = ref([{ name: '不限', userId: '' }])
  const exportDateShortcut = ref('本月')
  const exportForm = reactive({
    followerId: '',
    intentLeve: '',
    createTimeStart: '',
    createTimeEnd: '',
    isValid: '',
    isContract: '',
  })

  let listRequestToken = null
  let statsRequestToken = null
  let scrollTimer = null

  /**
   * 根据当前角色编码初始化身份标志。
   *
   * @returns {void}
   */
  function initRoleFlags() {
    const roleCode = getSessionStore().role
    isSalesRole.value = roleCode === 'SALES'
    isAdmin.value = ['ADMIN', 'APP_SUPER_ADMIN', 'BOSS'].includes(roleCode)
  }

  /**
   * 构造列表与统计共用的时间查询参数。
   *
   * @returns {Record<string, any>} 时间筛选对象
   */
  function buildTimeParams() {
    if (timeTabIndex.value === 2) {
      const params = {}
      if (startDate.value) params.createTimeStart = `${startDate.value} 00:00:00`
      if (endDate.value) params.createTimeEnd = `${endDate.value} 23:59:59`
      return params
    }
    if (newMonth.value === -3) {
      const today = getDateStr(new Date())
      return {
        createTimeStart: `${today} 00:00:00`,
        createTimeEnd: `${today} 23:59:59`,
      }
    }
    if (newMonth.value === -1) {
      return { timeCycle: 'month' }
    }
    return {}
  }

  /**
   * 拉取顶部提醒通知列表。
   *
   * @returns {Promise<void>}
   */
  async function loadMyReminders() {
    try {
      myReminders.value = await fetchNotifications()
      uni.hideLoading()
    } catch (err) {
      showError(err?.message || '获取提醒失败')
    }
  }

  /**
   * 拉取线索漏斗统计数据。
   *
   * @returns {Promise<void>}
   */
  async function loadLeadStats() {
    const data = {}
    if (timeTabIndex.value === 2) {
      data.queryPeriod = 5
      if (startDate.value) data.startDate = `${startDate.value} 00:00:00`
      if (endDate.value) data.endDate = `${endDate.value} 23:59:59`
    } else {
      const periodMap = { '-3': 2, '-1': 0, '-2': 1 }
      if (periodMap[String(newMonth.value)] !== undefined) {
        data.queryPeriod = periodMap[String(newMonth.value)]
      } else {
        data.queryPeriod = 1
        data.year = newMonth.value == 1 ? Number(year.value) - 1 : Number(year.value)
        data.month = newMonth.value == 1 ? 12 : Number(newMonth.value) - 1
      }
    }
    try {
      const res = await fetchLeadStats(data)
      leadStats.value = res
      funnelPct.value = buildFunnelPct(res)
      uni.hideLoading()
    } catch (err) {
      showError(err?.message || '获取线索统计失败')
    }
  }

  /**
   * 拉取标签分类统计列表。
   *
   * @returns {Promise<void>}
   */
  async function loadTagGroup() {
    try {
      tagGroupList.value = await fetchTagGroup({ queryPeriod: 1 })
    } catch (err) {
      showError(err?.message || '获取标签统计失败')
    }
  }

  /**
   * 拉取业务负责人下拉列表并同步到导出面板选项。
   *
   * @returns {Promise<void>}
   */
  async function loadUserOptions() {
    try {
      const list = await fetchSalesOptions()
      userPage.value = list
      exportFollowerList.value = [{ name: '不限', userId: '' }, ...list]
      uni.hideLoading()
    } catch (err) {
      showError(err?.message || '获取销售员列表失败')
    }
  }

  /**
   * 按当前条件分页拉取客资列表（支持竞态丢弃）。
   *
   * @returns {Promise<void>}
   */
  async function loadList() {
    const token = {}
    listRequestToken = token
    toLoad.value = true

    const data = {
      pageSize,
      pageNum: pageNum.value,
      ...buildTimeParams(),
    }
    if (userId.value) data.followerId = userId.value
    if (intentLeve.value !== '全部') data.intentLeve = intentLeve.value
    if (keyword.value) data.name = keyword.value

    if (isSalesRole.value) {
      const remindMap = { '1': true, '2': false }
      const status = remindMap[String(remindIndex.value)]
      if (status !== undefined) data.reminderStatus = status
    }

    try {
      const { rows } = await fetchCustomerPageByRole(isSalesRole.value, data)
      if (listRequestToken !== token) return
      const normalized = rows.map((item) => normalizeCustomerDisplay({ ...item, check: false }))
      const base = pageNum.value === 1 ? [] : myPageList.value
      myPageList.value = base.concat(normalized)
      types.value = normalized.length === pageSize ? 1 : 2
    } catch (err) {
      if (listRequestToken === token && err?.message) {
        showError(err.message)
      }
    } finally {
      if (listRequestToken === token) {
        toLoad.value = false
      }
    }
  }

  /**
   * 拉取各意向度统计数量（支持竞态丢弃）。
   *
   * @returns {Promise<void>}
   */
  async function loadMyStats() {
    const token = {}
    statsRequestToken = token
    try {
      const data = await fetchMyStats(buildTimeParams())
      if (statsRequestToken !== token) return
      myStats.value = data
    } catch (err) {
      if (statsRequestToken === token && err?.message) {
        showError(err.message)
      }
    }
  }

  /**
   * 销毁时清理竞态令牌与防抖定时器。
   *
   * @returns {void}
   */
  function cleanupRequests() {
    listRequestToken = null
    statsRequestToken = null
    if (scrollTimer) {
      clearTimeout(scrollTimer)
      scrollTimer = null
    }
  }

  /**
   * 处理页面滚动防抖，切换顶部导航背景色。
   *
   * @param {{ scrollTop: number }} e 滚动事件
   * @returns {void}
   */
  function handlePageScroll(e) {
    if (scrollTimer) return
    scrollTimer = setTimeout(() => {
      scrollTimer = null
      bgColor.value = e.scrollTop > 0 ? '#ffffff' : ''
      wzColor.value = e.scrollTop > 0 ? 'black' : ''
    }, 300)
  }

  /**
   * 触底加载下一页客资。
   *
   * @returns {void}
   */
  function handleReachBottom() {
    if (!toLoad.value && types.value === 1) {
      pageNum.value += 1
      loadList()
    }
  }

  /**
   * 切换顶部时间周期标签（今日/本月/历史）。
   *
   * @param {number} index 标签索引
   * @param {number} m 周期编码
   * @returns {void}
   */
  function handleSwitchTimeTab(index, m) {
    const monthRange = getMonthRange()
    timeTabIndex.value = index
    newMonth.value = m
    pageNum.value = 1
    monthStartDate.value = monthRange.start
    monthEndDate.value = monthRange.end
    if (m === 5 && (!startDate.value || !endDate.value)) {
      const historyRange = getLastThreeMonthsRange()
      startDate.value = historyRange.start
      endDate.value = historyRange.end
    }
    loadLeadStats()
    loadMyStats()
    loadList()
  }

  /**
   * 修改自定义开始日期并刷新三块数据。
   *
   * @param {{ detail: { value: string } }} e 选择器事件
   * @returns {void}
   */
  function handleStartDateChange(e) {
    startDate.value = e.detail.value
    pageNum.value = 1
    loadLeadStats()
    loadMyStats()
    loadList()
  }

  /**
   * 修改自定义结束日期并刷新三块数据。
   *
   * @param {{ detail: { value: string } }} e 选择器事件
   * @returns {void}
   */
  function handleEndDateChange(e) {
    endDate.value = e.detail.value
    pageNum.value = 1
    loadLeadStats()
    loadMyStats()
    loadList()
  }

  /**
   * 切换意向度 Tab 并重新查询列表。
   *
   * @param {number} index Tab 索引
   * @param {string} level 意向度名称
   * @returns {void}
   */
  function handleSelectIntent(index, level) {
    pageNum.value = 1
    currentIndex.value = index
    intentLeve.value = level
    loadList()
  }

  /**
   * 选择业务负责人过滤列表。
   *
   * @param {{ detail: { value: string | number } }} e picker 变更事件
   * @returns {void}
   */
  function handleSelectFollower(e) {
    const idx = Number(e.detail.value)
    const user = userPage.value[idx]
    if (!user) return
    userId.value = user.userId
    choiceIndex1.value = idx
    nickname.value = user.name
    pageNum.value = 1
    loadList()
  }

  /**
   * 选择提醒状态过滤列表（仅普通销售）。
   *
   * @param {{ detail: { value: string | number } }} e picker 变更事件
   * @returns {void}
   */
  function handleSelectRemind(e) {
    remindIndex.value = Number(e.detail.value)
    pageNum.value = 1
    loadList()
    loadMyStats()
  }

  /**
   * 输入客户姓名搜索关键字并刷新列表。
   *
   * @param {{ detail: { value: string } }} e 输入事件
   * @returns {void}
   */
  function handleKeywordInput(e) {
    keyword.value = e.detail.value
    pageNum.value = 1
    loadList()
  }

  /**
   * 拨打客户电话。
   *
   * @param {string} tel 手机号
   * @returns {void}
   */
  function handlePhoneCall(tel) {
    if (!tel) {
      uni.showToast({ title: '暂无联系方式', icon: 'none' })
      return
    }
    uni.makePhoneCall({ phoneNumber: String(tel) })
  }

  /**
   * 点击客户卡片进入详情页。
   *
   * @param {string} id 客户 ID
   * @returns {void}
   */
  function handleItemTap(id) {
    if (isSalesRole.value) {
      uni.navigateTo({ url: `/sub-pages/sales-section-sub/salesSection/viewDetail/index?id=${id}` })
    } else {
      uni.navigateTo({ url: `/sub-pages/guest-capital-sub/clientDetails/clientDetails?customerId=${id}` })
    }
  }

  /**
   * 跳转客户轨迹详情页。
   *
   * @param {string} id 客户 ID
   * @returns {void}
   */
  function handleJumpTrajectory(id) {
    uni.navigateTo({
      url: `/sub-pages/sales-section-sub/salesSection/trajectoryDetail/index?customerId=${id}`,
    })
  }

  /**
   * 将指定客户退回公海并刷新列表。
   *
   * @param {string} id 客户 ID
   * @returns {void}
   */
  function handleSendBack(id) {
    uni.showModal({
      title: '提示',
      content: '确认退回公海？',
      success: async (res) => {
        if (!res.confirm) return
        try {
          await refundCustomerToSeas(id)
          uni.showToast({ title: '已退回公海', icon: 'success' })
          pageNum.value = 1
          loadList()
        } catch (err) {
          showError(err?.message || '操作失败')
        }
      },
    })
  }

  /**
   * 处理销售卡片底部“创建/修改提醒”或“查看详情”动作。
   *
   * @param {number} actionIndex 操作类型（1 提醒，2 查看详情）
   * @param {string} id reminderId 或 customerId
   * @param {string} [customerId=''] 客户 ID
   * @returns {void}
   */
  function handleQuickItemAction(actionIndex, id, customerId = '') {
    if (actionIndex === 1) {
      if (isSalesRole.value) {
        uni.requestSubscribeMessage({
          tmplIds: [getSessionStore().birthdayTemplateId || 'WRSJ6awVT1nZQINDmDgy2IyECMOFHpdqEi9NJNU0PnI'],
          complete: () => {
            uni.navigateTo({
              url: `/sub-pages/sales-section-sub/salesSection/remind/index?reminderId=${id || ''}&customerId=${customerId}`,
            })
          },
        })
      } else {
        uni.navigateTo({
          url: `/sub-pages/sales-section-sub/salesSection/remind/index?reminderId=${id || ''}&customerId=${customerId}`,
        })
      }
    } else if (actionIndex === 2) {
      uni.navigateTo({
        url: `/sub-pages/guest-capital-sub/clientDetails/clientDetails?customerId=${id}`,
      })
    }
  }

  /**
   * 点击“写跟进”进入跟进页并注册返回刷新回调。
   *
   * @param {Record<string, any>} item 客户对象
   * @returns {void}
   */
  function handleGoFollowUp(item) {
    uni.navigateTo({
      url: `/sub-pages/sales-section-sub/salesSection/followUp/index?customerId=${item.customerId}&intentLeve=${item.intentLeve || ''}&customerTagId=${item.customerTagId || ''}`,
      events: {
        refresh: () => {
          pageNum.value = 1
          loadList()
        },
      },
    })
  }

  /**
   * 点击“AI 分析”进入跟进页并自动滚动定位到 AI 点评区。
   *
   * @param {Record<string, any>} item 客户对象
   * @returns {void}
   */
  function handleGoAiAnalysis(item) {
    uni.navigateTo({
      url: `/sub-pages/sales-section-sub/salesSection/followUp/index?customerId=${item.customerId}&intentLeve=${item.intentLeve || ''}&customerTagId=${item.customerTagId || ''}&scrollToAi=1`,
      events: {
        refresh: () => {
          pageNum.value = 1
          loadList()
        },
      },
    })
  }

  /**
   * 重置导出筛选表单为默认本月范围。
   *
   * @returns {void}
   */
  function resetExportForm() {
    const range = getMonthRange()
    exportFollowerIndex.value = 0
    exportDateShortcut.value = '本月'
    exportForm.followerId = ''
    exportForm.intentLeve = ''
    exportForm.createTimeStart = range.start
    exportForm.createTimeEnd = range.end
    exportForm.isValid = ''
    exportForm.isContract = ''
  }

  /**
   * 选择导出业务员。
   *
   * @param {{ detail: { value: string | number } }} e picker 变更事件
   * @returns {void}
   */
  function handleExportFollowerChange(e) {
    const idx = Number(e.detail.value)
    const item = exportFollowerList.value[idx]
    exportFollowerIndex.value = idx
    exportForm.followerId = (item && item.userId) || ''
  }

  /**
   * 快捷设置导出日期范围（当日/本周/本月）。
   *
   * @param {string} label 快捷标签
   * @returns {void}
   */
  function handleExportDateShortcut(label) {
    let range = getMonthRange()
    if (label === '当日') range = getDayRange()
    else if (label === '本周') range = getWeekRange()
    exportDateShortcut.value = label
    exportForm.createTimeStart = range.start
    exportForm.createTimeEnd = range.end
  }

  /**
   * 提交导出客资请求并落盘打开 Excel 文档。
   *
   * @returns {void}
   */
  function handleDoExport() {
    if (exportLoading.value) return
    exportLoading.value = true
    const url = buildCustomerExportUrl(exportForm)
    const token = getSessionStore().token

    uni.request({
      url,
      method: 'POST',
      responseType: 'arraybuffer',
      header: {
        Authorization: token ? `Bearer ${token}` : '',
        Clientid: '428a8310cd442757ae699df5d894f051',
        'content-language': 'zh_CN',
        'content-type': 'application/json',
      },
      success: (res) => {
        if (res.statusCode !== 200) {
          try {
            const bytes = new Uint8Array(res.data)
            let text = ''
            for (let i = 0; i < bytes.length; i++) text += String.fromCharCode(bytes[i])
            const json = JSON.parse(decodeURIComponent(escape(text)))
            showError(json.msg || '导出失败，请重试')
          } catch (e) {
            showError('导出失败，请重试')
          }
          exportLoading.value = false
          return
        }

        const fs = uni.getFileSystemManager()
        const filePath = `${wx.env.USER_DATA_PATH}/export_customer_${Date.now()}.xlsx`
        fs.writeFile({
          filePath,
          data: res.data,
          encoding: 'binary',
          success: () => {
            uni.openDocument({
              filePath,
              fileType: 'xlsx',
              showMenu: true,
              success: () => {
                uni.showToast({ title: '导出成功', icon: 'success' })
              },
              fail: () => {
                uni.showModal({
                  title: '文件已生成',
                  content: '请在手机「文件」或「文件管理」App 中打开导出的 Excel 文件',
                  showCancel: false,
                })
              },
            })
          },
          fail: () => {
            showError('文件写入失败，请重试')
          },
          complete: () => {
            exportLoading.value = false
            exportPanelVisible.value = false
          },
        })
      },
      fail: () => {
        showError('网络异常，导出失败')
        exportLoading.value = false
      },
    })
  }

  return {
    isSalesRole,
    isAdmin,
    keyword,
    currentIndex,
    intentLeve,
    pageNum,
    types,
    toLoad,
    myPageList,
    userId,
    choiceIndex1,
    nickname,
    userPage,
    tagGroupList,
    newMonth,
    year,
    leadStats,
    funnelPct,
    myReminders,
    timeTabIndex,
    timeTabList,
    monthStartDate,
    monthEndDate,
    showTag,
    startDate,
    endDate,
    tabList,
    myStats,
    remindList,
    remindIndex,
    bgColor,
    wzColor,
    exportPanelVisible,
    exportLoading,
    exportFollowerIndex,
    exportFollowerList,
    exportDateShortcut,
    exportForm,
    initRoleFlags,
    loadMyReminders,
    loadLeadStats,
    loadTagGroup,
    loadUserOptions,
    loadList,
    loadMyStats,
    cleanupRequests,
    handlePageScroll,
    handleReachBottom,
    handleSwitchTimeTab,
    handleStartDateChange,
    handleEndDateChange,
    handleSelectIntent,
    handleSelectFollower,
    handleSelectRemind,
    handleKeywordInput,
    handlePhoneCall,
    handleItemTap,
    handleJumpTrajectory,
    handleSendBack,
    handleQuickItemAction,
    handleGoFollowUp,
    handleGoAiAnalysis,
    resetExportForm,
    handleExportFollowerChange,
    handleExportDateShortcut,
    handleDoExport,
  }
}
