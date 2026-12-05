import { apiRequest, endpoints } from '../../api/client.js'

/**
 * 查询当前登录用户的消息通知列表。
 *
 * @param {Record<string, any>} [params={}] 查询参数（如 { type: 'DELAYED' }）
 * @returns {Promise<Array<Record<string, any>>>} 通知列表
 */
export async function fetchNotifications(params = {}) {
  const res = await apiRequest(endpoints.notification, { data: params })
  return res.data || []
}

/**
 * 查询线索漏斗与金额统计数据。
 *
 * @param {Record<string, any>} [params={}] 时间与周期筛选参数
 * @returns {Promise<Record<string, any>>} 线索统计对象
 */
export async function fetchLeadStats(params = {}) {
  const res = await apiRequest(endpoints.leadStats, { data: params })
  return res.data || {}
}

/**
 * 查询标签分类聚合统计列表。
 *
 * @param {Record<string, any>} [params={ queryPeriod: 1 }] 查询参数
 * @returns {Promise<Array<Record<string, any>>>} 标签统计列表
 */
export async function fetchTagGroup(params = { queryPeriod: 1 }) {
  const res = await apiRequest(endpoints.tagGroup, { data: params })
  return res.data || []
}

/**
 * 查询销售员工下拉选项列表。
 *
 * @returns {Promise<Array<Record<string, any>>>} 销售员列表
 */
export async function fetchSalesOptions() {
  const res = await apiRequest(endpoints.salesOptions)
  return res.data || []
}

/**
 * 分页查询我的客资或全部客资列表。
 *
 * @param {boolean} isSalesRole 是否为普通销售角色
 * @param {Record<string, any>} params 分页与筛选参数
 * @returns {Promise<{ rows: Array<Record<string, any>>, total: number }>} 客资分页结果
 */
export async function fetchCustomerPageByRole(isSalesRole, params) {
  const url = isSalesRole ? endpoints.myPage : endpoints.allPage
  const res = await apiRequest(url, { data: params })
  return { rows: res.rows || [], total: Number(res.total) || 0 }
}

/**
 * 查询我的客户各意向度统计数据。
 *
 * @param {Record<string, any>} [params={}] 时间筛选参数
 * @returns {Promise<Record<string, any>>} 意向统计对象
 */
export async function fetchMyStats(params = {}) {
  const res = await apiRequest(endpoints.myStats, { data: params })
  return res.data || {}
}

/**
 * 查询当前登录用户信息。
 *
 * @returns {Promise<Record<string, any>>} 用户信息
 */
export async function fetchUserInfo() {
  const res = await apiRequest(endpoints.userInfo)
  return res.data || {}
}

/**
 * 将指定客户退回公海（POST）。
 *
 * @param {string} customerId 客户 ID
 * @returns {Promise<Record<string, any>>} 接口响应
 */
export function refundCustomerToSeas(customerId) {
  return apiRequest(endpoints.refundSeas, {
    method: 'POST',
    data: { customerId: String(customerId) },
  })
}

/**
 * 将指定客户退回公海（GET，用于旧版客资跟踪页）。
 *
 * @param {string} customerId 客户 ID
 * @returns {Promise<Record<string, any>>} 接口响应
 */
export function refundCustomerToSeasGet(customerId) {
  return apiRequest(endpoints.refundSeas, {
    data: { customerId: String(customerId) },
  })
}

/**
 * 构建客资导出的完整请求 URL（含 query string）。
 *
 * @param {Record<string, any>} form 导出筛选条件
 * @returns {string} 导出接口完整 URL
 */
export function buildCustomerExportUrl(form) {
  const params = {}
  if (form.followerId) params.followerId = form.followerId
  if (form.intentLeve) params.intentLeve = form.intentLeve
  if (form.createTimeStart) params.createTimeStart = form.createTimeStart
  if (form.createTimeEnd) params.createTimeEnd = form.createTimeEnd
  if (form.isValid !== '') params.isValid = form.isValid
  if (form.isContract !== '') params.isContract = form.isContract
  const queryStr = Object.keys(params)
    .map((k) => `${k}=${encodeURIComponent(params[k])}`)
    .join('&')
  return endpoints.customerTrackExport + (queryStr ? `?${queryStr}` : '')
}

/**
 * 查询单个客户的详细信息。
 *
 * @param {string} customerId 客户 ID
 * @returns {Promise<Record<string, any>>} 客户详情对象
 */
export async function fetchCustomerDetail(customerId) {
  const res = await apiRequest(endpoints.customerDetail, {
    data: { customerId: String(customerId) },
  })
  return res.data || {}
}

