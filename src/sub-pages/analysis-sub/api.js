import { apiRequest, endpoints } from '../../api/client.js'
import { getSessionStore } from '../../stores/session.js'

const REPORT_ROLES = ['BOSS', 'ADMIN', 'SALES_MANAGER', 'APP_SUPER_ADMIN', 'SUPERADMIN']

/**
 * 读取当前登录账号的经营报表会话信息，校验是否具备查看报表权限。
 *
 * @returns {{ token: string, tenantId: string, role: string } | null} 具备权限时返回会话对象，否则返回 null
 */
export function getOrderReportSession() {
  const session = getSessionStore()
  const role = session.role
  const token = session.token
  const tenantId = session.tenantId
  if (!token || !tenantId || !REPORT_ROLES.includes(role)) return null
  return { token, tenantId: String(tenantId), role }
}

/**
 * 发起经营看板报表请求，透传租户标识并返回业务数据。
 *
 * @param {string} path 相对 `orderReport` 的子路径
 * @param {Record<string, any>} data 请求参数
 * @param {string} tenantId 当前租户 ID
 * @param {'GET' | 'POST'} [method='GET'] HTTP 方法
 * @returns {Promise<any>} 报表数据载荷
 */
async function requestOrderReport(path, data, tenantId, method = 'GET') {
  const response = await apiRequest(`${endpoints.orderReport}${path}`, {
    method,
    data,
    headers: { 'X-Tenant-ID': tenantId },
  })
  return response.data
}

/**
 * 查询指定月份的经营月报快照。
 *
 * @param {string | undefined} month 目标月份（YYYY-MM），不传默认当月
 * @param {string} tenantId 当前租户 ID
 * @returns {Promise<any>} 月报快照数据
 */
export function fetchOrderReport(month, tenantId) {
  return requestOrderReport('', month ? { month } : {}, tenantId)
}

/**
 * 查询经营看板预设问题配置。
 *
 * @param {string} tenantId 当前租户 ID
 * @returns {Promise<any>} 预设问题配置
 */
export function fetchOrderReportQuestions(tenantId) {
  return requestOrderReport('/questions', {}, tenantId)
}

/**
 * 提交自然语言自由提问并获取 AI 解读结果。
 *
 * @param {string} question 用户输入的问题文本
 * @param {string} month 当前选中月份
 * @param {string} metric 当前激活指标标识
 * @param {string} tenantId 当前租户 ID
 * @returns {Promise<any>} AI 解析后的图表与指标结果
 */
export function interpretOrderReport(question, month, metric, tenantId) {
  const data = { question }
  if (month) data.month = month
  if (metric) data.metric = metric
  return requestOrderReport('/interpret', data, tenantId, 'POST')
}

/**
 * 查询普通销售员工下拉列表。
 *
 * @returns {Promise<Array<Record<string, any>>>} 销售员工列表
 */
export async function fetchSalesOptions() {
  const res = await apiRequest(endpoints.salesOptions)
  return res.data || []
}

/**
 * 查询客户渠道来源列表。
 *
 * @returns {Promise<Array<string>>} 渠道名称列表
 */
export async function fetchCustomerSourceList() {
  const res = await apiRequest(endpoints.customerSourceList)
  return res.data || []
}

/**
 * 查询客户线索漏斗汇总数据。
 *
 * @param {Record<string, any>} params 周期与筛选参数
 * @returns {Promise<Record<string, any>>} 线索统计对象
 */
export async function fetchCustomerStatsLead(params) {
  const res = await apiRequest(endpoints.customerStatsLead, { data: params })
  return res.data || {}
}

/**
 * 查询客户收入构成统计数据。
 *
 * @param {Record<string, any>} params 周期与筛选参数
 * @returns {Promise<Record<string, any>>} 收入统计对象
 */
export async function fetchCustomerStatsIncome(params) {
  const res = await apiRequest(endpoints.customerStatsIncome, { data: params })
  return res.data || {}
}

