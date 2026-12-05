import { apiRequest, endpoints } from '../../api/client.js'
import { getSessionStore } from '../../stores/session.js'

/**
 * 保留原始 ID 字符串，避免大雪花 ID 精度丢失。
 *
 * @param {string | number | undefined | null} val 原始 ID
 * @returns {string} 字符串 ID
 */
export function keepRawId(val) {
  if (val === undefined || val === null) return ''
  return String(val)
}

/**
 * 获取 OSS 文件上传接口 URL。
 *
 * @returns {string} 上传 URL
 */
export function getUploadOssUrl() {
  return endpoints.uploadOSS
}

/**
 * 上传本地临时图片至 OSS，返回远程 URL。
 *
 * @param {string} filePath 本地文件路径
 * @returns {Promise<string>} 上传后的图片 URL
 */
export function uploadImageToOss(filePath) {
  return new Promise((resolve, reject) => {
    uni.uploadFile({
      filePath,
      name: 'file',
      url: endpoints.uploadOSS,
      header: {
        Authorization: `Bearer ${getSessionStore().token || ''}`,
        Clientid: '428a8310cd442757ae699df5d894f051',
      },
      success: (res) => {
        try {
          const parsed = typeof res.data === 'string' ? JSON.parse(res.data) : res.data
          if (parsed && parsed.code === 200 && parsed.data?.url) {
            resolve(parsed.data.url)
          } else {
            reject(new Error(parsed?.msg || '上传失败'))
          }
        } catch (err) {
          reject(err)
        }
      },
      fail: (err) => reject(err),
    })
  })
}

/**
 * 按 endpoints 键名发送 GET 请求并返回 data。
 *
 * @param {string} key endpoints 键名
 * @param {Record<string, any>} [params={}] 查询参数
 * @returns {Promise<any>} 响应 data 或完整响应
 */
export async function getByEndpoint(key, params = {}) {
  const res = await apiRequest(endpoints[key], { data: params })
  return res.data
}

/**
 * 按 endpoints 键名发送 GET 请求并返回完整响应（含 rows/total/data）。
 *
 * @param {string} key endpoints 键名
 * @param {Record<string, any>} [params={}] 查询参数
 * @returns {Promise<Record<string, any>>} 完整响应
 */
export function getRawByEndpoint(key, params = {}) {
  return apiRequest(endpoints[key], { data: params })
}

/**
 * 按 endpoints 键名发送 POST 请求。
 *
 * @param {string} key endpoints 键名
 * @param {Record<string, any>} [payload={}] 请求体
 * @returns {Promise<Record<string, any>>} 完整响应
 */
export function postByEndpoint(key, payload = {}) {
  return apiRequest(endpoints[key], {
    method: 'POST',
    data: payload,
  })
}

/**
 * 查询护理端宝妈入住列表。
 *
 * @param {Record<string, any>} [params={}] 查询参数
 * @returns {Promise<Array<Record<string, any>>>} 列表数据
 */
export async function fetchNurseList(params = {}) {
  const res = await apiRequest(endpoints.getNurseList, { data: params })
  return res.data || []
}

/**
 * 查询护理端头部统计信息。
 *
 * @returns {Promise<Record<string, any>>} 统计对象
 */
export async function fetchCareTopInfo() {
  const res = await apiRequest(endpoints.getCareTopInfo)
  return res.data || {}
}

/**
 * 查询表单字段启用配置。
 *
 * @param {string} tableName 业务表名
 * @returns {Promise<Array<Record<string, any>>>} 字段配置数组
 */
export async function fetchFieldConfig(tableName) {
  const res = await apiRequest(endpoints.getField, { data: { tableName } })
  return res.data || []
}

/**
 * 切换表单字段启用状态。
 *
 * @param {Record<string, any>} params 字段状态参数
 * @returns {Promise<Record<string, any>>} 接口响应
 */
export function toggleFieldEnabled(params) {
  return apiRequest(endpoints.enabledField, { data: params })
}

/**
 * 按客户 ID 查询宝宝列表详情。
 *
 * @param {string} customerId 客户 ID
 * @returns {Promise<Array<Record<string, any>> | Record<string, any>>} 宝宝信息
 */
export async function fetchBabyDetailByCustomerId(customerId) {
  const res = await apiRequest(endpoints.getDetailByCustomerId, {
    data: { customerId: keepRawId(customerId) },
  })
  return res.data || []
}

/**
 * 按宝宝 ID 查询单条宝宝档案信息。
 *
 * @param {string} babyId 宝宝 ID
 * @returns {Promise<Record<string, any>>} 宝宝详情
 */
export async function fetchBabyInfoDetail(babyId) {
  const res = await apiRequest(endpoints.babyInfoDetail, {
    data: { babyId: keepRawId(babyId) },
  })
  return res.data || {}
}

/**
 * 查询宝宝成长趋势分析数据。
 *
 * @param {Record<string, any>} params 查询参数
 * @returns {Promise<Record<string, any>>} 分析数据
 */
export async function fetchBabyAnalysis(params) {
  const res = await apiRequest(endpoints.getBabyAnalysis, { data: params })
  return res.data || {}
}

/**
 * 查询指定日期下的房间客户订餐情况。
 *
 * @param {Record<string, any>} params 查询参数
 * @returns {Promise<Array<Record<string, any>>>} 房间订餐列表
 */
export async function fetchRoomCustomer(params) {
  const res = await apiRequest(endpoints.getRoomCustomer, { data: params })
  return res.data || []
}

/**
 * 查询客户某日餐单详情。
 *
 * @param {Record<string, any>} params 查询参数
 * @returns {Promise<Record<string, any>>} 餐单对象
 */
export async function fetchCustomerMenu(params) {
  const res = await apiRequest(endpoints.getCustomerMenu, { data: params })
  return res.data || {}
}

/**
 * 清空客户某日餐单。
 *
 * @param {Record<string, any>} params 清空参数
 * @returns {Promise<Record<string, any>>} 接口响应
 */
export function cleanCustomerMenu(params) {
  return apiRequest(endpoints.getCustomerMenuClean, { data: params })
}

/**
 * 新增或更新客户餐单。
 *
 * @param {boolean} isUpdate true 为更新，false 为新增
 * @param {Record<string, any>} payload 餐单表单数据
 * @returns {Promise<Record<string, any>>} 接口响应
 */
export function saveCustomerMenu(isUpdate, payload) {
  return apiRequest(isUpdate ? endpoints.menuUpdate : endpoints.menuCreate, {
    method: 'POST',
    data: payload,
  })
}
