<template>
  <view class="min-h-screen bg-gradient-wrapper">
    <view v-if="session.isInternalAdmin && !id" class="empty">管理员仅可查看订单</view>
    <view v-else-if="error" class="empty" @tap="init">{{ error }} · 点击重试</view>
    <template v-else-if="options">
      <template v-if="!lead">
        <view class="form-card">
          <view class="form_group">
            <text class="form_label">选择签约客资</text>
            <text class="link" @tap="openInternal('lead', { forOrder: 1 })">＋ 新建客资</text>
          </view>
          <view class="form_group">
            <input
              v-model="keyword"
              class="grow search"
              placeholder="搜索中心、联系人或电话"
              confirm-type="search"
              @confirm="search(1)"
            />
            <text class="btn" @tap="search(1)">搜索</text>
          </view>
          <view v-for="c in results" :key="c.customerId" class="form_group flex-col" @tap="choose(c)">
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
        <view class="form-card">
          <view class="form_group">
            <view class="form_con"><view class="form_label">姓名</view></view>
            <view class="form_input">{{ lead.name }}</view>
          </view>
          <view class="form_group">
            <view class="form_con"><view class="form_label">月子中心</view></view>
            <view class="form_input">{{ lead.centerName }}</view>
          </view>
          <view class="form_group">
            <view class="form_con"><view class="form_label">线索来源</view></view>
            <view class="form_input">{{ lead.source }}</view>
          </view>

          <view v-if="lead.tel" class="form_group">
            <view class="form_label">联系方式</view>
            <text>{{ lead.tel }}</text>
          </view>
          <view v-if="!id || session.isInternalAdmin || Number(order?.canEdit)" class="form_group">
            <text v-if="!id" class="link" @tap="reset">重新选择客资 ›</text>
            <text v-else class="link" @tap="openInternal('lead', { id: order.customerId })">查看客资 ›</text>
          </view>
        </view>
        <view v-if="editing" class="form-card mt-card">
          <view class="form_group">
            <view class="form_con">
              <text class="icon">*</text>
              <view class="form_label">签约产品</view>
            </view>
            <view class="form_input">
              <input
                v-model="form.product"
                class="weui-input"
                maxlength="100"
                placeholder="请输入产品或服务"
              />
            </view>
          </view>
          <view class="form_group">
            <view class="form_con">
              <text class="icon">*</text>
              <view class="form_label">签约金额（元）</view>
            </view>
            <view class="form_input">
              <input
                v-model="form.amount"
                class="weui-input"
                type="digit"
                maxlength="15"
                placeholder="请输入最终金额"
              />
            </view>
          </view>
          <view class="form_group">
            <view class="form_con">
              <text class="icon">*</text>
              <view class="form_label">签约日期</view>
            </view>
            <view class="form_input">
              <picker
                class="picker-wrapper"
                mode="date"
                :value="form.signed"
                :start="earliest"
                :end="options.today"
                @change="form.signed = $event.detail.value"
              >
                <view class="picker">{{ form.signed }} ›</view>
              </picker>
            </view>
          </view>
          <view class="form_group">
            <view class="form_con">
              <text class="icon">*</text>
              <view class="form_label">签约销售</view>
            </view>
            <view class="form_input">
              <picker
                class="picker-wrapper"
                :range="options.sales"
                :value="Math.max(0, sellerIndex)"
                range-key="name"
                @change="form.salesId = options.sales[$event.detail.value].id"
              >
                <view class="picker">{{ seller || '选择在职销售' }} ›</view>
              </picker>
            </view>
          </view>

          <view v-if="!options.sales.length" class="small">请先在员工管理中添加销售或销售主管。</view>
          <view class="form_group flex-col">
            <view class="form_label">订单备注</view>
            <textarea v-model="form.notes" class="weui-textarea mt-2" maxlength="500" placeholder="选填" />
          </view>
          <view class="btn-area">
            <button class="btn_class" :loading="busy" @tap="save">
              {{ id ? '保存修改' : '确认签约' }}
            </button>
          </view>
          <view v-if="id" class="empty" @tap="editing = false">放弃修改</view>
        </view>
        <template v-else-if="order">
          <view class="form-card mt-card">
            <view class="form_group">
              <view class="form_con"><view class="form_label">签约产品</view></view>
              <view class="form_input">{{ order.product }}</view>
            </view>
            <view class="form_group">
              <view class="form_con"><view class="form_label">签约金额</view></view>
              <view class="form_input">{{ money(order.amount) }}</view>
            </view>
            <view class="form_group">
              <view class="form_con"><view class="form_label">签约销售</view></view>
              <view class="form_input">{{ order.salesName }}</view>
            </view>
            <view class="form_group">
              <view class="form_con"><view class="form_label">签约日期</view></view>
              <view class="form_input">{{ order.signed }}</view>
            </view>
            <view class="form_group">
              <view class="form_con"><view class="form_label">订单号</view></view>
              <view class="form_input">{{ order.orderNo }}</view>
            </view>
            <view class="form_group">
              <view class="form_con"><view class="form_label">订单状态</view></view>
              <view class="form_input">{{ Number(order.canceled) ? '已取消' : '有效签约' }}</view>
            </view>
            <view class="form_group">
              <view class="form_con"><view class="form_label">订单备注</view></view>
              <view class="form_input">{{ order.notes || '--' }}</view>
            </view>

            <view v-if="order.reason" class="form_group">
              <view class="form_label">取消原因</view>
              <view class="form_input">{{ order.reason }}</view>
            </view>
            <view v-if="!session.isInternalAdmin && Number(order?.canEdit)" class="form_group wrap">
              <text class="btn" @tap="openInternal('order', { customerId: order.customerId })">再次购买</text>
              <text v-if="!Number(order.canceled)" class="chip" @tap="choose(order)">编辑</text>
              <text v-if="!Number(order.canceled)" class="chip danger" @tap="cancel">取消订单</text>
            </view>
          </view>
          <view class="form-card mt-card">
            <view class="form_group form_label">操作记录</view>
            <view v-for="(event, index) in order.events" :key="index" class="form_group flex-col">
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
import { useSessionStore } from '../../stores/session.js'

const session = useSessionStore()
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
const sellerIndex = computed(() => options.value?.sales.findIndex((s) => s.id == form.value.salesId))
const seller = computed(() => options.value?.sales[sellerIndex.value]?.name)
let editOnLoad = false,
  cid = '',
  version = 0
onLoad((p) => {
  id.value = p.id || ''
  cid = p.customerId || ''
  editOnLoad = p.edit === '1'
})
onShow(() => {
  if (!editing.value) init()
})
async function init() {
  if (session.isInternalAdmin && !id.value) return
  error.value = ''
  try {
    options.value = await internalApi('options')
    if (id.value) {
      order.value = await internalApi('orders/' + id.value)
      lead.value = order.value
      if (editOnLoad && Number(order.value.canEdit) && !Number(order.value.canceled)) choose(order.value)
      editOnLoad = false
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
  if (session.isInternalAdmin) return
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
  if (session.isInternalAdmin || busy.value) return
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
  if (session.isInternalAdmin || busy.value) return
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

<style lang="scss" scoped>
@import '../../styles/order-form.scss';
.bg-gradient-wrapper {
  color: #374151;
  font-size: 28rpx;
  overflow-wrap: anywhere;
}
.form_input {
  font-weight: 600;
  min-width: 0;
  text-align: right;
}
.search {
  height: 68rpx;
  font-size: 28rpx;
}
</style>
