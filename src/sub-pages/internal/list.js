import { ref, reactive } from 'vue'
import { onLoad, onShow, onReachBottom, onUnload } from '@dcloudio/uni-app'
import { internalApi, feedback, openInternal } from '../../api/internal.js'
import { useSessionStore } from '../../stores/session.js'

function decode(value) {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

export function useList(resource) {
  const session = useSessionStore()
  const token = session.token
  const rows = ref([]),
    total = ref(0),
    busy = ref(false),
    error = ref(''),
    caption = ref('')
  const filter = reactive({})
  const options = ref({ sales: [], sources: [] })
  let epoch = 0,
    page = 0
  onLoad((params) => {
    caption.value = decode(params.caption || '')
    if (resource === 'leads' && !caption.value) filter.queryPeriod = 0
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
  async function load(more = false) {
    if (more && (timer || busy.value || rows.value.length >= total.value)) return
    clearTimeout(timer)
    timer = null
    const version = ++epoch
    if (!more) {
      rows.value = []
      page = 0
      total.value = 0
    }
    busy.value = true
    error.value = ''
    try {
      const result = await internalApi(resource, { ...filter, pageNum: page + 1 })
      if (version !== epoch || session.token !== token) return
      rows.value = rows.value.concat(result.rows)
      total.value = Number(result.total)
      page++
    } catch (e) {
      if (version === epoch) error.value = e.message
    } finally {
      if (version === epoch) busy.value = false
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
    epoch++
  })
  function replace(next) {
    Object.keys(filter).forEach((key) => delete filter[key])
    Object.assign(filter, next)
    load()
  }
  function set(key, value) {
    if (value === undefined || value === '') delete filter[key]
    else filter[key] = value
    load()
  }
  onShow(() => {
    if (session.token !== token) return uni.reLaunch({ url: '/pages/freshIndex/index' })
    if (resource === 'trajectory' && !session.canViewTrajectory) return
    internalApi('options')
      .then((v) => {
        options.value = v
      })
      .catch(feedback)
    load()
  })
  onReachBottom(() => load(true))
  return {
    session,
    rows,
    total,
    busy,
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
