<template>
  <view class="screen">
    <view v-if="error" class="empty" @tap="refresh">{{ error }} · 点击重试</view>
    <view v-else-if="!options" class="empty">正在读取客资…</view>
    <view v-else-if="editing" class="panel">
      <view class="title">{{ id ? '编辑' : '新增' }}客资</view>
      <view class="field">
        客户姓名 *
        <input v-model="form.name" maxlength="100" placeholder="请输入姓名或称呼" />
      </view>
      <view class="field">
        手机号
        <input v-model="form.tel" maxlength="11" type="number" placeholder="选填，便于联系和查重" />
      </view>
      <view class="field">
        线索来源 *
        <picker
          :range="options.sources"
          range-key="name"
          @change="form.channelId = options.sources[$event.detail.value].id"
        >
          <view class="select">{{ source || '选择来源' }}　⌄</view>
        </picker>
      </view>
      <view class="field">
        月子中心名称 *
        <input v-model="form.centerName" maxlength="100" placeholder="请输入月子中心名称" />
      </view>
      <view class="field">
        备注
        <textarea v-model="form.notes" maxlength="255" placeholder="选填，备注不会计入跟进" />
      </view>
      <button class="btn save" :loading="busy" @tap="save">保存客资</button>
      <view v-if="id" class="empty" @tap="editing = false">放弃修改</view>
    </view>
    <template v-else-if="lead">
      <view class="panel">
        <view class="row">
          <text class="title">{{ lead.centerName }}</text>
          <text class="link" @tap="edit">编辑</text>
        </view>
        <view class="field">
          {{ lead.name }}　
          <text v-if="lead.tel" class="link" @tap="call">{{ lead.tel }} ↗</text>
        </view>
        <view class="small">{{ lead.source }} · {{ lead.entered }} 录入</view>
        <view class="line">{{ lead.notes || '暂无备注' }}</view>
      </view>
      <view class="panel">
        <view class="row">
          <text>负责人 · {{ lead.salesName }}</text>
          <picker v-if="session.role !== 'SALES'" :range="options.sales" range-key="name" @change="assign">
            <text class="chip">{{ lead.salesId ? '转交' : '分配' }}</text>
          </picker>
        </view>
        <view class="wrap line">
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
      <view class="panel">
        <view class="row">
          <text class="title">跟进与提醒</text>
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
          <input v-model="description" maxlength="255" placeholder="填写待办事项" />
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
      <button class="btn save" @tap="openInternal('order', { customerId: id })">
        {{ Number(lead.contracted) ? '续签 / 增购' : '发起签约' }}
      </button>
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
const source = computed(() => options.value?.sources.find((s) => s.id == form.value.channelId)?.name)
let version = 0,
  forOrder = false
onLoad((p) => {
  id.value = p.id || ''
  forOrder = !!p.forOrder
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
