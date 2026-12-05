import { apiRequest, endpoints } from './client.js'

/**
 * 查询房间投诉/待办详情
 * @param {string|number} feedbackId 投诉反馈 ID
 */
export function fetchRoomTodoInfo(feedbackId) {
  return apiRequest(endpoints.roomTodoInfo, {
    method: 'GET',
    data: { feedbackId },
  })
}

/**
 * 回复房间投诉消息
 * @param {{ feedbackId: string|number, replyContent: string }} payload 回复内容参数
 */
export function submitRoomReply(payload) {
  return apiRequest(endpoints.roomReply, {
    method: 'POST',
    data: payload,
  })
}

/**
 * 查询用户访问详情统计（总次数、总时长、最常访问/最长访问模块等）
 * @param {string|number} userId 用户 ID
 */
export function fetchUserStatsVisits(userId) {
  return apiRequest(endpoints.userStatsVisits, {
    method: 'GET',
    data: { userId },
  })
}

/**
 * 分页查询最近访问用户列表
 * @param {{ pageNum: number, pageSize: number }} params 分页参数
 */
export function fetchLastVisitorList(params) {
  return apiRequest(endpoints.lastList, {
    method: 'GET',
    data: params,
  })
}

/**
 * 按模块查询访问时长最长或次数最多的用户列表
 * @param {{ pageNum: number, pageSize: number, orderBy: string, module: string }} params 查询参数
 */
export function fetchModuleVisitorList(params) {
  return apiRequest(endpoints.mList, {
    method: 'GET',
    data: params,
  })
}

/**
 * 查询用户收藏轨迹记录
 * @param {string|number} userId 用户 ID
 */
export function fetchUserCollectList(userId) {
  return apiRequest(endpoints.collect, {
    method: 'GET',
    data: { userId },
  })
}

/**
 * 查询用户点赞轨迹记录
 * @param {string|number} userId 用户 ID
 */
export function fetchUserLikeList(userId) {
  return apiRequest(endpoints.like, {
    method: 'GET',
    data: { userId },
  })
}

/**
 * 查询用户评论轨迹记录
 * @param {string|number} userId 用户 ID
 */
export function fetchUserCommentList(userId) {
  return apiRequest(endpoints.comment, {
    method: 'GET',
    data: { userId },
  })
}
