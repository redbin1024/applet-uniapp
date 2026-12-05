import { apiRequest, endpoints } from './client.js'

/** 分页查询公海客户列表 */
export function getSeasCustomerPage(params) {
  return apiRequest(endpoints.seasPage, { data: params })
}

/** 查询公海客户未分配、已分配及总数统计 */
export async function getSeasTotal() {
  return (await apiRequest(endpoints.seasTotal)).data || {}
}

/** 查询可分配的普通销售员工选项列表 */
export async function getSalesOptions() {
  return (await apiRequest(endpoints.salesOptions)).data || []
}

/** 批量或单个分配公海客户给指定销售人员 */
export function allocateCustomers(data) {
  return apiRequest(endpoints.allocationCustomer, { method: 'POST', data })
}

/** 删除指定客资线索记录 */
export function deleteCustomerTrack(customerId) {
  return apiRequest(endpoints.customerTrackDelete, { data: { customerId } })
}

/** 根据客户 ID 查询客资详情 */
export async function getCustomerDetail(customerId) {
  return (await apiRequest(endpoints.customerDetail, { data: { customerId } })).data || {}
}

/** 分页查询指定客户的跟进记录列表 */
export function getCustomerFollowedLogs(params) {
  return apiRequest(endpoints.followedLogs, { data: params })
}

/** 查询指定客户关联的销售端订单详情 */
export async function getCustomerOrderDetail(customerId) {
  return (await apiRequest(endpoints.getOrderDetail, { data: { customerId } })).data || null
}

/** 新增或更新客资线索 */
export function createCustomerLead(data) {
  return apiRequest(endpoints.createCustomer, { method: 'POST', data })
}

/** 查询客户标签列表 */
export async function getCustomerTagsList(params = { pageSize: 100, pageNum: 1 }) {
  return (await apiRequest(endpoints.tagsList, { data: params })).data || []
}
