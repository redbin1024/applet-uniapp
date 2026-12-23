import { canReadStoredCard } from '../../../../utils/aiAdviceRequest.js'

/** 只为指定租户当前筛选下各意向页的前五位客户附带已生成的报告。 */
export function includeCardAdvice(session, tabIndex, customers, customerId) {
  if (!canReadStoredCard(session)) return false
  if (![0, 1, 2].includes(tabIndex) || !customerId) return false
  return customers.slice(0, 5).some(item => String(item.customerId) === String(customerId))
}

/** 以当前页面持有的原始行为准，防止切换筛选后旧的按钮事件覆盖另一条记录。 */
export function findCardRecord(rows, customerId, record) {
  if (!record?.id) return null
  return rows?.find(row =>
    String(row.id) === String(record.id) &&
    (row.customerId == null || String(row.customerId) === String(customerId)) &&
    row.notes === record.notes &&
    row.issueSummary === record.issueSummary,
  ) || null
}
