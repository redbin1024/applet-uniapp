import { ref, reactive } from 'vue'
import { onLoad, onShow, onHide, onReachBottom, onUnload } from '@dcloudio/uni-app'
import { internalApi, feedback, getLeadRevision, openInternal } from '../../api/internal.js'
import { useSessionStore } from '../../stores/session.js'
import { isRecentReturn, readListPages } from './listPages.js'

function decode(value) {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

export function useList(resource, { onRefresh, onLoaded } = {}) {
  const session = useSessionStore()
  const { token, tenantId } = session
  const leads = resource === 'leads'
  let revision = -1
  let hiddenAt = 0
  let optionsVersion = 0
  const rows = ref([]),
    total = ref(0),
    busy = ref(false),
    replacing = ref(false),
    error = ref(''),
    caption = ref('')
  const filter = reactive({})
  const options = ref({ sales: [], sources: [] })
  let epoch = 0
  let page = 0
  let received = 0
  let retryRefresh = false
  onLoad((params) => {
    caption.value = decode(params.caption || '')
    if (leads && !caption.value) filter.queryPeriod = 0
    for (const key of [
      'customerId',
      'metric',
      'salesId',
      'year',
      'month',
      'queryPeriod',
      'source',
      'start',
      'end',
      'canceled',
    ]) {
      if (params[key] != null) filter[key] = decode(params[key])
    }
  })
  async function load(more = false, preserve = false) {
    if (retryRefresh && more) {
      more = false
      preserve = true
    }
    if (more && (timer || busy.value || (total.value != null && rows.value.length >= total.value))) return
    clearTimeout(timer)
    timer = null
    const version = ++epoch
    const restart = !more && !preserve
    replacing.value = leads && restart
    if (restart) {
      // 客资筛选期间保留原列表的高度，收到新结果后直接替换，避免页面被迫向上滚动。
      if (!leads) {
        rows.value = []
        total.value = 0
      }
      page = 0
      received = 0
    }
    busy.value = true
    error.value = ''
    retryRefresh = false
    const current = () => version === epoch && session.token === token && session.tenantId === tenantId
    const params = { ...filter }
    try {
      const next = await readListPages(
        pageNum => internalApi(resource, { ...params, pageNum }),
        {
          previous: more ? { rows: rows.value, page, received } : null,
          through: preserve ? page : 1,
          direction: leads ? params.direction : undefined,
          current,
        },
      )
      if (!next || !current()) return
      rows.value = next.rows
      total.value = next.total
      page = next.page
      received = next.received
      onLoaded?.({ params, more, preserve, current })
    } catch (e) {
      if (current()) {
        if (restart) {
          rows.value = []
          total.value = 0
        }
        retryRefresh = preserve
        error.value = e.message
      }
    } finally {
      if (version === epoch) {
        busy.value = false
        replacing.value = false
      }
    }
  }
  let timer
  function search(event, immediate = false) {
    clearTimeout(timer)
    epoch++
    const value = event.detail.value.trim()
    if (value) filter.keyword = value
    else delete filter.keyword
    if (immediate) return load()
    timer = setTimeout(() => load(), 350)
  }
  onUnload(() => {
    clearTimeout(timer)
    optionsVersion++
    epoch++
  })
  function replace(next) {
    if (leads && !error.value && !timer && Object.keys(filter).length === Object.keys(next).length &&
        Object.keys(next).every(key => filter[key] === next[key])) return
    Object.keys(filter).forEach((key) => delete filter[key])
    Object.assign(filter, next)
    load()
  }
  function set(key, value) {
    if (leads && !error.value && !timer && filter[key] === (value === '' ? undefined : value)) return
    if (value === undefined || value === '') delete filter[key]
    else filter[key] = value
    load()
  }
  onHide(() => { hiddenAt = Date.now() })
  onShow(() => {
    if (session.token !== token || session.tenantId !== tenantId) return uni.reLaunch({ url: '/pages/freshIndex/index' })
    if (resource === 'trajectory' && !session.canViewTrajectory) return
    // 短时间内只查看详情不重拉。发生过修改，或较久后返回时，后台更新原有页。
    const unchanged = leads && isRecentReturn(hiddenAt) && revision === getLeadRevision()
    if (unchanged && !error.value && (options.value.today || busy.value)) return
    revision = getLeadRevision()
    const current = ++optionsVersion
    internalApi('options')
      .then((v) => {
        if (current === optionsVersion) options.value = v
      })
      .catch(e => {
        if (current === optionsVersion) feedback(e)
      })
    load(false, leads && page > 0 && !timer)
    onRefresh?.()
  })
  onReachBottom(() => load(true))
  return {
    session,
    rows,
    total,
    busy,
    replacing,
    error,
    caption,
    filter,
    options,
    load,
    set,
    replace,
    search,
    openInternal,
  }
}
