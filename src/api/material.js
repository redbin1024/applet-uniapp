import { apiRequest, endpoints } from './client.js'

/** 预检当前登录用户是否具备物料操作权限（如出库登记） */
export function getMaterialOperationPermission() {
  return apiRequest(endpoints.materialPermission)
}

/** 获取物料库存总览看板统计数据 */
export async function getMaterialOverview() {
  return (await apiRequest(endpoints.materialStatsOverview)).data || {}
}

/** 分页查询物料档案及库存列表 */
export function getMaterialPage(params) {
  return apiRequest(endpoints.materialList, { data: params })
}

/** 查询低于安全库存的预警物料列表 */
export async function getLowStockMaterials() {
  return (await apiRequest(endpoints.materialLowStock)).data || []
}

/** 分页查询物料出入库变动流水 */
export function getMaterialRecordPage(params) {
  return apiRequest(endpoints.materialRecordList, { data: params })
}

/** 获取可选出库目标房间列表 */
export async function getMaterialRooms() {
  return (await apiRequest(endpoints.roomList)).data || []
}

/** 提交房间或会所物料出库登记 */
export function submitMaterialStockOut(data) {
  return apiRequest(endpoints.materialStockOut, { method: 'POST', data })
}
