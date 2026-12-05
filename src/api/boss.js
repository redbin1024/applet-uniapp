import { apiRequest, endpoints } from './client.js'

/** 分页查询老板端全部客资线索列表 */
export function getBossCustomerPage(params) {
  return apiRequest(endpoints.allPage, { data: params })
}

/** 获取当前账号的跟进提醒事项列表 */
export async function getBossReminders() {
  return (await apiRequest(endpoints.getMyReminders)).data || []
}

/** 获取用于筛选的销售员列表 */
export async function getBossSalesUsers() {
  return (await apiRequest(endpoints.userPage)).rows || []
}

/** 查询指定客资的基础详情信息 */
export async function getBossCustomerDetail(customerId) {
  return (await apiRequest(endpoints.customerDetail, { data: { customerId } })).data || {}
}

/** 分页查询指定客资的操作日志列表 */
export function getBossOperationLogs(params) {
  return apiRequest(endpoints.operationLogs, { data: params })
}

/** 分页查询指定客资的跟进记录列表 */
export function getBossFollowedLogs(params) {
  return apiRequest(endpoints.followedLogs, { data: params })
}

/** 获取当前员工个人工作成果统计 */
export async function getBossWorkResult() {
  return (await apiRequest(endpoints.getWorkResult)).data || {}
}

/** 获取当前登录用户资料信息 */
export async function getBossUserInfo() {
  return (await apiRequest(endpoints.userInfo)).data || {}
}
