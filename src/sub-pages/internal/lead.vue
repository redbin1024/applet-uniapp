<template>
  <view class="main">
    <view v-if="error" class="empty" @tap="refresh">{{ error }} · 点击重试</view>
    <view v-else-if="!options" class="empty">正在读取客资…</view>

    <template v-else-if="editing">
      <view class="section-card">
        <view class="section-title">基本信息</view>
        <view class="form-row">
          <view class="form-label">
            <text class="required-star">*</text>
            客户姓名
          </view>
          <view class="form-input">
            <input v-model="form.name" maxlength="100" class="weui-input" placeholder="请输入客户姓名" />
          </view>
        </view>
        <view class="form-row">
          <view class="form-label">联系方式</view>
          <view class="form-input">
            <input
              v-model="form.tel"
              maxlength="11"
              type="number"
              class="weui-input"
              placeholder="请输入手机号"
            />
          </view>
        </view>
        <view class="form-row">
          <view class="form-label">
            <text class="required-star">*</text>
            线索来源
          </view>
          <view class="form-input">
            <picker
              :range="options.sources"
              range-key="name"
              :value="Math.max(0, sourceIndex)"
              @change="form.channelId = options.sources[$event.detail.value].id"
            >
              <view class="picker">{{ source || '选择线索来源' }} ›</view>
            </picker>
          </view>
        </view>
        <view class="form-row">
          <view class="form-label">
            <text class="required-star">*</text>
            月子中心名称
          </view>
          <view class="form-input">
            <input
              v-model="form.centerName"
              maxlength="100"
              class="weui-input"
              placeholder="请输入月子中心名称"
            />
          </view>
        </view>
      </view>
      <view class="section-card">
        <view class="section-title">备注</view>
        <view class="textarea-wrap">
          <textarea
            class="form-textarea"
            v-model="form.notes"
            maxlength="255"
            placeholder="选填，备注不会计入跟进"
          />
        </view>
      </view>
      <view v-if="id" class="empty" @tap="editing = false">放弃修改</view>
      <view class="btn-area"><button class="btn_class" :loading="busy" @tap="save">保存客资</button></view>
    </template>
    <template v-else-if="lead">
      <view class="info-card">
        <view class="list">
          <view class="list1">姓名</view>
          <view class="list2">{{ lead.name }}</view>
        </view>
        <view class="fgx"></view>
        <view class="list">
          <view class="list1">联系方式</view>
          <view class="list2">
            <text v-if="lead.tel" class="highlight-label" @tap="call">{{ lead.tel }}</text>
            <text v-else>--</text>
          </view>
        </view>
        <view class="fgx"></view>
        <view class="list">
          <view class="list1">线索来源</view>
          <view class="list2">{{ lead.source }}</view>
        </view>
        <view class="fgx"></view>
        <view class="list">
          <view class="list1">月子中心名称</view>
          <view class="list2">{{ lead.centerName }}</view>
        </view>
        <view class="fgx"></view>
        <view class="list">
          <view class="list1">录入时间</view>
          <view class="list2">{{ lead.entered }}</view>
        </view>
        <view class="fgx"></view>
        <view class="list">
          <view class="list1">备注</view>
          <view class="list2">{{ lead.notes || '--' }}</view>
        </view>
        <view class="fgx"></view>
        <view class="list">
          <view class="list1">业务负责人</view>
          <view class="list2">
            {{ lead.salesName }}
            <picker v-if="session.role !== 'SALES'" :range="options.sales" range-key="name" @change="assign">
              <text class="highlight-label">{{ lead.salesId ? '转交' : '分配' }} ›</text>
            </picker>
          </view>
        </view>

        <view class="wrap line">
          <text class="chip" @tap="edit">编辑</text>
          <picker :range="intents" @change="change('state', { intent: intents[$event.detail.value] })">
            <text class="chip">{{ lead.intent }} ⌄</text>
          </picker>
          <text class="chip" @tap="change('state', { valid: !Number(lead.valid) })">
            {{ Number(lead.valid) ? '有效 · 标无效' : '无效 · 恢复' }}
          </text>
          <text
            class="chip"
            @tap="openInternal('orders', { customerId: id, caption: lead.centerName + ' · 签约订单' })"
          >
            {{ Number(lead.contracted) ? '已签' : '未签' }} · 查订单 ›
          </text>
        </view>
      </view>
      <view class="log-card">
        <view class="row">
          <text class="log-title">跟进与提醒</text>
          <text class="link" @tap="reminding = !reminding">{{ reminding ? '收起' : '设置提醒' }}</text>
        </view>
        <view class="small">最近跟进　{{ lead.lastFollow || '暂无' }}</view>
        <view v-if="lead.due" class="line">
          {{ lead.due }}　{{ lead.description }}
          <text class="link" @tap="change('done', {})">完成</text>
        </view>
        <view v-if="reminding" class="line">
          <view class="wrap">
            <picker mode="date" :start="options.today" @change="day = $event.detail.value">
              <view class="chip">{{ day || '提醒日期' }}</view>
            </picker>
            <picker mode="time" @change="time = $event.detail.value">
              <view class="chip">{{ time }}</view>
            </picker>
          </view>
          <input class="reminder" v-model="description" maxlength="255" placeholder="填写待办事项" />
          <text class="chip" @tap="remind">保存本次提醒</text>
        </view>
        <view class="wrap line">
          <navigator
            class="chip"
            :url="'/sub-pages/sales-section-sub/salesSection/followUp/index?customerId=' + id"
          >
            {{ session.isSalesAdmin ? '跟进历史' : '写跟进 / 历史' }}
          </navigator>
          <text class="chip" @tap="advice">综合建议</text>
        </view>
        <view v-if="suggestion" class="line" style="white-space: pre-wrap">{{ suggestion }}</view>
      </view>
      <view class="btn-area">
        <button class="btn_class" @tap="openInternal('order', { customerId: id })">
          {{ Number(lead.contracted) ? '续签 / 增购' : '发起签约' }}
        </button>
      </view>
    </template>
  </view>