/**
 * 查询套餐销量统计列表。
 *
 * @param {Record<string, any>} params 筛选参数
 * @returns {Promise<Array<Record<string, any>>>} 套餐统计列表
 */
export async function fetchCustomerStatsPackage(params) {
  const res = await apiRequest(endpoints.customerStatsPackage, { data: params })
  return res.data || []
}

/**
 * 查询标签分类统计列表。
 *
 * @param {Record<string, any>} [params={ queryPeriod: 1 }] 查询参数
 * @returns {Promise<Array<Record<string, any>>>} 标签统计列表
 */
export async function fetchTagGroup(params = { queryPeriod: 1 }) {
  const res = await apiRequest(endpoints.tagGroup, { data: params })
  return res.data || []
}

/**
 * 查询客户意向度分布统计。
 *
 * @param {Record<string, any>} params 周期与筛选参数
 * @returns {Promise<Record<string, any> | null>} 意向度统计对象
 */
export async function fetchCustomerStatsInterest(params) {
  const res = await apiRequest(endpoints.customerStatsInterest, { data: params })
  return res.data || null
}

/**
 * 查询每日门店客户统计趋势。
 *
 * @param {Record<string, any>} params 周期与筛选参数
 * @returns {Promise<Array<Record<string, any>>>} 每日统计列表
 */
export async function fetchStoreDayStats(params) {
  const res = await apiRequest(endpoints.storeDay, { data: params })
  return res.data || []
}

/**
 * 查询按销售员维度的柱状图对比统计。
 *
 * @param {Record<string, any>} params 周期与筛选参数
 * @returns {Promise<Array<Record<string, any>>>} 销售对比列表
 */
export async function fetchSalesBarStats(params) {
  const res = await apiRequest(endpoints.salesBar, { data: params })
  return res.data || []
}

/**
 * 查询按渠道维度的柱状图对比统计。
 *
 * @param {Record<string, any>} params 周期与筛选参数
 * @returns {Promise<Array<Record<string, any>>>} 渠道对比列表
 */
export async function fetchSourceBarStats(params) {
  const res = await apiRequest(endpoints.sourceDar, { data: params })
  return res.data || []
}

/**
 * 查询按销售员维度的客户统计表格数据。
 *
 * @param {Record<string, any>} params 周期与筛选参数
 * @returns {Promise<Array<Record<string, any>>>} 表格行列表
 */
export async function fetchCustomerSalesTable(params) {
  const res = await apiRequest(endpoints.getCustomerSalesTable, { data: params })
  return res.data || []
}

/**
 * 查询按渠道维度的客户统计表格数据。
 *
 * @param {Record<string, any>} params 周期与筛选参数
 * @returns {Promise<Array<Record<string, any>>>} 表格行列表
 */
export async function fetchCustomerSourceTable(params) {
  const res = await apiRequest(endpoints.getCustomerSourceTable, { data: params })
  return res.data || []
}

/**
 * 查询客户轨迹分析头部与各模块访问汇总。
 *
 * @param {string} userId 目标用户 ID
 * @returns {Promise<Record<string, any>>} 客户轨迹汇总对象
 */
export async function fetchTrajectoryTop(userId) {
  const res = await apiRequest(endpoints.trajectoryTop, { data: { userId } })
  return res.data || {}
}

/**
 * 按互动类型查询客户的收藏、点赞或评论记录。
 *
 * @param {'collect' | 'like' | 'comment'} type 互动类型
 * @param {string} userId 目标用户 ID
 * @returns {Promise<Array<Record<string, any>>>} 互动记录列表
 */
export async function fetchCustomerInteractions(type, userId) {
  const endpointMap = {
    collect: endpoints.collect,
    like: endpoints.like,
    comment: endpoints.comment,
  }
  const res = await apiRequest(endpointMap[type], { data: { userId } })
  return res.data || []
}
