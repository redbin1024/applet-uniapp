import { clientConfig } from './environment.js'
import { apiRequest, endpoints } from './client.js'
import { getSessionStore } from '../stores/session.js'
import { formatInternalFollowUp } from '../utils/followUp.js'

// 多层页面都能感知写入，例如详情进入跟进页后再逐级返回。
let leadRevision = 0
export const getLeadRevision = () => leadRevision

export async function internalApi(path, data = {}, method = 'GET') {
  const session = getSessionStore()
  const { token, tenantId } = session
  if (!session.internal || !token || !tenantId) throw new Error('请重新登录公司账号')
  const result = await apiRequest(endpoints.internal + path, {
    method,
    data,
    headers: { 'X-Tenant-ID': tenantId },
  })
  if (token !== session.token || tenantId !== session.tenantId) throw new Error('登录身份已变更')
  if (method === 'POST' && /^(leads|orders)(\/|$)/.test(path) && !path.endsWith('/advice')) {
    leadRevision++
  }
  if (path === 'options') {
    const sales = result.data.sales
    const names = new Map()
    for (const person of sales) names.set(person.name, (names.get(person.name) || 0) + 1)
    for (const person of sales) {
      if (names.get(person.name) > 1) person.name += '（' + person.id + '）'
    }
  }
  return result.data
}

export async function fetchInternalFollowUps(customerId, pageNum = 1) {
  const { rows, total } = await internalApi('leads/' + customerId + '/follow', { pageNum })
  return { rows: rows.map(formatInternalFollowUp), total: Number(total) || rows.length }
}

export function callLead({ customerId, tel }) {
  const session = getSessionStore()
  const { token, tenantId } = session
  uni.makePhoneCall({
    phoneNumber: tel,
    success() {
      if (session.isInternalAdmin || session.token !== token || session.tenantId !== tenantId) return
      return internalApi('leads/' + customerId + '/call', {}, 'POST').catch(() => {
        if (session.token === token && session.tenantId === tenantId) feedback('拨号记录保存失败')
      })
    },
  })
}

export function openInternal(page, params = {}) {
  const query = Object.entries(params)
    .filter(([, v]) => v !== '' && v != null)
    .map(([k, v]) => k + '=' + encodeURIComponent(v))
    .join('&')
  uni.navigateTo({ url: '/sub-pages/internal/' + page + (query ? '?' + query : '') })
}

export const cards = [
  ['new', '新增客资', 'newLeads'],
  ['valid', '有效客资', 'validLeads'],
  ['followed', '已跟进', 'followedNewLeads'],
  ['deal', '成交客户', 'dealCustomers'],
  ['amount', '签约金额', 'signedAmount'],
]
export function drill(metric, params, title) {
  const caption = title + ' · ' + (cards.find((c) => c[0] === metric)?.[1] || '新增已签客资')
  if (metric === 'amount') openInternal('orders', { ...params, canceled: 0, caption })
  else openInternal('leads', { ...params, metric, caption })
}

export const money = (value) => '¥' + Number(value).toFixed(2)
export const rate = (n, d) => (Number(d) ? ((100 * n) / d).toFixed(1) + '%' : '—')
export const feedback = (error) => uni.showToast({ title: error?.message || String(error), icon: 'none' })

export async function download(kind, filter) {
  const { token, tenantId } = getSessionStore()
  if (!token) return
  uni.showLoading({ title: '生成表格中', mask: true })
  try {
    const query = Object.entries(filter)
      .map(([k, v]) => k + '=' + encodeURIComponent(v))
      .join('&')
    const response = await uni.request({
      url: endpoints.internal + 'export/' + kind + '?' + query,
      method: 'POST',
      responseType: 'arraybuffer',
      header: { Authorization: 'Bearer ' + token, Clientid: clientConfig.clientId, 'X-Tenant-ID': tenantId },
    })
    if (token !== getSessionStore().token || tenantId !== getSessionStore().tenantId) return
    if (response.statusCode !== 200 || new Uint8Array(response.data)[0] !== 80) throw new Error('导出失败，请重试')
    const filePath = wx.env.USER_DATA_PATH + '/' + kind + '-' + Date.now() + '.xlsx'
    const fs = uni.getFileSystemManager()
    fs.writeFileSync(filePath, response.data)
    await uni.openDocument({ filePath, fileType: 'xlsx', showMenu: true })
  } catch (e) {
    feedback(e.message || '无法打开表格')
  } finally {
    uni.hideLoading()
  }
}
