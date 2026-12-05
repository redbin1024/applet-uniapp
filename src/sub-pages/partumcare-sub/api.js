import { apiRequest, endpoints } from '../../api/client.js'

/**
 * 分页查询产康服务记录（管理员视图）。
 *
 * @param {Record<string, any>} params 查询与分页参数
 * @returns {Promise<{ rows: Array<Record<string, any>>, total: number }>} 分页结果
 */
export async function fetchCkServicePage(params) {
  const res = await apiRequest(endpoints.CKservicePage, { data: params })
  return { rows: res.rows || [], total: Number(res.total) || 0 }
}

/**
 * 分页查询产康项目列表。
 *
 * @param {Record<string, any>} params 查询与分页参数
 * @returns {Promise<{ rows: Array<Record<string, any>>, total: number }>} 分页结果
 */
export async function fetchNursingPage(params) {
  const res = await apiRequest(endpoints.getNursingPage, { data: params })
  return { rows: res.rows || [], total: Number(res.total) || 0 }
}

/**
 * 查询全部产康项目列表（用于套餐/赠送选择）。
 *
 * @param {Record<string, any>} [params={}] 查询参数
 * @returns {Promise<Array<Record<string, any>>>} 项目列表
 */
export async function fetchNursingList(params = {}) {
  const res = await apiRequest(endpoints.getNursingList, { data: params })
  return res.data || res.rows || []
}

/**
 * 查询单个产康项目详情。
 *
 * @param {string | number} projectId 项目 ID
 * @returns {Promise<Record<string, any>>} 项目详情
 */
export async function fetchNursingInfo(projectId) {
  const res = await apiRequest(endpoints.getNursingInfo, { data: { projectId } })
  return res.data || {}
}

/**
 * 新增或更新产康项目。
 *
 * @param {Record<string, any>} payload 项目表单数据
 * @returns {Promise<Record<string, any>>} 接口响应
 */
export function saveNursingProject(payload) {
  return apiRequest(endpoints.getNursingSave, {
    method: 'POST',
    data: payload,
  })
}

/**
 * 删除指定产康项目。
 *
 * @param {string | number} projectId 项目 ID
 * @returns {Promise<Record<string, any>>} 接口响应
 */
export function removeNursingProject(projectId) {
  return apiRequest(endpoints.getNursingRemove, {
    data: { projectId },
  })
}

/**
 * 分页查询产康套餐卡列表。
 *
 * @param {Record<string, any>} params 查询与分页参数
 * @returns {Promise<{ rows: Array<Record<string, any>>, total: number }>} 分页结果
 */
export async function fetchCardPage(params) {
  const res = await apiRequest(endpoints.getCardPage, { data: params })
  return { rows: res.rows || [], total: Number(res.total) || 0 }
}

/**
 * 查询全部产康套餐卡列表。
 *
 * @returns {Promise<Array<Record<string, any>>>} 套餐卡列表
 */
export async function fetchCardList() {
  const res = await apiRequest(endpoints.getCardList)
  return res.data || res.rows || []
}

/**
 * 查询单个产康套餐卡详情。
 *
 * @param {string | number} packageId 套餐 ID
 * @returns {Promise<Record<string, any>>} 套餐详情
 */
export async function fetchCardInfo(packageId) {
  const res = await apiRequest(endpoints.getCardInfo, { data: { packageId } })
  return res.data || {}
}

/**
 * 新增或保存产康套餐卡配置。
 *
 * @param {Record<string, any>} payload 套餐配置数据
 * @returns {Promise<Record<string, any>>} 接口响应
 */
export function saveCardCombo(payload) {
  return apiRequest(endpoints.getCardSave, {
    method: 'POST',
    data: payload,
  })
}

/**
 * 删除指定产康套餐卡。
 *
 * @param {string | number} packageId 套餐 ID
 * @returns {Promise<Record<string, any>>} 接口响应
 */
export function removeCardCombo(packageId) {
  return apiRequest(endpoints.getCardRemove, {
    data: { packageId },
  })
}

/**
 * 分页查询客户档案列表。
 *
 * @param {Record<string, any>} params 查询参数
 * @returns {Promise<{ rows: Array<Record<string, any>>, total: number }>} 客户档案分页结果
 */
export async function fetchArchivePage(params) {
  const res = await apiRequest(endpoints.archivePage, { data: params })
  return { rows: res.rows || [], total: Number(res.total) || 0 }
}

/**
 * 查询销售员工下拉列表。
 *
 * @returns {Promise<Array<Record<string, any>>>} 销售列表
 */
export async function fetchSalesOptions() {
  const res = await apiRequest(endpoints.salesOptions)
  return res.data || []
}

/**
 * 查询公海总数统计。
 *
 * @returns {Promise<Record<string, any> | number>} 公海统计
 */
export async function fetchSeasTotal() {
  const res = await apiRequest(endpoints.seasTotal)
  return res.data ?? 0
}

