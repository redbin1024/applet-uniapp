import { apiRequest, endpoints } from '../../api/client.js'

/**
 * 查询系统通知提醒列表。
 *
 * @returns {Promise<Array<Record<string, any>>>} 通知提醒列表
 */
export async function fetchNotificationList() {
  const res = await apiRequest(endpoints.notification)
  return res.data || []
}

/**
 * 分页查询客户存档生日/推送提醒记录。
 *
 * @param {{ pageNum: number, pageSize: number }} params 分页参数
 * @returns {Promise<Array<Record<string, any>>>} 提醒记录行列表
 */
export async function fetchReminderPage(params) {
  const res = await apiRequest(endpoints.reminderPage, { data: params })
  return res.rows || []
}

/**
 * 查询当前登录用户信息（含角色权限）。
 *
 * @returns {Promise<Record<string, any>>} 用户信息对象
 */
export async function fetchCurrentUserInfo() {
  const res = await apiRequest(endpoints.userInfo)
  return res.data || {}
}

/**
 * 查询我的客户各意向度汇总统计。
 *
 * @returns {Promise<Record<string, any>>} 意向统计对象
 */
export async function fetchMyCustomerStats() {
  const res = await apiRequest(endpoints.myStats)
  return res.data || {}
}

/**
 * 查询当前用户的待办提醒事项列表。
 *
 * @returns {Promise<Array<Record<string, any>>>} 提醒事项列表
 */
export async function fetchMyReminders() {
  const res = await apiRequest(endpoints.getMyReminders)
  return res.data || []
}

/**
 * 查询单个客户的详细档案与跟进记录。
 *
 * @param {string} customerId 客户 ID（字符串透传，禁止转数值）
 * @returns {Promise<Record<string, any>>} 客户详情对象
 */
export async function fetchCustomerDetail(customerId) {
  const res = await apiRequest(endpoints.customerDetail, { data: { customerId: String(customerId) } })
  return res.data || {}
}

/**
 * 删除指定客资记录。
 *
 * @param {string} customerId 客户 ID
 * @returns {Promise<Record<string, any>>} 删除接口响应
 */
export function deleteCustomerTrack(customerId) {
  return apiRequest(endpoints.customerTrackDelete, {
    data: { customerId: String(customerId) },
  })
}

/**
 * 分页查询全部客资列表（支持筛选条件）。
 *
 * @param {Record<string, any>} params 查询与分页参数
 * @returns {Promise<{ rows: Array<Record<string, any>>, total: number }>} 客资分页结果
 */
export async function fetchAllCustomerPage(params) {
  const res = await apiRequest(endpoints.allPage, { data: params })
  return { rows: res.rows || [], total: Number(res.total) || 0 }
}

/**
 * 查询客户线索汇总统计。
 *
 * @param {Record<string, any>} [params={}] 筛选参数
 * @returns {Promise<Record<string, any>>} 线索汇总对象
 */
export async function fetchLeadStats(params = {}) {
  const res = await apiRequest(endpoints.leadStats, { data: params })
  return res.data || {}
}

/**
 * 查询普通销售人员下拉选项列表。
 *
 * @returns {Promise<Array<Record<string, any>>>} 销售员列表
 */
export async function fetchSalesOptions() {
  const res = await apiRequest(endpoints.salesOptions)
  return res.data || []
}

/**
 * 按条件分页查询毛客/有效/到店等客资跟踪列表。
 *
 * @param {Record<string, any>} params 查询参数
 * @returns {Promise<{ rows: Array<Record<string, any>>, total: number }>} 客资分页结果
 */
export async function fetchCustomerTrackPage(params) {
  const res = await apiRequest(endpoints.customerTrackPage, { data: params })
  return { rows: res.rows || [], total: Number(res.total) || 0 }
}

/**
 * 分页查询客户存档列表。
 *
 * @param {Record<string, any>} params 查询参数
 * @returns {Promise<{ rows: Array<Record<string, any>>, total: number }>} 存档分页结果
 */
export async function fetchCustomerArchivePage(params) {
  const res = await apiRequest(endpoints.archivePage, { data: params })
  return { rows: res.rows || [], total: Number(res.total) || 0 }
}

/**
 * 查询单个客户存档详情。
 *
 * @param {string} archiveId 存档记录 ID
 * @returns {Promise<Record<string, any>>} 存档详情对象
 */
export async function fetchCustomerArchiveDetail(archiveId) {
  const res = await apiRequest(endpoints.archiveGetDetail, { data: { archiveId: String(archiveId) } })
  return res.data || {}
}

/**
 * 查询公海客资统计总数。
 *
 * @returns {Promise<Record<string, any>>} 公海统计对象
 */
export async function fetchSeasTotal() {
  const res = await apiRequest(endpoints.seasTotal)
  return res.data || {}
}

