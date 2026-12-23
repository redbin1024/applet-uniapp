export const intentLevels = ['高意向', '中意向', '低意向']
export const defaultIntent = '低意向'
export const internalSources = ['魏宁', '小马哥']
export const directions = ['系统', '流量', '直播', '全案']
export const businesses = [
  { label: '流量业务', discussed: 'trafficDiscussed', remark: 'trafficRemark' },
  { label: '系统业务', discussed: 'systemDiscussed', remark: 'systemRemark' },
  { label: '全案业务', discussed: 'fullPlanDiscussed', remark: 'fullPlanRemark' },
]

function asAnswer(value) {
  if ([true, 1, '1'].includes(value)) return true
  if ([false, 0, '0'].includes(value)) return false
  return null
}

export function leadForm(row) {
  const form = {
    name: row?.name || '',
    tel: row?.tel || '',
    centerName: row?.centerName || '',
    province: row?.province || '',
    city: row?.city || '',
    district: row?.district || '',
    channelId: row?.channelId ?? null,
    sourcePerson: row?.sourcePerson || '',
    directions: directions.filter((item) => row?.directions?.includes(item)),
    basicNotes: row?.basicNotes || '',
    notes: row?.notes || '',
    intent: row ? row.intent || '' : defaultIntent,
  }
  for (const { discussed, remark } of businesses) {
    form[discussed] = asAnswer(row?.[discussed])
    form[remark] = form[discussed] ? row[remark] || '' : ''
  }
  return form
}

// 页面返回前台时会重新读取服务能力，保留用户尚未提交的选择，允许单独撤销。
export function sourcePersonField(options, sourcePerson, originalSourcePerson = '') {
  const value = sourcePerson?.trim()
  const editable = options?.supportsSourcePerson === true
  const changed = value != null && value !== originalSourcePerson.trim()
  return { editable, changed, value }
}

export async function saveLead(api, { id, form, originalIntent, originalSourcePerson, options }) {
  const { intent, sourcePerson, ...profile } = form
  // 未修改时省略，保留历史客资中不在下拉选项里的内部来源。主动清空时传空串。
  const person = sourcePersonField(options, sourcePerson, originalSourcePerson)
  if (person.changed) {
    if (!person.editable) throw new Error('暂不支持保存内部来源，请先撤销该项修改')
    if (person.value && !internalSources.includes(person.value)) throw new Error('请选择有效的内部来源')
    profile.sourcePerson = person.value
  }
  if (!Array.isArray(profile.directions) || !profile.directions.length) throw new Error('请至少选择一个客户方向')
  if (new Set(profile.directions).size !== profile.directions.length || profile.directions.some((item) => !directions.includes(item))) {
    throw new Error('请选择有效的客户方向')
  }
  profile.basicNotes = profile.basicNotes?.trim()
  if (!profile.basicNotes) throw new Error('请填写基本情况备注')
  if (profile.basicNotes.length > 1000) throw new Error('基本情况备注最多 1000 个字')
  for (const { label, discussed, remark } of businesses) {
    if (typeof profile[discussed] !== 'boolean') throw new Error('请选择' + label + '是否沟通')
    profile[remark] = profile[discussed] ? profile[remark]?.trim() : ''
    if (profile[discussed] && !profile[remark]) throw new Error('请填写' + label + '沟通备注')
    if (profile[remark].length > 500) throw new Error(label + '沟通备注最多 500 个字')
  }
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
