export function months(today, selected) {
  const [year, month] = today.split('-').map(Number)
  const values = []
  for (let i = 0; i < 6; i++) {
    const d = new Date(year, month - 1 - i, 1)
    values.push(d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'))
  }
  if (selected && /^\d{4}-(0[1-9]|1[0-2])$/.test(selected) && !values.includes(selected)) values.push(selected)
  return values
}
export function period(label, start, end) {
  if (label === '历史') return { queryPeriod: 1 }
  if (label === '当天') return { queryPeriod: 2 }
  if (label === '自定义') return { queryPeriod: 5, start, end }
  const [year, month] = label.split('-').map(Number)
  return { queryPeriod: 1, year, month: month - 1 }
}