/**
 * 销售端创建新客资。
 *
 * @param {Record<string, any>} payload 客户表单参数
 * @returns {Promise<Record<string, any>>} 创建接口响应
 */
export function createCustomerSale(payload) {
  return apiRequest(endpoints.createCustomerSale, {
    method: 'POST',
    data: payload,
  })
}

/**
 * 修改客户详细信息。
 *
 * @param {Record<string, any>} payload 客户修改参数
 * @returns {Promise<Record<string, any>>} 修改接口响应
 */
export function updateCustomerDetail(payload) {
  return apiRequest(endpoints.updateDetail, {
    method: 'POST',
    data: payload,
  })
}

/**
 * 查询所有客户标签列表。
 *
 * @returns {Promise<Array<Record<string, any>>>} 标签列表
 */
export async function fetchTagsList() {
  const res = await apiRequest(endpoints.tagsList)
  return res.data || []
}

/**
 * 保存新增的自定义客户标签。
 *
 * @param {Record<string, any>} payload 标签保存参数
 * @returns {Promise<Record<string, any>>} 保存响应
 */
export function saveCustomerTag(payload) {
  return apiRequest(endpoints.customerTagSave, {
    method: 'PUT',
    data: payload,
  })
}

/**
 * 分页查询客户来源渠道列表。
 *
 * @param {Record<string, any>} [params={ pageNum: 1, pageSize: 100 }] 分页参数
 * @returns {Promise<Array<Record<string, any>>>} 渠道列表
 */
export async function fetchChannelPage(params = { pageNum: 1, pageSize: 100 }) {
  const res = await apiRequest(endpoints.channelPage, { data: params })
  return res.rows || res.data || []
}

/**
 * 分页查询单个客户的跟进记录列表。
 *
 * @param {Record<string, any>} params 查询与分页参数（含 customerId、pageNum、pageSize）
 * @returns {Promise<{ rows: Array<Record<string, any>>, total: number }>} 跟进日志分页结果
 */
export async function fetchFollowedLogs(params) {
  const res = await apiRequest(endpoints.followedLogs, {
    data: { ...params, customerId: String(params.customerId) },
  })
  return {
    rows: Array.isArray(res.rows) ? res.rows : Array.isArray(res.data) ? res.data : [],
    total: Number(res.total) || 0,
  }
}

/**
 * 提交客户跟进操作记录。
 *
 * @param {Record<string, any>} payload 跟进表单参数
 * @returns {Promise<Record<string, any>>} 操作响应
 */
export function submitCustomerOperate(payload) {
  return apiRequest(endpoints.customerOperate, {
    method: 'POST',
    data: payload,
  })
}

/**
 * 查询单条事项提醒详情。
 *
 * @param {string} reminderId 提醒 ID
 * @returns {Promise<Record<string, any>>} 提醒详情对象
 */
export async function fetchReminderDetail(reminderId) {
  const res = await apiRequest(endpoints.getReminder, {
    data: { reminderId: String(reminderId) },
  })
  return res.data || {}
}

/**
 * 创建或修改客户事项提醒。
 *
 * @param {Record<string, any>} payload 提醒表单参数
 * @returns {Promise<Record<string, any>>} 提交响应
 */
export function saveReminder(payload) {
  return apiRequest(endpoints.createReminder, {
    method: 'POST',
    data: payload,
  })
}

/**
 * 分页查询客户轨迹列表。
 *
 * @param {Record<string, any>} params 查询与分页参数
 * @returns {Promise<{ rows: Array<Record<string, any>>, total: number }>} 轨迹分页结果
 */
export async function fetchTrajectoryPage(params) {
  const res = await apiRequest(endpoints.trajectoryPage, { data: params })
  return { rows: res.rows || [], total: Number(res.total) || 0 }
}

/**
 * 查询单个客户的轨迹详情数据。
 *
 * @param {string} customerId 客户 ID
 * @returns {Promise<Record<string, any>>} 轨迹详情对象
 */
export async function fetchTrajectoryDetail(customerId) {
  const res = await apiRequest(endpoints.trajectoryDetail, {
    data: { customerId: String(customerId) },
  })
  return res.data || {}
}

/**
 * 分页查询签约/订单管理列表。
 *
 * @param {Record<string, any>} params 查询参数
 * @returns {Promise<{ rows: Array<Record<string, any>>, total: number }>} 订单分页结果
 */
