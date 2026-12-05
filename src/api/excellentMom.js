import { apiRequest, endpoints } from './client.js'

/** 分页查询优质宝妈列表 */
export function getExcellentMomPage(params) {
  return apiRequest(endpoints.diaryMomPage, { data: params })
}

/** 查询指定优质宝妈详情及其医护团队 */
export async function getExcellentMomDetail(id) {
  return (await apiRequest(endpoints.diaryMomDetail, { data: { id } })).data || {}
}

/** 新增优质宝妈档案 */
export function createExcellentMom(data) {
  return apiRequest(endpoints.diaryMomCreate, { method: 'POST', data })
}

/** 修改优质宝妈档案 */
export function updateExcellentMom(data) {
  return apiRequest(endpoints.diaryMomUpdate, { method: 'POST', data })
}

/** 删除指定优质宝妈记录 */
export function deleteExcellentMom(id) {
  return apiRequest(endpoints.diaryMomDelete, { data: { id } })
}

/** 切换优质宝妈的首页推荐状态 */
export function toggleExcellentMomShow(id) {
  return apiRequest(endpoints.diaryMomIsShow, { data: { id } })
}

/** 根据角色编码查询可选医护团队人员列表 */
export async function getMomTeamByRole(roleCode) {
  return (await apiRequest(endpoints.getMomTeam, { data: { roleCode } })).data || []
}

/** 查询指定模块是否需要展示新手引导图 */
export async function getGuideRecord(module) {
  return Boolean((await apiRequest(endpoints.getRecord, { data: { module } })).data)
}