/**
 * 分配客户给指定销售人员。
 *
 * @param {Record<string, any>} payload 分配参数
 * @returns {Promise<Record<string, any>>} 接口响应
 */
export function allocateCustomer(payload) {
  return apiRequest(endpoints.allocationCustomer, {
    method: 'POST',
    data: payload,
  })
}

/**
 * 提交产康师请假申请。
 *
 * @param {Record<string, any>} payload 请假参数
 * @returns {Promise<Record<string, any>>} 接口响应
 */
export function createCkLeave(payload) {
  return apiRequest(endpoints.CKleaveCreate, {
    method: 'POST',
    data: payload,
  })
}

/**
 * 查询当前产康师的请假记录列表。
 *
 * @param {Record<string, any>} params 查询参数
 * @returns {Promise<{ rows: Array<Record<string, any>>, total: number, data: any }>} 请假记录结果
 */
export async function fetchCkLeaveMyList(params) {
  const res = await apiRequest(endpoints.CKleaveMyList, { data: params })
  return {
    rows: res.rows || (Array.isArray(res.data) ? res.data : []),
    total: Number(res.total) || 0,
    data: res.data,
  }
}

/**
 * 分页查询所有产康师请假记录（管理端）。
 *
 * @param {Record<string, any>} params 查询与分页参数
 * @returns {Promise<{ rows: Array<Record<string, any>>, total: number }>} 分页结果
 */
export async function fetchCkLeavePage(params) {
  const res = await apiRequest(endpoints.CKleavePage, { data: params })
  const rows = res.rows?.records || (Array.isArray(res.rows) ? res.rows : []) || []
  return { rows, total: Number(res.total) || 0 }
}

/**
 * 查询指定日期的产康待服务列表。
 *
 * @param {string} appointmentDate 预约日期（YYYY-MM-DD）
 * @returns {Promise<Array<Record<string, any>>>} 今日服务列表
 */
export async function fetchCkTodayList(appointmentDate) {
  const res = await apiRequest(endpoints.CKtodaylist, { data: { appointmentDate } })
  return res.data || res.rows || []
}

/**
 * 标记某项产康预约服务为已完成。
 *
 * @param {string | number} id 预约记录 ID
 * @returns {Promise<Record<string, any>>} 接口响应
 */
export function completeCkService(id) {
  return apiRequest(endpoints.completeService, { data: { id } })
}

/**
 * 查询产康师个人服务记录列表。
 *
 * @param {Record<string, any>} params 查询与分页参数
 * @returns {Promise<{ list: Array<Record<string, any>>, totalLaborCost: string }>} 服务记录及合计手工费
 */
export async function fetchCkMyServiceList(params) {
  const res = await apiRequest(endpoints.CKmyservicelist, { data: params })
  const list = res.data?.list || res.rows || (Array.isArray(res.data) ? res.data : [])
  const totalLaborCost = res.totalLaborCost ?? res.data?.totalLaborCost ?? '0.00'
  return { list, totalLaborCost: String(totalLaborCost) }
}

/**
 * 保存产康服务客户电子签名。
 *
 * @param {Record<string, any>} payload 签名提交载荷
 * @returns {Promise<Record<string, any>>} 接口响应
 */
export function saveCkSignature(payload) {
  return apiRequest(endpoints.CKsaveSignature, {
    method: 'POST',
    data: payload,
  })
}

/**
 * 查询指定日期的可用产康师排班列表。
 *
 * @param {string} appointmentDate 预约日期
 * @returns {Promise<Array<Record<string, any>>>} 可用产康师列表
 */
export async function fetchAvailableTherapists(appointmentDate) {
  const res = await apiRequest(endpoints.availableTherapists, { data: { appointmentDate } })
  return res.data || []
}

/**
 * 创建产康服务预约。
 *
 * @param {Record<string, any>} payload 预约参数
 * @returns {Promise<Record<string, any>>} 接口响应
 */
export function createCkReservation(payload) {
  return apiRequest(endpoints.CKcreate, {
    method: 'POST',
    data: payload,
  })
}

/**
 * 查询产康销售统计数据。
 *
 * @param {Record<string, any>} params 统计时间参数
 * @returns {Promise<Record<string, any>>} 统计对象
 */
export async function fetchCkStatistics(params) {
  const res = await apiRequest(endpoints.CKstatistics, { data: params })
  return res.data || {}
}

/**
 * 分页查询产康客资列表。
 *
 * @param {Record<string, any>} params 查询与分页参数
 * @returns {Promise<{ rows: Array<Record<string, any>>, total: number }>} 客资分页结果
 */
export async function fetchCkCustomerPage(params) {
  const res = await apiRequest(endpoints.getCustomerPage, { data: params })
  return { rows: res.rows || [], total: Number(res.total) || 0 }
}

/**
 * 查询单个产康客户详情。
 *
 * @param {Record<string, any>} params 查询参数（id）
 * @returns {Promise<Record<string, any>>} 客户详情
 */
