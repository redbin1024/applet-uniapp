<template>
  <view class="screen">
    <view v-if="error" class="empty" @tap="init">{{ error }} · 点击重试</view>
    <template v-else-if="options">
      <template v-if="!lead">
        <view class="panel">
          <view class="row">
            <text class="title">选择签约客资</text>
            <text class="link" @tap="openInternal('lead', { forOrder: 1 })">＋ 新建客资</text>
          </view>
          <view class="row field">
            <input
              v-model="keyword"
              class="grow"
              placeholder="搜索中心、联系人或电话"
              confirm-type="search"
              @confirm="search(1)"
            />
            <text class="btn" @tap="search(1)">搜索</text>
          </view>
          <view v-for="c in results" :key="c.customerId" class="line" @tap="choose(c)">
            <view>{{ c.centerName }}　{{ c.name }}</view>
            <view class="small">{{ c.tel || '' }} · {{ c.source }} · {{ c.salesName }}</view>
          </view>
          <view class="empty" @tap="search(page + 1)">
            {{
              searching
                ? '查找中…'
                : results.length < total
                  ? '加载更多'
                  : total
                    ? '已加载全部'
                    : '未找到客资，可先新建'
            }}
          </view>
        </view>
      </template>
      <template v-else>
        <view class="band">
          <view class="row">
            <text class="title">{{ lead.centerName }}</text>
            <text v-if="!id" @tap="reset">重新选择</text>
            <text v-else-if="Number(order?.canEdit)" @tap="openInternal('lead', { id: order.customerId })">
              查看客资 ›
            </text>
          </view>
          <view>{{ lead.name }}　{{ lead.tel || '' }}</view>
          <view class="small">{{ lead.source }} · {{ id ? '签约销售' : '负责人' }} {{ lead.salesName }}</view>
        </view>
        <view v-if="editing" class="panel">
          <view class="field">
            产品或服务 *
            <input v-model="form.product" maxlength="100" placeholder="例如 管理系统年费" />
          </view>
          <view class="field">
            签约金额（元）*
            <input v-model="form.amount" type="digit" maxlength="15" placeholder="最终金额，精确到分" />
          </view>
          <picker mode="date" :start="earliest" :end="options.today" @change="form.signed = $event.detail.value">
            签约日期 *
            <view class="select">{{ form.signed }}　⌄</view>
          </picker>
          <picker
            class="field"
            :range="options.sales"
            range-key="name"
            @change="form.salesId = options.sales[$event.detail.value].id"
          >
            签约销售 *
            <view class="select">{{ seller || '选择在职销售' }}　⌄</view>
          </picker>
          <view v-if="!options.sales.length" class="small">请先在员工管理中添加销售或销售主管。</view>
          <view class="field">
            订单备注
            <textarea v-model="form.notes" maxlength="500" placeholder="选填" />
          </view>
          <button class="btn save" :loading="busy" @tap="save">{{ id ? '保存修改' : '确认签约' }}</button>
          <view v-if="id" class="empty" @tap="editing = false">放弃修改</view>
        </view>
        <template v-else-if="order">
          <view class="panel">
            <view class="row">
              <text class="title">{{ order.product }}</text>
              <text class="price">{{ money(order.amount) }}</text>
            </view>
            <view class="small">{{ order.orderNo }}</view>
            <view class="line">{{ order.signed }} · {{ Number(order.canceled) ? '已取消' : '有效签约' }}</view>
            <view>{{ order.notes || '暂无备注' }}</view>
            <view v-if="order.reason">取消原因　{{ order.reason }}</view>
            <view v-if="Number(order?.canEdit)" class="wrap line">
              <text class="btn" @tap="openInternal('order', { customerId: order.customerId })">再次购买</text>
              <text v-if="!Number(order.canceled)" class="chip" @tap="choose(order)">编辑</text>
              <text v-if="!Number(order.canceled)" class="chip danger" @tap="cancel">取消订单</text>
            </view>
          </view>
          <view class="panel">
            <text class="title">操作记录</text>
            <view v-for="(event, index) in order.events" :key="index" class="line">
              <view>{{ event.action }}</view>
              <view class="small">{{ event.actor || event.actorId }} · {{ event.eventTime }}</view>
            </view>
          </view>
        </template>
      </template>
    </template>
    <view v-else class="empty">正在加载…</view>
  </view>
