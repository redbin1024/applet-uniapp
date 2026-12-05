/**
 * 格式化 ISO 时间字符串为 YYYY-MM-DD HH:mm。
 *
 * @param {string | undefined | null} value 原始时间字符串
 * @returns {string} 格式化结果
 */
export function formatDateTime(value) {
  if (!value || typeof value !== 'string') return ''
  return value.replace('T', ' ').slice(0, 16)
}

/**
 * 按指定主键合并并去重分页列表行数据。
 *
 * @param {Array<Record<string, any>>} existingRows 已有数据行
 * @param {Array<Record<string, any>>} nextRows 新增数据行
 * @param {string} key 去重主键名
 * @returns {Array<Record<string, any>>} 合并后的列表
 */
export function mergePageRows(existingRows, nextRows, key) {
  const rowMap = new Map()
  ;(existingRows || []).forEach((item) => {
    rowMap.set(item[key], item)
  })
  ;(nextRows || []).forEach((item) => {
    rowMap.set(item[key], item)
  })
  return Array.from(rowMap.values())
}

/**
 * 从分页接口响应体中提取 rows、total 与 hasMore 判断方法。
 *
 * @param {Record<string, any>} payload 接口原始响应体
 * @returns {{ rows: any[], total: number, hasMore: (pageSize: number, pageNum: number) => boolean }} 分页元信息
 */
export function getPageMeta(payload) {
  const rows =
    payload && Array.isArray(payload.rows)
      ? payload.rows
      : payload && Array.isArray(payload.data)
        ? payload.data
        : []
  const total = payload && typeof payload.total === 'number' ? payload.total : rows.length
  return {
    rows,
    total,
    hasMore(pageSize, pageNum) {
      return pageNum * pageSize < total
    },
  }
}

/**
 * 规范化月嫂上下线状态为 'online' 或 'offline'。
 *
 * @param {string | number} status 后端状态值
 * @returns {'online' | 'offline'} 标准化状态
 */
export function normalizeNurseStatus(status) {
  if (
    status === 'ONLINE' ||
    status === 'online' ||
    status === 'active' ||
    status === 0 ||
    status === '0'
  ) {
    return 'online'
  }
  return 'offline'
}

/**
 * 规范化套餐启用状态为 'active' 或 'inactive'。
 *
 * @param {string | number} status 后端状态值
 * @returns {'active' | 'inactive'} 标准化状态
 */
export function normalizePackageStatus(status) {
  if (
    status === 'ENABLED' ||
    status === 'enabled' ||
    status === 'active' ||
    status === 0 ||
    status === '0'
  ) {
    return 'active'
  }
  return 'inactive'
}

/**
 * 规范化上门月嫂订单状态值。
 *
 * @param {string} status 后端订单状态
 * @returns {'pending' | 'confirmed' | 'in-service' | 'completed' | 'cancelled'} 标准化状态
 */
export function normalizeOrderStatus(status) {
  const statusMap = {
    PENDING: 'pending',
    CONFIRMED: 'confirmed',
    IN_SERVICE: 'in-service',
    COMPLETED: 'completed',
    CANCELLED: 'cancelled',
    cancelled: 'cancelled',
    completed: 'completed',
    confirmed: 'confirmed',
    pending: 'pending',
    'in-service': 'in-service',
  }
  return statusMap[status] || 'pending'
}

/**
 * 构造月嫂分页查询参数。
 *
 * @param {number} pageNum 页码
 * @param {number} pageSize 每页条数
 * @param {string} statusFilter 状态筛选值
 * @returns {Record<string, any>} 查询参数对象
 */
export function buildNursePageQuery(pageNum, pageSize, statusFilter) {
  const query = { pageNum, pageSize }
  if (statusFilter === 'online') query.status = 'ONLINE'
  if (statusFilter === 'offline') query.status = 'OFFLINE'
  return query
}

/**
 * 构造订单分页查询参数。
 *
 * @param {number} pageNum 页码
 * @param {number} pageSize 每页条数
 * @param {string} statusFilter 订单状态筛选值
 * @returns {Record<string, any>} 查询参数对象
 */
export function buildOrderPageQuery(pageNum, pageSize, statusFilter) {
  const query = { pageNum, pageSize }
  if (statusFilter === 'pending') query.orderStatus = 'PENDING'
  if (statusFilter === 'confirmed') query.orderStatus = 'CONFIRMED'
  if (statusFilter === 'in-service') query.orderStatus = 'IN_SERVICE'
  if (statusFilter === 'completed') query.orderStatus = 'COMPLETED'
  if (statusFilter === 'cancelled') query.orderStatus = 'CANCELLED'
  return query
}

