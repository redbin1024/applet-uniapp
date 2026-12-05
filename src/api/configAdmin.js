import { apiRequest, endpoints } from './client.js'

/** 分页查询客户投诉列表 */
export function getComplaintPage(params) {
  return apiRequest(endpoints.complaintPage, { data: params })
}

/** 根据投诉 ID 查询投诉详情 */
export async function getComplaintDetail(complaintId) {
  return (await apiRequest(endpoints.comptaskNodelaintDetail, { data: { complaintId } })).data || {}
}

/** 提交客户投诉处理结果 */
export function handleComplaint(data) {
  return apiRequest(endpoints.complaintHandle, { method: 'POST', data })
}

/** 按服务角色查询任务节点标签列表 */
export async function getTaskNodesByRole(nurseRole) {
  return (await apiRequest(endpoints.listByType, { method: 'POST', data: { nurseRole } })).data || []
}

/** 新增服务节点标签 */
export function insertTaskNode(data) {
  return apiRequest(endpoints.taskNodeInsert, { method: 'POST', data })
}

/** 修改服务节点标签 */
export function updateTaskNode(data) {
  return apiRequest(endpoints.taskNodeUpdate, { method: 'POST', data })
}

/** 删除指定服务节点标签 */
export function deleteTaskNode(taskNodeId) {
  return apiRequest(endpoints.taskNodeDelete, { data: { taskNodeId } })
}

/** 分页查询客户意向标签列表 */
export function getCustomerTagPage(params) {
  return apiRequest(endpoints.customerTag, { data: params })
}

/** 新增客户意向标签 */
export function saveCustomerTag(data) {
  return apiRequest(endpoints.customerTagSave, { method: 'PUT', data })
}

/** 修改客户意向标签 */
export function updateCustomerTag(data) {
  return apiRequest(endpoints.customerTagUpdate, { method: 'POST', data })
}

/** 删除指定客户意向标签 */
export function deleteCustomerTag(id) {
  return apiRequest(endpoints.customerTagDelete, { data: { id } })
}

/** 根据表名获取护理表单可配置字段列表 */
export async function getFieldConfig(tableName) {
  return (await apiRequest(endpoints.getField, { data: { tableName } })).data || []
}

/** 切换单个护理表单字段的启用或禁用状态 */
export function setFieldEnabled(configId, isEnabled) {
  return apiRequest(endpoints.enabledField, { data: { configId, isEnabled } })
}
