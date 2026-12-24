import { onScopeDispose, ref, shallowRef, watch } from 'vue'
import { fetchInternalFollowUps } from '../../api/internal.js'
import { readListPages } from './listPages.js'

// 每张卡片按需读取记录。折叠后复用已读页，新的跟进写入后再更新。
export function useLeadHistory(props, fetchPage = fetchInternalFollowUps) {
  const expanded = ref(false)
  const page = shallowRef(null)
  const loading = ref(false)
  const error = ref('')
  let version = 0
  let retryMore = false
  onScopeDispose(() => { version++ })

  async function load(more = false) {
    if (loading.value) return
    if (more && (!page.value || page.value.rows.length >= page.value.total)) return
    const customerId = props.customerId
    const currentVersion = ++version
    const current = () => version === currentVersion && customerId === props.customerId
    loading.value = true
    error.value = ''
    try {
      const result = await readListPages(n => fetchPage(customerId, n), {
        previous: more ? page.value : null,
        through: page.value?.page || 1,
        current,
      })
      if (current()) page.value = result
    } catch (e) {
      if (current()) {
        retryMore = more
        error.value = e.message || '跟进记录加载失败'
      }
    } finally {
      if (current()) loading.value = false
    }
  }
  function toggle() {
    expanded.value = !expanded.value
    if (expanded.value && !page.value) return load()
  }
  watch([() => props.customerId, () => props.lastFollow, () => props.revision], ([id], [oldId]) => {
    version++
    loading.value = false
    error.value = ''
    if (id !== oldId) expanded.value = false
    if (expanded.value) load()
    else page.value = null
  })
  return { expanded, page, loading, error, toggle, loadMore: () => load(true), retry: () => load(retryMore) }
}
