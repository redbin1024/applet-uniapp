/** 显式重新分析时，通知服务端跳过分析结果缓存。 */
export function getAiAdviceRequestUrl(url, forceRefresh = false) {
  if (!forceRefresh) return url
  return `${url}${url.includes('?') ? '&' : '?'}forceRefresh=true`
}
