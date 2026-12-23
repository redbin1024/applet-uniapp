import { apiRequest, endpoints } from './client.js'

/** 获取按后台排名排列的销售实战卡。 */
export async function fetchTrainingCards() {
  const { data } = await apiRequest(endpoints.salesTrainingCards, { method: 'GET' })
  if (!Array.isArray(data) || data.some(card => !card?.id || !card.title || !card.scene)) {
    throw new Error('实战卡数据异常，请重试')
  }
  return data
}
