export const DAY_WIDTH = 13
export const SWIPER_SLOT_COUNT = 3

const MS_PER_DAY = 1000 * 60 * 60 * 24

const STATUS_CARD_META = {
  0: { theme: 'sky', clickable: false },
  1: { theme: 'rose', clickable: true },
  2: { theme: 'orange', clickable: true },
  3: { theme: 'teal', clickable: true },
  4: { theme: 'rose', clickable: true },
}

/**
 * 两位补零格式化。
 *
 * @param {number} n 数值
 * @returns {string} 补零后的两位字符串
 */
export function pad2(n) {
  return n < 10 ? `0${n}` : String(n)
}

/**
 * 获取日期对应的 YYYY-MM 字符串。
 *
 * @param {Date} [date=new Date()] 日期对象
 * @returns {string} 年月字符串
 */
export function formatYearMonth(date = new Date()) {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}`
}

/**
 * 计算相对于指定年月偏移 delta 个月后的年份和 0-11 月份。
 *
 * @param {number} year 年份
 * @param {number} month0 月份（0-11）
 * @param {number} delta 偏移月数
 * @returns {{ year: number, month0: number, ym: string }} 偏移后的年月对象
 */
export function shiftMonth(year, month0, delta) {
  const d = new Date(year, month0 + delta, 1)
  const ny = d.getFullYear()
  const nm0 = d.getMonth()
  return {
    year: ny,
    month0: nm0,
    ym: `${ny}-${pad2(nm0 + 1)}`,
  }
}

/**
 * 计算循环三屏 swiper 从 prevSlot 切到 nextSlot 对应的月份偏移（+1 下月、-1 上月、0 未变）。
 *
 * @param {number} prevSlot 切换前的槽位索引（0..2）
 * @param {number} nextSlot 切换后的槽位索引（0..2）
 * @returns {-1 | 0 | 1} 月份偏移量
 */
export function getCircularDelta(prevSlot, nextSlot) {
  const diff = (((nextSlot - prevSlot) % SWIPER_SLOT_COUNT) + SWIPER_SLOT_COUNT) % SWIPER_SLOT_COUNT
  if (diff === 1) return 1
  if (diff === 2) return -1
  return 0
}

/**
 * 按当前激活槽位生成循环三屏对应的月份配置：
 * activeSlot 为当月，(activeSlot + 1) % 3 为下月，(activeSlot + 2) % 3 为上月。
 *
 * @param {number} activeSlot 当前激活槽位（0..2）
 * @param {number} year 当前年份
 * @param {number} month0 当前月份（0-11）
 * @returns {Array<{ year: number, month0: number, ym: string }>} 按槽位索引排列的三月信息
 */
export function getCircularMonthSlots(activeSlot, year, month0) {
  const normalizedSlot =
    ((activeSlot % SWIPER_SLOT_COUNT) + SWIPER_SLOT_COUNT) % SWIPER_SLOT_COUNT
  const slots = new Array(SWIPER_SLOT_COUNT)
  slots[normalizedSlot] = shiftMonth(year, month0, 0)
  slots[(normalizedSlot + 1) % SWIPER_SLOT_COUNT] = shiftMonth(year, month0, 1)
  slots[(normalizedSlot + 2) % SWIPER_SLOT_COUNT] = shiftMonth(year, month0, -1)
  return slots
}

/**
 * 获取基准日期往后推指定月数的 YYYY-MM 字符串。
 *
 * @param {number} [months=6] 向后偏移月数
 * @param {Date} [base=new Date()] 基准日期
 * @returns {string} 偏移后的年月字符串
 */
export function getMonthsLaterYm(months = 6, base = new Date()) {
  return shiftMonth(base.getFullYear(), base.getMonth(), months).ym
}

/**
 * 格式化拼房路径字符串。
 *
 * @param {Array<{ roomNumber?: string }>} assignments 拼房分配列表
 * @param {string} sep 分隔符
 * @returns {string} 拼接后的房号路径
 */
export function formatRoomPath(assignments, sep) {
  if (!Array.isArray(assignments) || !assignments.length) return ''
  return assignments.map((a) => a.roomNumber || '?').join(sep)
}

/**
 * 将后端返回的单个房间入住记录预处理为精简展示模型，减少模板分支与视图层传输体积。
 *
 * @param {Record<string, any>} room 原始房间记录
 * @param {number} index 列表索引
 * @returns {Record<string, any> | null} 规范化后的卡片模型（不支持的状态返回 null）
 */
export function normalizeRoomCard(room, index) {
  const status = Number(room?.status)
  const meta = STATUS_CARD_META[status]
  if (!meta) return null

  let guestText = '空房'
  let dateText = ''

  if (status === 1 || status === 4) {
    guestText = status === 1 ? (room.customerName || '') : '已退房'
    dateText = `${room.checkInDate || ''}~${room.checkOutDate || ''}`
  } else if (status === 2) {
    guestText = room.customerName || ''
    dateText = `${room.reservationStart || ''}~${room.reservationEnd || ''}`
  } else if (status === 3) {
    guestText = '保留'
    dateText = `${room.reservationStart || ''}~${room.reservationEnd || ''}`
  }

  return {
    key: `${room.roomId ?? index}-${status}-${room.customerId ?? ''}-${index}`,
    roomId: room.roomId,
    customerId: room.customerId || '',
    status,
    roomNumber: room.roomNumber || '',
    theme: meta.theme,
    clickable: meta.clickable,
    guestText,
    dateText,
  }
}

/**
 * 批量规范化单月房间卡片列表。
 *
 * @param {Array<Record<string, any>>} rawList 接口原始数组
 * @returns {Array<Record<string, any>>} 规范化后的卡片列表
 */
export function normalizeRoomCards(rawList) {
  if (!Array.isArray(rawList) || !rawList.length) return []
  const result = []
  for (let i = 0; i < rawList.length; i += 1) {
    const card = normalizeRoomCard(rawList[i], i)
    if (card) result.push(card)
  }
  return result
}

/**
 * 安全解析 YYYY-MM-DD 为本地零点时间戳（兼容 iOS WebView）。
 *
 * @param {string} dateStr 日期字符串
 * @returns {number} 毫秒时间戳
 */
export function parseDateTimestamp(dateStr) {
  if (!dateStr) return NaN
  return new Date(String(dateStr).replace(/-/g, '/')).getTime()
}

/**
 * 生成房态时间轴的月份表头、总宽度及基准时间戳。
 *
 * @param {string} startYm 开始年月 YYYY-MM
 * @param {string} endYm 结束年月 YYYY-MM
 * @param {number} [dayWidth=DAY_WIDTH] 每日宽度（rpx）
 * @returns {{ headers: Array<Record<string, any>>, totalWidth: number, baseTimestamp: number }} 表头构建结果
 */
export function buildTimelineHeaders(startYm, endYm, dayWidth = DAY_WIDTH) {
  const [sy, sm] = String(startYm || '').split('-').map(Number)
  const [ey, em] = String(endYm || '').split('-').map(Number)
  if (!sy || !sm || !ey || !em) {
    return { headers: [], totalWidth: 0, baseTimestamp: NaN }
  }

  const start = new Date(sy, sm - 1, 1)
  const end = new Date(ey, em - 1, 1)
  const headers = []
  let totalWidth = 0

  for (let d = new Date(start); d <= end; d.setMonth(d.getMonth() + 1)) {
    const y = d.getFullYear()
    const m = d.getMonth() + 1
    const daysInMonth = new Date(y, m, 0).getDate()
    const width = daysInMonth * dayWidth
    headers.push({
      text: `${m}月`,
      width,
      daysInMonth,
      yearMonth: `${y}-${pad2(m)}`,
    })
    totalWidth += width
  }

  return {
    headers,
    totalWidth,
    baseTimestamp: start.getTime(),
  }
}

/**
 * 预处理时间轴房态行与占用块：过滤空房块、一次性计算位置并预格式化拼房路径。
 *
 * @param {Array<Record<string, any>>} rawRows 接口原始房态行数据
 * @param {number} baseTimestamp 时间轴起点时间戳
 * @param {number} [dayWidth=DAY_WIDTH] 每日宽度（rpx）
 * @param {number} [minPathWidth=120] 展示拼房路径的最小色块宽度（rpx）
 * @returns {Array<Record<string, any>>} 可直接渲染的时间轴行数组
 */
export function buildTimelineRows(rawRows, baseTimestamp, dayWidth = DAY_WIDTH, minPathWidth = 120) {
  if (!Array.isArray(rawRows) || !rawRows.length) return []
  return rawRows.map((row, rowIdx) => {
    const occupations = Array.isArray(row.occupations) ? row.occupations : []
    const cells = []
    for (let i = 0; i < occupations.length; i += 1) {
      const cell = occupations[i]
      const status = Number(cell?.status)
      if (!status) continue

      const startTs = parseDateTimestamp(cell.startTime)
      const endTs = parseDateTimestamp(cell.endTime)
      const days = Number.isFinite(startTs) && Number.isFinite(endTs) ? (endTs - startTs) / MS_PER_DAY : 0
      const offsetDays =
        Number.isFinite(startTs) && Number.isFinite(baseTimestamp)
          ? (startTs - baseTimestamp) / MS_PER_DAY
          : 0
      const width = Math.max(days * dayWidth, 0)
      const offset = offsetDays * dayWidth
      const hasMultiRooms = Array.isArray(cell.roomAssignments) && cell.roomAssignments.length > 1

      cells.push({
        key: `${row.roomId ?? rowIdx}-${cell.customerId ?? i}-${cell.startTime ?? ''}-${i}`,
        customerId: cell.customerId || '',
        status,
        customerName: cell.customerName || '',
        width,
        offset,
        startTime: cell.startTime ? String(cell.startTime).substring(5) : '',
        endTime: cell.endTime ? String(cell.endTime).substring(5) : '',
        hasMultiRooms,
        roomPath: hasMultiRooms && width > minPathWidth ? formatRoomPath(cell.roomAssignments, '→') : '',
      })
    }

    return {
      key: row.roomId ?? row.roomNumber ?? rowIdx,
      roomNumber: row.roomNumber || '',
      roomName: row.roomName || '',
      cells,
    }
  })
}