export async function fetchCkCustomerDetail(params) {
  const res = await apiRequest(endpoints.getCustomerDetail, { data: params })
  return res.data || {}
}

/**
 * 新增产康客户。
 *
 * @param {Record<string, any>} payload 客户数据
 * @returns {Promise<Record<string, any>>} 接口响应
 */
export function addCkCustomer(payload) {
  return apiRequest(endpoints.getCustomerAdd, {
    method: 'POST',
    data: payload,
  })
}

/**
 * 修改产康客户信息。
 *
 * @param {Record<string, any>} payload 客户数据
 * @returns {Promise<Record<string, any>>} 接口响应
 */
export function updateCkCustomer(payload) {
  return apiRequest(endpoints.getCustomerUpdate, {
    method: 'POST',
    data: payload,
  })
}

/**
 * 查询客户来源渠道列表。
 *
 * @param {Record<string, any>} [params={ pageNum: 1, pageSize: 100 }] 分页参数
 * @returns {Promise<Array<Record<string, any>>>} 渠道列表
 */
export async function fetchChannelPage(params = { pageNum: 1, pageSize: 100 }) {
  const res = await apiRequest(endpoints.channelPage, { data: params })
  return res.rows || res.data || []
}

/**
 * 查询产康客户跟进记录列表。
 *
 * @param {Record<string, any>} params 查询参数
 * @returns {Promise<Array<Record<string, any>>>} 跟进记录列表
 */
export async function fetchCkFollowLogs(params) {
  const res = await apiRequest(endpoints.getFollowLogs, { data: params })
  return res.rows || res.data || []
}

/**
 * 新增产康客户跟进记录。
 *
 * @param {Record<string, any>} payload 跟进记录数据
 * @returns {Promise<Record<string, any>>} 接口响应
 */
export function addCkFollowLog(payload) {
  return apiRequest(endpoints.getAddFollowLogs, {
    method: 'POST',
    data: payload,
  })
}

/**
 * 从产康客户直接创建签约订单。
 *
 * @param {Record<string, any>} payload 签约参数
 * @returns {Promise<Record<string, any>>} 接口响应
 */
export function createCkOrderFromCustomer(payload) {
  return apiRequest(endpoints.getCreateFromCustomer, {
    method: 'POST',
    data: payload,
  })
}

/**
 * 分页查询产康订单列表。
 *
 * @param {Record<string, any>} params 查询与分页参数
 * @returns {Promise<{ rows: Array<Record<string, any>>, total: number }>} 订单分页结果
 */
export async function fetchCkOrderPage(params) {
  const res = await apiRequest(endpoints.getOrderPage, { data: params })
  return { rows: res.rows || [], total: Number(res.total) || 0 }
}

/**
 * 查询单个产康订单详情。
 *
 * @param {string | number} id 订单 ID
 * @returns {Promise<Record<string, any>>} 订单详情
 */
export async function fetchCkOrderDetail(id) {
  const res = await apiRequest(endpoints.getOrderDetailck, { data: { id } })
  return res.data || {}
}

/**
 * 新增产康订单。
 *
 * @param {Record<string, any>} payload 订单表单数据
 * @returns {Promise<Record<string, any>>} 接口响应
 */
export function addCkOrder(payload) {
  return apiRequest(endpoints.getOrderAdd, {
    method: 'POST',
    data: payload,
  })
}

/**
 * 更新产康订单。
 *
 * @param {Record<string, any>} payload 订单表单数据
 * @returns {Promise<Record<string, any>>} 接口响应
 */
export function updateCkOrder(payload) {
  return apiRequest(endpoints.getOrderUpdateCK, {
    method: 'POST',
    data: payload,
  })
}

/**
 * 查询产康事项提醒详情。
 *
 * @param {Record<string, any>} params 查询参数
 * @returns {Promise<Record<string, any>>} 提醒详情
 */
export async function fetchCkReminder(params) {
  const res = await apiRequest(endpoints.getReminder, { data: params })
  return res.data || {}
}

/**
 * 创建或更新产康事项提醒。
 *
 * @param {Record<string, any>} payload 提醒表单数据
 * @returns {Promise<Record<string, any>>} 接口响应
 */
export function saveCkReminder(payload) {
  return apiRequest(endpoints.getCreateReminder, {
    method: 'POST',
    data: payload,
  })
}

/**
 * 按类型动态提交护理完成记录。
 *
 * @param {string} endpointKey endpoints 键名
 * @param {Record<string, any>} payload 提交参数
 * @returns {Promise<Record<string, any>>} 接口响应
 */
export function postCkCareRecord(endpointKey, payload) {
  return apiRequest(endpoints[endpointKey], {
    method: 'POST',
    data: payload,
  })
}

/**
 * 获取 OSS 图片上传地址。
 *
 * @returns {string} OSS 上传 URL
 */
export function getUploadOssUrl() {
  return endpoints.uploadOSS
}
