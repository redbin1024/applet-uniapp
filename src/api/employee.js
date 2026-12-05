import { apiRequest, endpoints } from './client.js'
import { clientConfig } from './environment.js'

/** 销售端账号密码登录并返回访问令牌 */
export async function signIn({ phone, password, code, appid }) {
  const { data } = await apiRequest(endpoints.salesLogin, {
    method: 'POST',
    auth: false,
    data: { phone, password, code, appid, clientId: clientConfig.clientId, grantType: 'sales' },
  })
  if (!data?.access_token) throw new Error('登录响应缺少凭证')
  return data.access_token
}

/** 查询当前登录员工详情 */
export async function getEmployee(token) {
  const { data } = await apiRequest(endpoints.loginDetail, { token })
  if (!data) throw new Error('未查到员工信息')
  return data
}

/** 分页查询员工与服务人员列表 */
export function getEmployeePage(params) {
  return apiRequest(endpoints.employeePage, { data: params })
}

/** 根据员工 ID 查询员工档案详情 */
export async function getEmployeeDetail(employeeId) {
  return (await apiRequest(endpoints.employeeDetail, { data: { employeeId } })).data || {}
}

/** 新增员工或服务人员档案 */
export function createEmployee(data) {
  return apiRequest(endpoints.employeeCreate, { method: 'POST', data })
}

/** 修改员工或服务人员档案 */
export function updateEmployee(data) {
  return apiRequest(endpoints.employeeUpdate, { method: 'POST', data })
}

/** 切换员工启用或禁用状态 */
export function toggleEmployeeDisable(data) {
  return apiRequest(endpoints.employeeDisable, { method: 'POST', data })
}

/** 重置员工登录密码 */
export function resetPassword(data) {
  return apiRequest(endpoints.resetPassword, { method: 'POST', data })
}

/** 删除指定员工档案 */
export function deleteEmployee(employeeId) {
  return apiRequest(endpoints.employeeDelete, { data: { employeeId } })
}

/** 审核员工注册申请 */
export function auditEmployee(data) {
  return apiRequest(endpoints.employeeAudit, { method: 'POST', data })
}

/** 获取当前登录商户的企业详情 */
export async function getCurrentMerchantDetail() {
  return (await apiRequest(endpoints.currentDetail)).data || {}
}

/** 提交商家入驻申请（免登录） */
export function applyMerchant(data) {
  return apiRequest(endpoints.apply, { method: 'POST', auth: false, data })
}

/** 根据企业编号查询商户信息（免登录） */
export async function getMerchantDetailByTenant(tenantId) {
  return (await apiRequest(endpoints.merchantDetail, { auth: false, data: { tenantId } })).data || null
}

/** 员工自助提交注册申请（免登录） */
export function registerEmployee(data) {
  return apiRequest(endpoints.employeRegister, { method: 'POST', auth: false, data })
}

/** 新增员工职位配置 */
export function saveEmployeePost(data) {
  return apiRequest(endpoints.employeePostSave, { method: 'POST', data })
}

/** 修改员工职位配置 */
export function updateEmployeePost(data) {
  return apiRequest(endpoints.employeePostUpdate, { method: 'POST', data })
}