</template>
<script setup>
import { computed, ref } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
import { useSessionStore } from '../../stores/session.js'
import { internalApi, feedback, openInternal } from '../../api/internal.js'
const session = useSessionStore()
const id = ref(''),
  options = ref(null),
  lead = ref(null),
  editing = ref(false),
  error = ref(''),
  busy = ref(false),
  form = ref({})
const reminding = ref(false),
  day = ref(''),
  time = ref('10:00'),
  description = ref(''),
  suggestion = ref('')
const intents = ['高意向', '中意向', '低意向']
const sourceIndex = computed(() => options.value?.sources.findIndex((s) => s.id == form.value.channelId))
const source = computed(() => options.value?.sources[sourceIndex.value]?.name)
let version = 0,
  forOrder = false,
  initialAction = ''
onLoad((p) => {
  id.value = p.id || ''
  forOrder = !!p.forOrder
  initialAction = p.action
  editing.value = !id.value
  if (!id.value) uni.setNavigationBarTitle({ title: '新增客资' })
})
onShow(refresh)
async function refresh() {
  error.value = ''
  const v = ++version
  try {
    const data = await internalApi('options')
    const row = id.value ? (await internalApi('leads', { customerId: id.value })).rows[0] : null
    if (v !== version) return
    if (id.value && !row) throw new Error('客资不存在或已转交')
    options.value = data
    lead.value = row
    suggestion.value = ''
    if (row && initialAction === 'remind') {
      reminding.value = true
      description.value = row.description || ''
    }
    if (row && initialAction === 'advice') advice()
    initialAction = ''
  } catch (e) {
    if (v === version) error.value = e.message
  }
}
function edit() {
  const { name, tel, centerName, channelId, notes } = lead.value
  form.value = { name, tel: tel || '', centerName, channelId, notes: notes || '' }
  editing.value = true
}
function call() {
  uni.makePhoneCall({ phoneNumber: lead.value.tel })
}
async function save() {
  const f = form.value
  if (!f.name?.trim() || !f.centerName?.trim() || !source.value) return feedback('请填写姓名、来源和月子中心')
  if (f.tel && !/^1[3-9]\d{9}$/.test(f.tel)) return feedback('请填写正确手机号')
  if (busy.value) return
  busy.value = true
  try {
    const cid = await internalApi('leads' + (id.value ? '/' + id.value : ''), f, 'POST')
    if (!id.value) {
      if (forOrder) uni.redirectTo({ url: '/sub-pages/internal/order?customerId=' + cid })
      else uni.navigateBack()
    } else {
      editing.value = false
      await refresh()
    }
  } catch (e) {
    feedback(e)
  } finally {
    busy.value = false
  }
}
async function change(action, data) {
  if (busy.value) return
  busy.value = true
  try {
    await internalApi('leads/' + id.value + '/' + action, data, 'POST')
    reminding.value = false
    await refresh()
  } catch (e) {
    feedback(e)
  } finally {
    busy.value = false
  }
}
async function assign(e) {
  const person = options.value.sales[e.detail.value]
  if (
    (
      await uni.showModal({
        title: '确认负责人',
        content: '将此客资及待办交给 ' + person.name + '？历史业绩保持不变。',
      })
    ).confirm
  )
    change('state', { salesId: person.id })
}
function remind() {
  if (!day.value || !description.value.trim()) return feedback('请填写日期和待办事项')
  change('reminder', { due: day.value + ' ' + time.value + ':00', description: description.value })
}
async function advice() {
  if (busy.value) return
  busy.value = true
  suggestion.value = '正在分析最近跟进…'
  try {
    suggestion.value = (await internalApi('leads/' + id.value + '/advice', {}, 'POST')).text
  } catch (e) {
    suggestion.value = e.message
  } finally {
    busy.value = false
  }
}
</script>
<style scoped src="../../styles/internal.css"></style>

<style lang="scss" scoped>
@import '../../styles/customer-form.scss';
@import '../../styles/customer-detail.scss';
.main {
  font-size: 28rpx;
  color: #374151;
}
.info-card,
.log-card {
  padding-bottom: 28rpx;
}
.log-card {
  padding-top: 28rpx;
}
.form-input {
  min-width: 0;
  word-break: break-all;
}
.reminder {
  padding: 18rpx;
  margin: 16rpx 0;
  background: #eff6ff;
  border-radius: 12rpx;
}
</style>