export async function fetchContractPage(params) {
  const res = await apiRequest(endpoints.contractPage, { data: params })
  return { rows: res.rows || [], total: Number(res.total) || 0 }
}

/**
 * 查询我的签约列表。
 *
 * @param {Record<string, any>} [params={}] 查询参数
 * @returns {Promise<Array<Record<string, any>>>} 签约列表
 */
export async function fetchContractList(params = {}) {
  const res = await apiRequest(endpoints.contractList, { data: params })
  return res.data || res.rows || []
}

/**
 * 查询单笔合同详情。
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
 * 查询合同对应的物料消耗统计。
 *
 * @param {string} contractId 合同 ID
 * @returns {Promise<Record<string, any>>} 消耗统计对象
 */
export async function fetchMaterialStatsContract(contractId) {
  const res = await apiRequest(`${endpoints.materialStatsContract}/${contractId}`)
  return res.data || {}
}

/**
 * 取消指定签约订单。
 *
 * @param {string} id 合同/订单 ID
 * @returns {Promise<Record<string, any>>} 取消响应
 */
export function cancelContractOrder(id) {
  return apiRequest(endpoints.cancelOrder, {
    data: { id: String(id) },
  })
}

/**
 * 确认客户到店入住。
 *
 * @param {Record<string, any>} params 查询参数（含 customerId）
 * @returns {Promise<Record<string, any>>} 接口响应
 */
export function confirmArrivedAtStore(params) {
  return apiRequest(endpoints.confirmArrivedAtStore, {
    data: params,
  })
}

/**
 * 合同尾款收款提交。
 *
 * @param {Record<string, any>} payload 收款参数
 * @returns {Promise<Record<string, any>>} 接口响应
 */
export function collectContractPayment(payload) {
  return apiRequest(endpoints.collectContractPayment, {
    method: 'POST',
    data: payload,
  })
}

/**
 * 录入或更新客户签约信息。
 *
 * @param {Record<string, any>} payload 签约参数
 * @returns {Promise<Record<string, any>>} 接口响应
 */
export function submitContract(payload) {
  return apiRequest(endpoints.contract, {
    method: 'POST',
    data: payload,
  })
}

/**
 * 销售端订单录入提交。
 *
 * @param {Record<string, any>} payload 订单表单数据
 * @returns {Promise<Record<string, any>>} 录入响应
 */
export function submitOrderEntry(payload) {
  return apiRequest(endpoints.orderEntry, {
    method: 'POST',
    data: payload,
  })
}

/**
 * 销售端修改订单信息。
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
 * 查询月子套餐列表。
 *
 * @param {Record<string, any>} [params={}] 查询参数
 * @returns {Promise<Array<Record<string, any>>>} 套餐列表
 */
export async function fetchPackageList(params = {}) {
  const res = await apiRequest(endpoints.packageList, { data: params })
  return res.data || []
}

/**
 * 查询可选月子套房列表。
 *
 * @param {Record<string, any>} [params={}] 查询参数
 * @returns {Promise<Array<Record<string, any>>>} 套房列表
 */
export async function fetchSuitesList(params = {}) {
  const res = await apiRequest(endpoints.suitesList, { data: params })
  return res.data || []
}

/**
 * 查询房间列表。
 *
 * @param {Record<string, any>} [params={}] 查询参数
 * @returns {Promise<Array<Record<string, any>>>} 房间列表
 */
export async function fetchRoomList(params = {}) {
  const res = await apiRequest(endpoints.roomList, { data: params })
  return res.data || []
}

/**
 * 按护理记录类型提交带电子签名的记录（新增或更新）。
 *
 * @param {string} endpointKey endpoints 键名
 * @param {Record<string, any>} payload 表单载荷
 * @returns {Promise<Record<string, any>>} 接口响应
 */
export function postNurseRecordByEndpoint(endpointKey, payload) {
  const url = endpoints[endpointKey]
  return apiRequest(url, {
    method: 'POST',
    data: payload,
  })
}

/**
 * 按护理记录类型查询单条记录详情。
 *
 * @param {string} endpointKey endpoints 键名
 * @param {Record<string, any>} params 查询参数
 * @returns {Promise<Record<string, any>>} 记录详情对象
 */
export async function fetchNurseRecordDetail(endpointKey, params) {
  const url = endpoints[endpointKey]
  const res = await apiRequest(url, { data: params })
  return res.data || {}
}

/**
 * 获取 OSS 文件上传接口地址。
 *
 * @returns {string} 上传地址
 */
export function getUploadOssUrl() {
  return endpoints.uploadOSS
}