/**
 * 分配客户给指定销售员。
 *
 * @param {Record<string, any>} payload 分配参数
 * @returns {Promise<Record<string, any>>} 分配结果
 */
export function allocateCustomer(payload) {
  return apiRequest(endpoints.allocationCustomer, {
    method: 'POST',
    data: payload,
  })
}

/**
 * 分页查询签约/成交订单列表。
 *
 * @param {Record<string, any>} params 查询与分页参数
 * @returns {Promise<{ rows: Array<Record<string, any>>, total: number }>} 订单分页结果
 */
export async function fetchContractPage(params) {
  const res = await apiRequest(endpoints.contractPage, { data: params })
  return { rows: res.rows || [], total: Number(res.total) || 0 }
}

/**
 * 查询单笔签约合同详情。
 *
 * @param {string} customerContractId 合同 ID
 * @returns {Promise<Record<string, any>>} 合同详情对象
 */
export async function fetchContractDetail(customerContractId) {
  const res = await apiRequest(endpoints.contractDetail, {
    data: { customerContractId: String(customerContractId) },
  })
  return res.data || {}
}

/**
 * 取消指定签约订单。
 *
 * @param {string} id 订单 ID
 * @returns {Promise<Record<string, any>>} 取消接口响应
 */
export function cancelContractOrder(id) {
  return apiRequest(endpoints.cancelOrder, {
    data: { id: String(id) },
  })
}

/**
 * 查询销售端订单详情。
 *
 * @param {string} customerId 客户 ID
 * @returns {Promise<Record<string, any>>} 订单详情对象
 */
export async function fetchOrderDetail(customerId) {
  const res = await apiRequest(endpoints.getOrderDetail, { data: { customerId: String(customerId) } })
  return res.data || {}
}

/**
 * 查询指定房间的物料消耗统计。
 *
 * @param {string | number} roomId 房间 ID
 * @returns {Promise<Record<string, any>>} 房间消耗统计对象
 */
export async function fetchMaterialStatsRoom(roomId) {
  const res = await apiRequest(`${endpoints.materialStatsRoom}/${roomId}`)
  return res.data || {}
}

/**
 * 修改销售端订单信息。
 *
 * @param {Record<string, any>} payload 订单表单数据
 * @returns {Promise<Record<string, any>>} 更新响应
 */
export function updateOrder(payload) {
  return apiRequest(endpoints.updateOrder, {
    method: 'POST',
    data: payload,
  })
}

/**
 * 查询可选套餐列表。
 *
 * @param {Record<string, any>} [params={}] 筛选参数
 * @returns {Promise<Array<Record<string, any>>>} 套餐列表
 */
export async function fetchPackageList(params = {}) {
  const res = await apiRequest(endpoints.packageList, { data: params })
  return res.data || []
}

/**
 * 按套房房型 ID 查询可选套餐列表。
 *
 * @param {Record<string, any>} params 查询参数
 * @returns {Promise<Array<Record<string, any>>>} 套餐列表
 */
export async function fetchSuitesList(params) {
  const res = await apiRequest(endpoints.suitesList, { data: params })
  return res.data || []
}

/**
 * 分页查询客户渠道列表。
 *
 * @param {Record<string, any>} [params={ pageNum: 1, pageSize: 100 }] 分页参数
 * @returns {Promise<Array<Record<string, any>>>} 渠道列表
 */
export async function fetchChannelPage(params = { pageNum: 1, pageSize: 100 }) {
  const res = await apiRequest(endpoints.channelPage, { data: params })
  return res.rows || res.data || []
}

/**
 * 查询月子套房房型列表。
 *
 * @param {Record<string, any>} [params={ pageNum: 1, pageSize: 100 }] 分页查询参数
 * @returns {Promise<Array<Record<string, any>>>} 房型列表
 */
export async function fetchHouseTypeList(params = { pageNum: 1, pageSize: 100 }) {
  const res = await apiRequest(endpoints.houseTypeList, { data: params })
  return res.data || []
}

/**
 * 查询房间排房占用区间数据。
 *
 * @param {Record<string, any>} params 房型与起止日期参数
 * @returns {Promise<any>} 排房占用数据
 */
export async function fetchOccupationRange(params) {
  const res = await apiRequest(endpoints.occupationRange, { data: params })
  return res.data || []
}

/**
 * 查询房间当前入住状态列表。
 *
 * @param {Record<string, any>} params 筛选参数
 * @returns {Promise<any>} 入住状态列表
 */
export async function fetchCheckinStatus(params) {
  const res = await apiRequest(endpoints.checkinStatus, { data: params })
  return res.data || []
}

/**
 * 查询各套房套餐排期占用统计状态。
 *
 * @param {Record<string, any>} params 查询参数
 * @returns {Promise<any>} 套餐占用状态数据
 */
export async function fetchSuiteStatus(params) {
  const res = await apiRequest(endpoints.suiteStatus, { data: params })
  return res.data || []
}
