import { apiRequest, endpoints } from './client.js'

/** 查询房型列表 */
export async function getSuiteList() {
  return (await apiRequest(endpoints.suiteMpList)).data || []
}

/** 新增或修改房型 */
export function saveSuite(data) {
  return apiRequest(endpoints.suiteSave, { method: 'PUT', data })
}

/** 删除指定房型 */
export function deleteSuite(suiteId) {
  return apiRequest(endpoints.suiteDelete, { data: { suiteId } })
}

/** 获取房型下拉选项列表 */
export async function getSuiteOptions() {
  return (await apiRequest(endpoints.suiteOptions)).data || []
}

/** 查询单个房型详情 */
export async function getSuiteInfoMp(suiteId) {
  return (await apiRequest(endpoints.suiteInfoMp, { data: { suiteId } })).data || {}
}

/** 查询楼层列表 */
export async function getLevelList() {
  return (await apiRequest(endpoints.listLevel)).data || []
}

/** 批量新增楼层 */
export function addLevels(floorList) {
  return apiRequest(endpoints.addLevel, { method: 'PUT', data: floorList })
}

/** 查询房间列表 */
export async function getRoomList() {
  return (await apiRequest(endpoints.roomMplist)).data || []
}

/** 查询单个房间详情 */
export async function getRoomInfoMp(roomId) {
  return (await apiRequest(endpoints.infoMp, { data: { roomId } })).data || {}
}

/** 新增或修改房间 */
export function saveRoom(data) {
  return apiRequest(endpoints.addRoom, { method: 'PUT', data })
}

/** 查询套餐列表 */
export async function getPackageList() {
  return (await apiRequest(endpoints.mpList)).data || []
}

/** 新增或修改套餐 */
export function savePackage(data) {
  return apiRequest(endpoints.packageSave, { method: 'PUT', data })
}

/** 删除指定套餐 */
export function deletePackage(packageId) {
  return apiRequest(endpoints.packageRemove, { data: { packageId } })
}

/** 分页查询客户来源渠道列表 */
export function getChannelPage(params) {
  return apiRequest(endpoints.channelPage, { data: params })
}

/** 新增客户来源渠道 */
export function createChannel(data) {
  return apiRequest(endpoints.channelCreate, { method: 'POST', data })
}

/** 修改客户来源渠道 */
export function updateChannel(data) {
  return apiRequest(endpoints.channelUpdate, { method: 'POST', data })
}

/** 删除指定客户来源渠道 */
export function deleteChannel(id) {
  return apiRequest(endpoints.channelRemove, { data: { id } })
}
