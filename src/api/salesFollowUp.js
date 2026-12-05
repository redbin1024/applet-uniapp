import { apiRequest, endpoints } from './client.js'

/**
 * 分页查询客户跟进记录列表
 * @param {object} params 查询参数（分页、时间范围、跟进人 ID）
 */
export function fetchFollowedLogs(params) {
  return apiRequest(endpoints.followedLogs, { method: 'GET', data: params })
}

/**
 * 获取各销售人员的跟进记录统计数量
 */
export function fetchFollowedLogsNumber() {
  return apiRequest(endpoints.followedLogsNumber, { method: 'GET' })
}

/**
 * 查询销售系统通知提醒列表
 */
export function fetchSalesNotifications() {
  return apiRequest(endpoints.notification, { method: 'GET' })
}

/**
 * 查询客户线索汇总统计数据
 * @param {object} params 查询周期与日期范围参数
 */
export function fetchLeadStats(params) {
  return apiRequest(endpoints.leadStats, { method: 'GET', data: params })
}

/**
 * 查询客户标签分类统计
 * @param {object} params 查询周期参数
 */
export function fetchTagGroupStats(params) {
  return apiRequest(endpoints.tagGroup, { method: 'GET', data: params })
}

/**
 * 查询普通销售员下拉选项列表
 */
export function fetchSalesOptions() {
  return apiRequest(endpoints.salesOptions, { method: 'GET' })
}

/**
 * 分页查询个人客资列表
 * @param {object} params 查询与筛选参数
 */
export function fetchMyCustomerPage(params) {
  return apiRequest(endpoints.myPage, { method: 'GET', data: params })
}

/**
 * 查询个人客户各意向度统计数量
 * @param {object} params 时间周期参数
 */
export function fetchMyCustomerStats(params) {
  return apiRequest(endpoints.myStats, { method: 'GET', data: params })
}

/**
 * 将指定客户退回公海
 * @param {string} customerId 客户 ID（长整型字符串）
 */
export function refundCustomerToSeas(customerId) {
  return apiRequest(endpoints.refundSeas, {
    method: 'POST',
    data: { customerId: String(customerId) },
  })
}
