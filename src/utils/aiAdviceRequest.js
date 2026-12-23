/** 随历史跟进读取报告只对已开放的租户和具备 AI 权限的账号生效。 */
export function canReadStoredCard(session) {
  return session.canUseFollowUpAi && String(session.tenantId) === '484683'
}

/** 仅指定入口带上视图版本，显式重新分析时才强制刷新。 */
export function getAiAdviceRequestUrl(url, forceRefresh = false, view = '') {
  const params = []
  if (view) params.push(`view=${encodeURIComponent(view)}`)
  if (forceRefresh) params.push('forceRefresh=true')
  return params.length ? `${url}${url.includes('?') ? '&' : '?'}${params.join('&')}` : url
}
