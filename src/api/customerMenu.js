import { apiRequest, endpoints } from './client.js'

/** 查询指定日期的全店标准餐单 */
export async function getStandardMenu(date) {
  return (await apiRequest(endpoints.getStandardMenu, { data: { date } })).data || null
}

/** 查询指定日期的入住宝妈及餐单状态列表 */
export async function getRoomCustomerList(date) {
  return (await apiRequest(endpoints.getRoomCustomer, { data: { date } })).data || []
}

/** 查询指定客户在指定日期的个性化餐单 */
export async function getCustomerMenu(customerId, date) {
  return (await apiRequest(endpoints.getCustomerMenu, { data: { customerId, date } })).data || null
}

/** 清空指定客户在指定日期的个性化餐单 */
export function cleanCustomerMenu(customerId, date) {
  return apiRequest(endpoints.getCustomerMenuClean, { data: { customerId, date } })
}

/** 新增每日餐单（标准餐单或客户定制餐单） */
export function createDailyMenu(data) {
  return apiRequest(endpoints.menuCreate, { method: 'POST', data })
}

/** 更新每日餐单（标准餐单或客户定制餐单） */
export function updateDailyMenu(data) {
  return apiRequest(endpoints.menuUpdate, { method: 'POST', data })
}

/** 查询餐单模板列表 */
export async function getMealTemplateList(params = {}) {
  return (await apiRequest(endpoints.mealTemplateList, { data: params })).data || []
}

/** 删除指定餐单模板 */
export function deleteMealTemplate(templateId) {
  return apiRequest(`${endpoints.mealTemplateDelete}?templateId=${encodeURIComponent(templateId)}`, {
    method: 'POST',
  })
}

/** 将指定时间段的标准餐单另存为模板 */
export function saveAsMealTemplate(data) {
  return apiRequest(endpoints.mealTemplateSaveAs, { method: 'POST', data })
}

/** 将指定餐单模板套用到目标日期范围 */
export function applyMealTemplate(data) {
  return apiRequest(endpoints.mealTemplateApply, { method: 'POST', data })
}

/** 按日期范围批量复制餐单 */
export function copyMenuRange(data) {
  return apiRequest(endpoints.menuCopyRange, { method: 'POST', data })
}

/** 按星期批量复制餐单 */
export function copyMenuByWeekday(data) {
  return apiRequest(endpoints.menuCopyByWeekday, { method: 'POST', data })
}

/** 批量替换所选日期的指定餐次内容 */
export function batchReplaceMeal(data) {
  return apiRequest(endpoints.batchReplaceMeal, { method: 'POST', data })
}

/** 批量清空所选日期的餐单 */
export function batchCleanMenu(data) {
  return apiRequest(endpoints.batchClean, { method: 'POST', data })
}

/** 一键从标准餐单生成指定客户的个性化餐单 */
export function generateMenuFromStandard(data) {
  return apiRequest(endpoints.generateFromStandard, { method: 'POST', data })
}
