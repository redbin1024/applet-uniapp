import { ref, shallowRef } from 'vue'

export function usePagination(fetchPage, { pageSize = 10, key } = {}) {
  const items = shallowRef([])
  const totalCount = ref(null)
  const loading = ref(false)
  const hasMore = ref(true)
  const error = shallowRef(null)
  let nextPage = 1
  let generation = 0

  async function loadMore() {
    if (loading.value || !hasMore.value) return
    const requestGeneration = generation
    loading.value = true
    error.value = null
    try {
      const { rows, total } = await fetchPage(nextPage, pageSize)
      if (requestGeneration !== generation) return
      if (!Array.isArray(rows)) throw new Error('列表响应格式异常')
      const combined = items.value.concat(rows)
      items.value = key ? [...new Map(combined.map(item => [item[key], item])).values()] : combined
      const knownTotal = total == null || total === '' ? NaN : Number(total)
      totalCount.value = Number.isFinite(knownTotal) ? knownTotal : null
      hasMore.value = rows.length > 0 && (Number.isFinite(knownTotal)
        ? (nextPage - 1) * pageSize + rows.length < knownTotal
        : rows.length === pageSize)
      nextPage++
    } catch (failure) {
      if (requestGeneration === generation) error.value = failure
    } finally {
      if (requestGeneration === generation) loading.value = false
    }
  }

  function refresh() {
    generation++
    nextPage = 1
    items.value = []
    totalCount.value = null
    hasMore.value = true
    loading.value = false
    return loadMore()
  }

  return { items, totalCount, loading, hasMore, error, loadMore, refresh }
}