</template>
<script setup>
import { computed, ref } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
import { internalApi, feedback, money, openInternal } from '../../api/internal.js'
const id = ref(''),
  lead = ref(null),
  options = ref(null),
  order = ref(null),
  form = ref({}),
  error = ref('')
const page = ref(0),
  total = ref(0),
  results = ref([]),
  keyword = ref(''),
  searching = ref(false),
  busy = ref(false),
  editing = ref(false)
const earliest = computed(() => lead.value?.entered?.slice(0, 10))
const seller = computed(() => options.value?.sales.find((s) => s.id == form.value.salesId)?.name)
let cid = '',
  version = 0
onLoad((p) => {
  id.value = p.id || ''
  cid = p.customerId || ''
})
onShow(() => {
  if (!editing.value) init()
})
async function init() {
  error.value = ''
  try {
    options.value = await internalApi('options')
    if (id.value) {
      order.value = await internalApi('orders/' + id.value)
      lead.value = order.value
    } else if (cid) {
      const row = (await internalApi('leads', { customerId: cid })).rows[0]
      if (!row) throw new Error('无法查看此客资')
      choose(row)
    } else search(1)
  } catch (e) {
    error.value = e.message
  }
}
async function search(n) {
  if (n > 1 && (searching.value || results.value.length >= total.value)) return
  const current = ++version
  searching.value = true
  try {
    const data = await internalApi('leads', { keyword: keyword.value, pageNum: n })
    if (current !== version) return
    results.value = n === 1 ? data.rows : results.value.concat(data.rows)
    page.value = n
    total.value = Number(data.total)
  } catch (e) {
    feedback(e)
  } finally {
    if (current === version) searching.value = false
  }
}
function choose(row) {
  lead.value = row
  editing.value = true
  form.value = {
    customerId: row.customerId,
    product: row.product || '',
    amount: row.amount || '',
    signed: row.signed || options.value.today,
    salesId: row.salesId || '',
    notes: id.value ? row.notes || '' : '',
    requestId: Date.now() + '-' + Math.random().toString(36).slice(2),
  }
}
function reset() {
  cid = ''
  lead.value = null
  editing.value = false
  search(1)
}
async function save() {
  if (busy.value) return
  const f = form.value
  if (!seller.value || !f.product.trim()) return feedback('请填写产品和签约销售')
  if (!/^\d{1,12}(\.\d{1,2})?$/.test(f.amount) || Number(f.amount) <= 0)
    return feedback('请输入大于零的金额，最多两位小数')
  busy.value = true
  try {
    id.value = await internalApi('orders' + (id.value ? '/' + id.value : ''), f, 'POST')
    editing.value = false
    await init()
  } catch (e) {
    feedback(e)
  } finally {
    busy.value = false
  }
}
async function cancel() {
  if (busy.value) return
  const { confirm, content } = await uni.showModal({
    title: '确认取消此单？',
    editable: true,
    placeholderText: '填写取消原因，取消后不计签约',
    confirmText: '取消此单',
    cancelText: '保留订单',
  })
  if (!confirm) return
  if (!content?.trim()) return feedback('请填写取消原因')
  busy.value = true
  try {
    await internalApi('orders/' + id.value + '/cancel', { reason: content.trim() }, 'POST')
    await init()
  } catch (e) {
    feedback(e)
  } finally {
    busy.value = false
  }
}
</script>
<style scoped src="../../styles/internal.css"></style>
