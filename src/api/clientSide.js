import { apiRequest, endpoints } from './client.js'
import { getAppFlowStore } from '../stores/app-flow.js'

/**
 * 上报客户端页面浏览开始埋点并缓存事件 ID
 * @param {object} payload 埋点事件数据
 */
export async function reportEventStart(payload) {
  try {
    const res = await apiRequest(endpoints.reportStart, { method: 'POST', data: payload })
    if (res?.data != null) {
      getAppFlowStore().setActiveEventId(res.data)
    }
    return res
  } catch {
    return null
  }
}

/**
 * 上报客户端页面离开结束埋点
 * @param {object} payload 结束时间与事件 ID
 */
export async function reportEventEnd(payload) {
  try {
    return await apiRequest(endpoints.reportEnd, { method: 'POST', data: payload })
  } catch {
    return null
  }
}

/**
 * 分页查询客户端优惠券列表
 * @param {{ pageSize: number, pageNum: number }} params 分页参数
 */
export function fetchCouponPage(params) {
  return apiRequest(endpoints.couponPage, { method: 'GET', data: params })
}

/**
 * 查询单条朋友圈/种草动态详情
 * @param {string|number} postId 动态 ID
 */
export function fetchFeedPostInfo(postId) {
  return apiRequest(endpoints.feedPostInfo, { method: 'GET', data: { postId } })
}

/**
 * 切换动态收藏状态
 * @param {string|number} postId 动态 ID
 */
export function toggleFeedPostFavorite(postId) {
  return apiRequest(endpoints.feedPostFavorite, { method: 'GET', data: { postId } })
}

/**
 * 切换动态点赞状态
 * @param {string|number} postId 动态 ID
 */
export function toggleFeedPostLike(postId) {
  return apiRequest(endpoints.feedPostLikes, { method: 'GET', data: { postId } })
}

/**
 * 分页查询宝妈种草动态列表
 * @param {{ pageSize: number, pageNum: number, type?: string }} params 查询参数
 */
export function fetchCustomerSeedingPage(params) {
  return apiRequest(endpoints.customerPage, { method: 'GET', data: params })
}

/**
 * 分页查询产后康复项目列表
 * @param {{ pageSize: number, pageNum: number }} params 分页参数
 */
export function fetchPostpartumRecoveryPage(params) {
  return apiRequest(endpoints.postpartumRecoveryPage, { method: 'GET', data: params })
}

/**
 * 查询产后康复热门推荐列表
 */
export function fetchRecoveryRecommendation() {
  return apiRequest(endpoints.recoveryRecommendation, { method: 'GET' })
}

/**
 * 销售端账号密码登录
 * @param {object} payload 账号密码及微信 code 参数
 */
export function submitSalesLogin(payload) {
  return apiRequest(endpoints.salesLogin, { method: 'POST', data: payload })
}

/**
 * 提交商户入驻注册申请
 * @param {object} payload 商户及联系人信息
 */
export function submitMerchantApply(payload) {
  return apiRequest(endpoints.apply, { method: 'POST', data: payload })
}
