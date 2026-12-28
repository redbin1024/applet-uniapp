const pad = (value) => String(value).padStart(2, '0')
function dayString(date) {
  return [date.getFullYear(), pad(date.getMonth() + 1), pad(date.getDate())].join('-')
}
export function dateRange(today, label) {
  const [year, month, day] = today.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  if (label === '本周') date.setDate(day - ((date.getDay() + 6) % 7))
  if (label === '本月') date.setDate(1)
  if (label === '历史') date.setFullYear(year, month - 3, 1)
  return { start: dayString(date), end: today }
}

export function withDates(filter, start, end) {
  const { queryPeriod, year, month, start: oldStart, end: oldEnd, ...rest } = filter
  if (!start && !end) return rest
  if (!start || !end || start > end) throw new Error('请选择有效起止日期')
  return { ...rest, queryPeriod: 5, start, end }
}

export function withMonth(filter, value) {
  const rest = withDates(filter)
  if (!value) return rest
  const [year, month] = value.split('-').map(Number)
  return { ...rest, queryPeriod: 1, year, month: month - 1 }
}

export const leadPeriods = ['本日', '本月', '全部', '自定义']
export const historyPeriods = ['今日', '本月', '历史']

export function leadPeriodLabel({ queryPeriod }, historyMode = false) {
  if (Number(queryPeriod) === 2) return historyMode ? '今日' : '本日'
  if (queryPeriod != null && Number(queryPeriod) === 0) return '本月'
  if (historyMode) return '历史'
  return Number(queryPeriod) === 5 ? '自定义' : '全部'
}

export function leadPeriod(label, start, end) {
  if (label === '全部') return { queryPeriod: 1 }
  if (label === '历史' && !start && !end) return { queryPeriod: 1 }
  if (label === '本日' || label === '今日') return { queryPeriod: 2 }
  if (label === '本月') return { queryPeriod: 0 }
  if (!start || !end) throw new Error('请选择有效起止日期')
  return withDates({}, start, end)
}

export function withLeadPeriod(filter, period) {
  const params = withDates(filter)
  // 待办使用提醒日期，切换录入时间时退出待办分类。
  delete params.metric
  return { ...params, ...period }
}

export function isSalesFilterTenant(tenantId) {
  return String(tenantId) === '818801'
}

// 仅改变卡片上的称呼，详情和编辑仍使用原始联系人资料。
export function leadCardIdentity(tenantId, { name, centerName }) {
  const centerOnly = isSalesFilterTenant(tenantId)
  const center = centerName?.trim() || ''
  const title = centerOnly ? center : name || center
  return {
    title: title || (centerOnly ? '未填写月子中心' : ''),
    avatar: Array.from(title.trim())[0] || '客',
    subtitle: !centerOnly && center !== title ? center : '',
  }
}

export function leadCategories(session, sales) {
  const tabs = [{ id: '', name: '全部' }]
  if (isSalesFilterTenant(session.tenantId)) {
    for (const person of sales) {
      if (session.role === 'SALES' && String(person.id) !== String(session.userId)) continue
      tabs.push({ id: String(person.id), name: person.name })
    }
    return { field: 'salesId', tabs }
  }
  tabs.push({ id: 'today', name: '今日待办' }, { id: 'overdue', name: '逾期' })
  if (session.role !== 'SALES') tabs.push({ id: 'unassigned', name: '待分配' })
  return { field: 'metric', tabs }
}

export function withLeadCategory(filter, field, value, period) {
  // 按人筛选保留录入区间，待办则按提醒时间查询。
  const params = field === 'salesId' ? { ...filter } : withDates(filter)
  delete params.metric
  if (value !== '') params[field] = value
  else if (field === 'salesId') delete params.salesId
  else Object.assign(params, period)
  return params
}
