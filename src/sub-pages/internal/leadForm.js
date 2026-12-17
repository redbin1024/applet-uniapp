export const intentLevels = ['高意向', '中意向', '低意向']
export const defaultIntent = '低意向'

export function leadForm(row) {
  return {
    name: row?.name || '',
    tel: row?.tel || '',
    centerName: row?.centerName || '',
    channelId: row?.channelId ?? null,
    notes: row?.notes || '',
    intent: row ? row.intent || '' : defaultIntent,
  }
}

export async function saveLead(api, { id, form, originalIntent, options }) {
  const { intent, ...profile } = form
  const changed = intent && (!id || intent !== originalIntent)
  const supportsIntent = options.intentLevels?.includes(intent)
  if (changed && supportsIntent) profile.intent = intent
  const result = await api(id ? 'leads/' + id : 'leads', profile, 'POST')
  const customerId = id || result
  // 旧接口新增固定为低意向，修改意向需再调状态接口。保留已保存的 ID，重试时只更新已有客资。
  if (changed && !supportsIntent && (id || intent !== defaultIntent)) {
    try {
      await api('leads/' + customerId + '/state', { intent }, 'POST')
    } catch (error) {
      return { customerId, intentError: error }
    }
  }
  return { customerId }
}
