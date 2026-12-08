import { ref, shallowRef } from 'vue'
import { fetchCheckinStatus, fetchSuiteStatus } from '../../api.js'
import {
  formatYearMonth,
  getCircularDelta,
  getCircularMonthSlots,
  normalizeRoomCards,
  pad2,
  shiftMonth,
  SWIPER_SLOT_COUNT,
} from '../room-utils.js'

/**
 * 管理“入住查询”Tab 的循环三屏月份滑块、房态卡片缓存与底部房型统计。
 *
 * 采用 circular 三槽位循环映射（activeSlot=当月，+1=下月，+2=上月）：
 * 滑动时由原生 swiper 自主维护 current，JS 仅更新单个离屏槽位，
 * 彻底避免非循环复位造成的闪屏、边界卡死与快速连滑回弹。
 *
 * @param {import('vue').Ref<string>} suiteId 当前筛选房型 ID
 * @returns {Record<string, any>} 入住查询状态与交互方法
 */
export function useCheckinQuery(suiteId) {
  const now = new Date()
  const currentYear = ref(now.getFullYear())
  /** 0-11，与后端 checkinStatus / suiteStatus 接口约定保持一致 */
  const currentMonth = ref(now.getMonth())
  const selectedYearMonth = ref(formatYearMonth(now))

  const suiteStatusList = shallowRef([])
  const monthPanes = shallowRef([
    { key: '', rooms: [], loading: true, gen: 0 },
    { key: '', rooms: [], loading: true, gen: 0 },
    { key: '', rooms: [], loading: true, gen: 0 },
  ])

  /** 与原生 circular swiper 当前停留的槽位保持一致（新挂载默认 0） */
  let activeSlot = 0
  let cacheGen = 0
  let suiteStatusSeq = 0

  /** 已规范化的单月房间卡片数据缓存，key 为 `${suiteId}|${year}|${month0}` */
  const monthDataCache = new Map()
  /** 进行中的单月房态请求去重表 */
  const monthPromiseCache = new Map()
  /** 底部房型统计缓存 */
  const suiteStatusCache = new Map()

  function buildCacheKey(sid, year, month0) {
    return `${sid}|${year}|${month0}`
  }

  /**
   * 拉取并缓存指定年月的规范化房间卡片列表。
   *
   * @param {string} sid 房型 ID
   * @param {number} year 年份
   * @param {number} month0 月份（0-11）
   * @returns {Promise<Array<Record<string, any>>>} 房间卡片数组
   */
  function fetchMonthRooms(sid, year, month0) {
    const cacheKey = buildCacheKey(sid, year, month0)
    if (monthDataCache.has(cacheKey)) {
      return Promise.resolve(monthDataCache.get(cacheKey))
    }
    if (monthPromiseCache.has(cacheKey)) {
      return monthPromiseCache.get(cacheKey)
    }

    const requestGen = cacheGen
    const query = { year, month: pad2(month0) }
    if (sid) query.suitesId = sid

    const promise = fetchCheckinStatus(query)
      .then((data) => {
        const normalized = normalizeRoomCards(data)
        if (requestGen === cacheGen) {
          monthDataCache.set(cacheKey, normalized)
        }
        return normalized
      })
      .catch((err) => {
        uni.showToast({ title: err?.message || '加载房态失败', icon: 'none', duration: 2000 })
        return []
      })
      .finally(() => {
        monthPromiseCache.delete(cacheKey)
      })

    monthPromiseCache.set(cacheKey, promise)
    return promise
  }

  /**
   * 同步循环三屏月份数据：保持未变更槽位对象引用不变，仅更新变化的槽位，
   * 并按单槽位独立回填异步结果，避免整屏闪烁与连滑丢数据。
   *
   * @param {boolean} [showLoading=false] 仅在当月未命中缓存时是否显示全局 loading
   * @returns {Promise<void>}
   */
  async function syncThreeMonthPanes(showLoading = false) {
    const gen = cacheGen
    const slotSnapshot = activeSlot
    const sid = suiteId.value || ''
    const slotTargets = getCircularMonthSlots(slotSnapshot, currentYear.value, currentMonth.value)
    const slotKeys = slotTargets.map((t) => buildCacheKey(sid, t.year, t.month0))
    selectedYearMonth.value = slotTargets[slotSnapshot].ym

    const prevPanes = monthPanes.value
    let changed = false
    const nextPanes = slotTargets.map((t, slotIdx) => {
      const k = slotKeys[slotIdx]
      const existing = prevPanes[slotIdx]
      if (monthDataCache.has(k)) {
        const cachedRooms = monthDataCache.get(k)
        if (
          existing &&
          existing.key === k &&
          existing.gen === gen &&
          !existing.loading &&
          existing.rooms === cachedRooms
        ) {
          return existing
        }
        changed = true
        return { key: k, rooms: cachedRooms, loading: false, gen }
      }
      if (existing && existing.key === k && existing.gen === gen && existing.loading) {
        return existing
      }
      changed = true
      return { key: k, rooms: [], loading: true, gen }
    })

    if (changed) {
      monthPanes.value = nextPanes
    }

    const missingSlots = []
    for (let slotIdx = 0; slotIdx < nextPanes.length; slotIdx += 1) {
      if (nextPanes[slotIdx].loading) missingSlots.push(slotIdx)
    }
    if (!missingSlots.length) return

    let loadingShown = Boolean(showLoading && nextPanes[slotSnapshot].loading)
    if (loadingShown) {
      uni.showLoading({ title: '加载中' })
    }

    try {
      await Promise.all(
        missingSlots.map(async (slotIdx) => {
          const t = slotTargets[slotIdx]
          const k = slotKeys[slotIdx]
          const rooms = await fetchMonthRooms(sid, t.year, t.month0)
          const currentPanes = monthPanes.value
          if (
            currentPanes[slotIdx]?.key === k &&
            currentPanes[slotIdx]?.gen === gen &&
            currentPanes[slotIdx]?.loading
          ) {
            const updated = currentPanes.slice()
            updated[slotIdx] = { key: k, rooms, loading: false, gen }
            monthPanes.value = updated
          }
          if (loadingShown && slotIdx === slotSnapshot) {
            loadingShown = false
            uni.hideLoading()
          }
        }),
      )
    } finally {
      if (loadingShown) {
        uni.hideLoading()
      }
    }
  }

  /**
   * 查询当前年月的房型占用统计（支持缓存命中与并发竞态保护）。
   *
   * @param {{ force?: boolean }} [options] 选项
   * @returns {Promise<void>}
   */
  async function loadSuiteStatus({ force = false } = {}) {
    const sid = suiteId.value || ''
    const year = currentYear.value
    const month0 = currentMonth.value
    const cacheKey = buildCacheKey(sid, year, month0)

    if (!force && suiteStatusCache.has(cacheKey)) {
      suiteStatusList.value = suiteStatusCache.get(cacheKey)
      return
    }

    const seq = ++suiteStatusSeq
    const params = { year, month: month0 }
    if (sid) params.suitesId = sid

    try {
      const data = await fetchSuiteStatus(params)
      const list = Array.isArray(data) ? data : []
      suiteStatusCache.set(cacheKey, list)
      if (seq === suiteStatusSeq) {
        suiteStatusList.value = list
      }
    } catch (err) {
      if (seq === suiteStatusSeq) {
        uni.showToast({ title: err?.message || '获取房型统计失败', icon: 'none', duration: 2000 })
      }
    }
  }

  /**
   * 清空全部入住查询内存缓存（用于强制刷新场景）。
   *
   * @returns {void}
   */
  function invalidateCache() {
    cacheGen += 1
    monthDataCache.clear()
    monthPromiseCache.clear()
    suiteStatusCache.clear()
  }

  /**
   * 将槽位指针重置为 0（用于入住查询面板重新挂载、原生 swiper 回到初始槽位时）。
   *
   * @returns {void}
   */
  function resetSwiperSlot() {
    activeSlot = 0
  }

  /**
   * 按指定月数偏移切换月份并刷新三屏和统计。
   *
   * @param {number} delta 偏移月数（-1 上月，+1 下月）
   * @returns {void}
   */
  function stepMonth(delta) {
    const target = shiftMonth(currentYear.value, currentMonth.value, delta)
    currentYear.value = target.year
    currentMonth.value = target.month0
    selectedYearMonth.value = target.ym
    loadSuiteStatus()
    syncThreeMonthPanes(false)
  }

  /**
   * 处理顶部月份选择器变更。
   *
   * @param {string} ym YYYY-MM 字符串
   * @returns {void}
   */
  function selectYearMonth(ym) {
    if (!ym) return
    const [yStr, mStr] = ym.split('-')
    const nextYear = parseInt(yStr, 10)
    const nextMonth0 = parseInt(mStr, 10) - 1
    if (!Number.isFinite(nextYear) || !Number.isFinite(nextMonth0)) return
    currentYear.value = nextYear
    currentMonth.value = nextMonth0
    selectedYearMonth.value = ym
    loadSuiteStatus()
    syncThreeMonthPanes(true)
  }

  /**
   * 处理循环三屏 swiper 手势切换事件：按环形槽位差计算月份偏移，
   * 仅更新新进入离屏位置的那个槽位，不回写 swiper current。
   *
   * @param {number | { current: number, source?: string }} payload 变更负载
   * @returns {void}
   */
  function onSwiperChange(payload) {
    const nextSlot = typeof payload === 'number' ? payload : payload?.current
    const source = typeof payload === 'object' && payload !== null ? payload.source : 'touch'
    if (source && source !== 'touch') return
    if (!Number.isInteger(nextSlot) || nextSlot < 0 || nextSlot >= SWIPER_SLOT_COUNT) return

    const delta = getCircularDelta(activeSlot, nextSlot)
    if (delta === 0) return

    activeSlot = nextSlot
    const target = shiftMonth(currentYear.value, currentMonth.value, delta)
    currentYear.value = target.year
    currentMonth.value = target.month0
    selectedYearMonth.value = target.ym

    loadSuiteStatus()
    syncThreeMonthPanes(false)
  }

  /**
   * 清理内部状态（保留生命周期钩子接口）。
   *
   * @returns {void}
   */
  function cleanup() {}

  return {
    selectedYearMonth,
    suiteStatusList,
    monthPanes,
    syncThreeMonthPanes,
    loadSuiteStatus,
    invalidateCache,
    resetSwiperSlot,
    stepMonth,
    selectYearMonth,
    onSwiperChange,
    cleanup,
  }
}
