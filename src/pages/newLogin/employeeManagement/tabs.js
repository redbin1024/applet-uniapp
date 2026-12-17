const tabs = [
  { code: 'ADMIN', name: '管理员录入', sales: true },
  { code: 'SALES_MANAGER', name: '销售主管录入', sales: true },
  { code: 'SALES', name: '销售录入', sales: true },
  { code: 'NURSE', name: '护理录入' },
  { code: 'POSTPARTUM', name: '产康录入' },
  { code: 'AUDIT', name: '员工审核' },
  { code: 'CHEF', name: '厨师录入' },
]

export function employeeTabs({ internal, isRoomSystem }) {
  const result = []
  for (const tab of tabs) {
    if (internal && !tab.sales && tab.code !== 'AUDIT') continue
    result.push({
      code: tab.code,
      name: tab.name,
      disabled: Boolean(isRoomSystem && !tab.sales),
    })
  }
  return result
}

export function employeeQuery(code, keyword, pageNum, pageSize) {
  if (code === 'AUDIT') return { pageNum, pageSize, auditStatus: 0 }
  const filter = { pageNum, pageSize, roleCode: code }
  const name = keyword.trim()
  if (name) filter.keyword = name
  return filter
}