/**
 * 按 ID 字符串查找月嫂项。
 *
 * @param {Array<Record<string, any>>} nurses 月嫂列表
 * @param {string | number} rawId 目标 ID
 * @returns {Record<string, any> | undefined} 命中的月嫂项
 */
export function findNurseById(nurses, rawId) {
  return (nurses || []).find((item) => String(item.id) === String(rawId))
}

/**
 * 映射后端月嫂记录为前端展示结构。
 *
 * @param {Record<string, any>} item 后端原始记录
 * @returns {Record<string, any>} 前端月嫂对象
 */
export function mapMobileNannyItem(item) {
  const photos = Array.isArray(item.nursePhotoUrl) ? item.nursePhotoUrl : []
  return {
    id: String(item.nurseId || item.id || ''),
    name: item.nurseName || item.name || item.realName || '',
    avatar: photos[0] || item.avatar || '',
    photos,
    phone: item.nurseTel || item.phone || item.mobile || item.contactPhone || '',
    rating:
      Number(item.level) ||
      Number(item.rating) ||
      Number(item.avgRating) ||
      Number(item.starLevel) ||
      5,
    status: normalizeNurseStatus(item.status),
    area: item.serviceArea || item.area || '全市',
    price: Number(item.price) || Number(item.servicePrice) || 0,
    category: item.category || 'gold',
    serviceMode: item.serviceMode || '',
    profile: item.nurseProfile || item.profile || '',
    useCount: Number(item.useCount) || 0,
  }
}

/**
 * 映射后端套餐记录为前端展示结构。
 *
 * @param {Record<string, any>} item 后端原始记录
 * @returns {Record<string, any>} 前端套餐对象
 */
export function mapNannyPackageItem(item) {
  return {
    id: String(item.packageId || item.id || ''),
    name: item.packageName || item.name || '',
    price: Number(item.price) || Number(item.packagePrice) || 0,
    days: Number(item.serviceDays) || Number(item.days) || 0,
    description: item.serviceContent || item.description || '',
    status: normalizePackageStatus(item.status),
    sort: Number(item.sortOrder) || Number(item.sort) || 99,
  }
}

/**
 * 映射后端评价记录为前端展示结构。
 *
 * @param {Record<string, any>} item 后端原始评价记录
 * @returns {Record<string, any>} 前端评价对象
 */
export function mapNannyReviewItem(item) {
  return {
    id: String(item.reviewId || item.id || ''),
    nickname: item.nickname || '匿名用户',
    avatar: item.avatar || '',
    rating: Number(item.rating) || 5,
    content: item.content || '',
    photos: Array.isArray(item.photos) ? item.photos : [],
    reply: item.reply || '',
    replyTime: formatDateTime(item.replyTime),
    createdAt: formatDateTime(item.createTime),
  }
}

/**
 * 映射后端月嫂订单记录为前端展示结构。
 *
 * @param {Record<string, any>} o 后端原始订单记录
 * @returns {Record<string, any>} 前端订单对象
 */
export function mapOrderFromBackend(o) {
  return {
    id: String(o.orderId || ''),
    orderNo: o.orderNo || '',
    source: o.source || 'miniapp',
    status: normalizeOrderStatus(o.orderStatus),
    customerName: o.customerName || '',
    customerPhone: o.customerTel || '',
    address: o.serviceAddress || '',
    nurseId: o.nurseId ? String(o.nurseId) : '',
    nurseName: o.nurseName || '',
    packageId: o.packageId ? String(o.packageId) : '',
    packageName: o.packageName || '',
    startDate: o.serviceStartDate ? String(o.serviceStartDate).slice(0, 10) : '',
    endDate: o.serviceEndDate ? String(o.serviceEndDate).slice(0, 10) : '',
    amount: o.totalAmount || 0,
    giftId: o.contractGiftId ? String(o.contractGiftId) : '',
    giftName: o.contractGiftId ? '签约礼品' : '无',
    remark: o.notes || '',
    createdAt: formatDateTime(o.createTime),
  }
}

/**
 * 订单状态文案映射表。
 */
export const ORDER_STATUS_TEXT = {
  pending: '待确认',
  confirmed: '待服务',
  'in-service': '服务中',
  completed: '已完成',
  cancelled: '已取消',
}
