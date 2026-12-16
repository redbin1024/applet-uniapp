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
