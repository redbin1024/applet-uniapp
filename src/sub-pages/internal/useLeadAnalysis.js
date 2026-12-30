import { shallowRef } from 'vue'
import { feedback, internalApi, openInternal } from '../../api/internal.js'
import { isSalesFilterTenant } from './filters.js'

export function useLeadAnalysis(session, request = internalApi) {
  const { token, tenantId } = session
  const analysis = shallowRef(null)
  const sameSession = () => session.token === token && session.tenantId === tenantId

  function analyzeLead(item) {
    if (analysis.value || !sameSession()) return
    if (!isSalesFilterTenant(tenantId)) {
      return openInternal('lead', { id: item.customerId, action: 'advice' })
    }
    if (!session.canUseFollowUpAi) return feedback('当前账号无 AI 分析权限')
    const parts = [item.basicNotes?.trim(), item.notes?.trim()].filter(Boolean)
    const notes = [...new Set(parts)].join('\n')
    if (!notes) return feedback('暂无可分析的备注')
    return generate({ customerId: item.customerId, notes })
  }

  async function generate(source) {
    const pending = { ...source, loading: true }
    analysis.value = pending
    try {
      const result = await request('leads/' + source.customerId + '/notes/advice', {}, 'POST')
      if (analysis.value === pending && sameSession()) analysis.value = { ...source, result }
    } catch (e) {
      if (analysis.value === pending && sameSession()) {
        analysis.value = { ...source, error: e.message || '分析未完成，请重试' }
      }
    }
  }

  function retryAnalysis() {
    if (!analysis.value || analysis.value.loading || !sameSession() || !session.canUseFollowUpAi) return
    const { customerId, notes } = analysis.value
    return generate({ customerId, notes })
  }

  function closeAnalysis() {
    analysis.value = null
  }

  return { analysis, analyzeLead, retryAnalysis, closeAnalysis }
}
