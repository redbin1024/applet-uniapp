import { nextTick, ref, shallowRef } from 'vue'
import { fetchCheckinStatus, fetchSuiteStatus } from '../../api.js'
import { formatYearMonth, normalizeRoomCards, pad2, shiftMonth } from '../room-utils.js'

/**
 * 管理“入住查询”Tab 的三屏月份滑块、房态卡片缓存与底部房型统计。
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
    { key: '', rooms: [], loading: true },
    { key: '', rooms: [], loading: true },
    { key: '', rooms: [], loading: true },
  ])

  const swiperCurrent = ref(1)
  const swiperDuration = ref(250)

  let pendingSwipeDelta = 0
  let isResettingSwiper = false
  let resetTimer = null
  let paneRequestSeq = 0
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

    const query = { year, month: pad2(month0) }
    if (sid) query.suitesId = sid

    const promise = fetchCheckinStatus(query)
      .then((data) => {
        const normalized = normalizeRoomCards(data)
        monthDataCache.set(cacheKey, normalized)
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
   * 同步三屏月份数据：已缓存月份零延迟复用，仅拉取缺失月份并避免快速滑动竞态。
   *
   * @param {boolean} [showLoading=false] 仅在当月未命中缓存时是否显示全局 loading
   * @returns {Promise<void>}
   */
  async function syncThreeMonthPanes(showLoading = false) {
    const seq = ++paneRequestSeq
    const sid = suiteId.value || ''
    const targets = [
      shiftMonth(currentYear.value, currentMonth.value, -1),
      shiftMonth(currentYear.value, currentMonth.value, 0),
      shiftMonth(currentYear.value, currentMonth.value, 1),
    ]
    const keys = targets.map((t) => buildCacheKey(sid, t.year, t.month0))
    selectedYearMonth.value = targets[1].ym

    // 同步复用已缓存数据，避免滑屏切月时整屏闪烁为 loading
    const initialPanes = targets.map((t, idx) => {
      const k = keys[idx]
      if (monthDataCache.has(k)) {
        return { key: k, rooms: monthDataCache.get(k), loading: false }
      }
      return { key: k, rooms: [], loading: true }
    })
    monthPanes.value = initialPanes

    const missingIndices = []
    for (let i = 0; i < initialPanes.length; i += 1) {
      if (initialPanes[i].loading) missingIndices.push(i)
    }
    if (!missingIndices.length) return

    const needGlobalLoading = showLoading && initialPanes[1].loading
    if (needGlobalLoading) {
      uni.showLoading({ title: '加载中' })
    }

    try {
      const results = await Promise.all(
        targets.map((t, idx) =>
          initialPanes[idx].loading
            ? fetchMonthRooms(sid, t.year, t.month0)
            : Promise.resolve(initialPanes[idx].rooms),
        ),
      )
      if (seq !== paneRequestSeq) return

      monthPanes.value = targets.map((t, idx) => ({
        key: keys[idx],
        rooms: results[idx],
        loading: false,
      }))
    } finally {
      if (needGlobalLoading) {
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
    monthDataCache.clear()
    monthPromiseCache.clear()
    suiteStatusCache.clear()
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
   * 记录 swiper 滑动方向。
   *
   * @param {number} target 目标索引
   * @returns {void}
   */
  function onSwiperChange(target) {
    if (isResettingSwiper) return
    pendingSwipeDelta = target === 0 ? -1 : target === 2 ? 1 : 0
    swiperCurrent.value = target
  }

  /**
   * 滑屏动画结束后更新当前月份并无动画归位至中间屏。
   *
   * @returns {void}
   */
  function onSwiperFinish() {
    if (isResettingSwiper || pendingSwipeDelta === 0) return
    const delta = pendingSwipeDelta
    pendingSwipeDelta = 0
    isResettingSwiper = true
    swiperDuration.value = 0

    const target = shiftMonth(currentYear.value, currentMonth.value, delta)
    currentYear.value = target.year
    currentMonth.value = target.month0
    selectedYearMonth.value = target.ym

    nextTick(() => {
      swiperCurrent.value = 1
      clearTimeout(resetTimer)
      resetTimer = setTimeout(() => {
        swiperDuration.value = 250
        isResettingSwiper = false
      }, 30)
    })

    loadSuiteStatus()
    syncThreeMonthPanes(false)
  }

  /**
   * 清理内部定时器。
   *
   * @returns {void}
   */
  function cleanup() {
    clearTimeout(resetTimer)
    resetTimer = null
  }

  return {
    selectedYearMonth,
    suiteStatusList,
    monthPanes,
    swiperCurrent,
    swiperDuration,
    syncThreeMonthPanes,
    loadSuiteStatus,
    invalidateCache,
    stepMonth,
    selectYearMonth,
    onSwiperChange,
    onSwiperFinish,
    cleanup,
  }
}
