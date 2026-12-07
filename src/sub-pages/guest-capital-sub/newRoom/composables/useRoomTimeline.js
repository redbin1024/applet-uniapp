import { ref, shallowRef } from 'vue'
import { fetchOccupationRange } from '../../api.js'
import {
  buildTimelineHeaders,
  buildTimelineRows,
  DAY_WIDTH,
  formatYearMonth,
  getMonthsLaterYm,
} from '../room-utils.js'

/**
 * 管理“房态管理”Tab 的时间轴起止日期、表头与房态行数据。
 *
 * @param {import('vue').Ref<string>} suiteId 当前筛选房型 ID
 * @returns {Record<string, any>} 房态时间轴状态与方法
 */
export function useRoomTimeline(suiteId) {
  const now = new Date()
  const startMonth = ref(formatYearMonth(now))
  const endMonth = ref(getMonthsLaterYm(6, now))
  const headerList = shallowRef([])
  const tableData = shallowRef([])
  const totalWidth = ref(0)
  const scrollLeft = ref(230)
  const loading = ref(false)

  let requestSeq = 0

  /**
   * 拉取指定区间和房型的时间轴占用数据并构建视图模型。
   *
   * @returns {Promise<void>}
   */
  async function loadOccupationRange() {
    const seq = ++requestSeq
    const params = {}
    if (startMonth.value) params.start = startMonth.value
    if (endMonth.value) params.end = endMonth.value
    if (suiteId.value) params.suitesId = suiteId.value

    loading.value = true
    try {
      const rawData = await fetchOccupationRange(params)
      if (seq !== requestSeq) return
      const { headers, totalWidth: nextWidth, baseTimestamp } = buildTimelineHeaders(
        startMonth.value,
        endMonth.value,
        DAY_WIDTH,
      )
      headerList.value = headers
      totalWidth.value = nextWidth
      tableData.value = buildTimelineRows(rawData, baseTimestamp, DAY_WIDTH)
    } catch (err) {
      if (seq === requestSeq) {
        uni.showToast({ title: err?.message || '获取房态管理数据失败', icon: 'none', duration: 2000 })
      }
    } finally {
      if (seq === requestSeq) {
        loading.value = false
      }
    }
  }

  /**
   * 更新开始月份并刷新时间轴。
   *
   * @param {string} ym YYYY-MM 字符串
   * @returns {void}
   */
  function updateStartMonth(ym) {
    if (!ym || ym === startMonth.value) return
    startMonth.value = ym
    loadOccupationRange()
  }

  /**
   * 更新结束月份并刷新时间轴。
   *
   * @param {string} ym YYYY-MM 字符串
   * @returns {void}
   */
  function updateEndMonth(ym) {
    if (!ym || ym === endMonth.value) return
    endMonth.value = ym
    loadOccupationRange()
  }

  return {
    startMonth,
    endMonth,
    headerList,
    tableData,
    totalWidth,
    scrollLeft,
    loading,
    loadOccupationRange,
    updateStartMonth,
    updateEndMonth,
  }
}
