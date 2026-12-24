// 短暂切回时避免重复请求。跨日后本日录入和待办数据都应刷新。
export function isRecentReturn(hiddenAt, now = Date.now()) {
  const elapsed = now - hiddenAt
  return hiddenAt > 0 && elapsed >= 0 && elapsed < 60000 && new Date(hiddenAt).getDate() === new Date(now).getDate()
}

// 部分服务可能忽略 direction 参数并返回多个方向。
export function matchesDirection(row, direction) {
  return !direction || row.directions?.includes(direction) || row.direction === direction
}

export function directionTotal(result, direction) {
  const total = Number(result.total)
  if (!direction) return total
  const matches = result.rows.filter(row => matchesDirection(row, direction)).length
  if (matches === result.rows.length) return total
  return result.rows.length >= total ? matches : null
}

// 用原始记录数判断是否还有下一页。刷新多页时先收齐，再一次替换旧列表。
export async function readListPages(fetchPage, { previous, through = 1, direction, current }) {
  const rows = previous ? previous.rows.slice() : []
  let page = previous?.page ?? 0
  let received = previous?.received ?? 0
  const startPage = page
  do {
    const result = await fetchPage(++page)
    if (!current()) return
    const total = Number(result.total)
    received += result.rows.length
    for (const row of result.rows) {
      if (matchesDirection(row, direction)) rows.push(row)
    }
    if (!result.rows.length || received >= total) return { rows, page, received, total: rows.length }
    // 没有匹配项时继续向后找，限制单次操作请求数，不一次下载全部历史客资。
    if (page >= through && (rows.length > (previous?.rows.length ?? 0) || page - startPage >= 3)) {
      return { rows, page, received, total: received === rows.length ? total : null }
    }
  } while (current())
}
