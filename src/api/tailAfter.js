import { apiRequest, endpoints } from './client.js'

/**
 * 分页查询团队客资列表（支持按分配状态筛选）
 * @param {object} params 分页及筛选参数
 */
export function fetchFollowedUpPage(params) {
  return apiRequest(endpoints.followedUpPage, { method: 'GET', data: params })
}

/**
 * 分页查询个人客资列表（支持按跟进状态筛选）
 * @param {object} params 分页及筛选参数
 */
export function fetchMyLeadPage(params) {
  return apiRequest(endpoints.myPage, { method: 'GET', data: params })
}

/**
 * 查询客资分配与跟进汇总数量统计
 */
export function fetchAssignmentStats() {
  return apiRequest(endpoints.getAssignmentStats, { method: 'GET' })
}

/**
 * 新增客资线索
 * @param {object} payload 线索表单数据
 */
export function createLeadCustomer(payload) {
  return apiRequest(endpoints.createCustomer, { method: 'POST', data: payload })
}

/**
 * 修改单个客资的线索阶段
 * @param {{ customerId: string, stageStatus: string }} payload 阶段更新参数
 */
export function updateLeadStage(payload) {
  return apiRequest(endpoints.changeStage, { method: 'POST', data: payload })
}

/**
 * 批量修改客资的线索阶段
 * @param {{ customerIds: Array<string>, stageStatus: string }} payload 批量阶段参数
 */
export function batchUpdateLeadStage(payload) {
  return apiRequest(endpoints.batchChangeStage, { method: 'POST', data: payload })
}

/**
 * 修改单个客资的客户标签
 * @param {{ customerId: string, tag: string }} payload 标签参数
 */
export function updateLeadTag(payload) {
  return apiRequest(endpoints.changeTag, { method: 'POST', data: payload })
}

/**
 * 批量修改客资的客户标签
 * @param {{ customerIds: Array<string>, tag: string }} payload 批量标签参数
 */
export function batchUpdateLeadTag(payload) {
  return apiRequest(endpoints.batchChangeTag, { method: 'POST', data: payload })
}

/**
 * 创建客户事项提醒
 * @param {object} payload 提醒日期、时间与备注参数
 */
export function createLeadReminder(payload) {
  return apiRequest(endpoints.createReminder, { method: 'POST', data: payload })
}

/**
 * 获取当前登录用户的提醒事项列表
 */
export function fetchMyReminders() {
  return apiRequest(endpoints.getMyReminders, { method: 'GET' })
}

/**
 * 分页查询可分配销售人员列表
 * @param {{ pageSize: number, pageNum: number }} params 分页参数
 */
export function fetchSalesUserPage(params) {
  return apiRequest(endpoints.userPage, { method: 'GET', data: params })
}

/**
 * 将单个线索分配给指定销售员
 * @param {{ customerId: string, followerId: string|number }} payload 分配参数
 */
export function assignSingleLead(payload) {
  return apiRequest(endpoints.assignLead, { method: 'POST', data: payload })
}

/**
 * 将多个线索批量分配给指定销售员
 * @param {{ customerIds: Array<string>, followerId: string|number }} payload 批量分配参数
 */
export function assignBatchLeads(payload) {
  return apiRequest(endpoints.batchAssignLead, { method: 'POST', data: payload })
}

/**
 * 分页查询指定客户的操作日志列表
 * @param {{ customerId: string, pageNum: number, pageSize: number }} params 查询参数
 */
export function fetchOperationLogs(params) {
  return apiRequest(endpoints.operationLogs, { method: 'GET', data: params })
}

/**
 * 查询客户标签列表（含关联系统方案、专家咨询与专业话术）
 */
export function fetchCustomerTags() {
  return apiRequest(endpoints.tags, { method: 'GET' })
}
