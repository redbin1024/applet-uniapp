<template>
  <view class="lead-page">
    <view v-if="error" class="empty" @tap="refresh">{{ error }} · 点击重试</view>
    <view v-else-if="!options" class="empty">正在读取客资…</view>

    <template v-else-if="editing">
      <view class="panel">
        <view class="heading">基本信息</view>
        <view class="field-row">
          <text class="label required">客户姓名</text>
          <input v-model="form.name" :disabled="busy" class="value" maxlength="100" placeholder="请输入姓名" />
        </view>
        <view class="field-row">
          <text class="label">联系方式</text>
          <input v-model="form.tel" :disabled="busy" class="value" maxlength="11" type="number" placeholder="请输入手机号" />
        </view>
        <view class="field-row">
          <text class="label required">月子中心</text>
          <input v-model="form.centerName" :disabled="busy" class="value" maxlength="100" placeholder="请输入月子中心名称" />
        </view>
      </view>
      <view class="panel">
        <view class="row">
          <text class="heading">线索信息</text>
          <view v-if="session.canManageChannels && options.sources.length" class="action" @tap="configureChannels">
            渠道配置<view class="chevron" />
          </view>
        </view>
        <view class="field-row">
          <text class="label required">线索来源</text>
          <picker
            v-if="options.sources.length"
            class="value"
            :disabled="busy"
            :range="options.sources"
            range-key="name"
            :value="Math.max(0, sourceIndex)"
            @change="form.channelId = options.sources[$event.detail.value].id"
          >
            <view class="picker-label" :class="{ muted: !source }">
              {{ source || '请选择渠道' }}<view class="chevron" />
            </view>
          </picker>
          <view v-else-if="session.canManageChannels" class="value">
            <view class="picker-label action" @tap="configureChannels">＋ 新增渠道</view>
          </view>
          <text v-else class="value small">暂无渠道，请联系管理员添加</text>
        </view>
        <view class="label intent-label">意向等级</view>
        <view class="intent-options">
          <view
            v-for="level in intents"
            :key="level"
            class="intent-option"
            :class="[intentClass(level), { selected: form.intent === level }]"
            role="radio"
            :aria-checked="form.intent === level"
            :aria-disabled="busy"
            @tap="!busy && (form.intent = level)"
          >
            <view class="radio-mark" />
            {{ level }}
          </view>
        </view>
      </view>
      <view class="panel">
        <view class="row">
          <text class="heading">备注</text>
          <text class="small">{{ form.notes.length }}/255</text>
        </view>
        <textarea
          class="notes"
          v-model="form.notes"
          :disabled="busy"
          maxlength="255"
          placeholder="选填，备注不会计入跟进"
          :cursor-spacing="100"
        />
      </view>
      <view class="footer">
        <button v-if="id" class="secondary" :disabled="busy" @tap="cancelEdit">取消</button>
        <button class="primary" :loading="busy" :disabled="busy" @tap="save">
          {{ id ? '保存修改' : '保存客资' }}
        </button>
      </view>
    </template>

    <template v-else-if="lead">
      <view class="panel contact">
        <view class="row">
          <view class="avatar">{{ initial }}</view>
          <view class="grow">
            <view class="name">{{ lead.name }}</view>
            <view class="center">{{ lead.centerName }}</view>
          </view>
          <picker :range="intents" :value="intentIndex" :disabled="busy" @change="changeIntent">
            <view class="intent-badge" :class="intentClass(lead.intent)">
              {{ lead.intent || '设置意向' }}<view class="chevron down" />
            </view>
          </picker>
        </view>
        <view v-if="lead.tel" class="row phone-row" @tap="call">
          <text class="phone">{{ lead.tel }}</text>
          <view class="call"><view class="icon-svg icon phone-icon" />拨打电话</view>
        </view>
        <view v-else class="row phone-row">
          <text class="muted">暂未填写联系方式</text>
          <text class="action" @tap="edit">补充电话</text>
        </view>
      </view>

      <view class="panel">
        <view class="row section-head">
          <text class="heading">客资信息</text>
          <view class="action" @tap="edit"><view class="icon-svg icon edit-icon" />编辑</view>
        </view>
        <view class="detail-row">
          <text class="label">线索来源</text>
          <text class="value">{{ lead.source }}</text>
        </view>
        <view class="detail-row">
          <text class="label">业务负责人</text>
          <text class="value">{{ lead.salesName || '未分配' }}</text>
          <picker
            v-if="session.role !== 'SALES' && options.sales.length"
            :range="options.sales"
            range-key="name"
            :value="salesIndex"
            @change="assign"
          >
            <view class="action">{{ lead.salesId ? '转交' : '分配' }}<view class="chevron" /></view>
          </picker>
          <text v-else-if="session.role !== 'SALES'" class="small">暂无可选销售</text>
        </view>
        <view class="detail-row">
          <text class="label">有效状态</text>
          <view class="value status" :class="{ valid: Number(lead.valid) }">
            {{ Number(lead.valid) ? '有效' : '无效' }}
          </view>
          <text class="action" @tap="toggleValid">{{ Number(lead.valid) ? '标为无效' : '恢复有效' }}</text>
        </view>
        <view class="detail-row">
          <text class="label">签约状态</text>
          <text class="value">{{ Number(lead.contracted) ? '已签约' : '未签约' }}</text>
          <view class="action" @tap="openInternal('orders', { customerId: id, caption: lead.centerName + ' · 签约订单' })">
            查看订单<view class="chevron" />
          </view>
        </view>
        <view class="detail-row">
          <text class="label">录入时间</text>
          <text class="value">{{ lead.entered }}</text>
        </view>
        <view class="detail-row note-row">
          <text class="label">备注</text>
          <text class="value" :class="{ muted: !lead.notes }">{{ lead.notes || '暂无备注' }}</text>
        </view>
      </view>

      <view class="panel">
        <view class="row section-head">
          <text class="heading">跟进与提醒</text>
          <view class="action" @tap="toggleReminder">
            <view class="icon-svg icon bell-icon" />{{ reminding ? '收起' : lead.due ? '修改提醒' : '设置提醒' }}
          </view>
        </view>
        <view class="detail-row">
          <text class="label">最近跟进</text>
          <text class="value" :class="{ muted: !lead.lastFollow }">{{ lead.lastFollow || '暂无跟进记录' }}</text>
        </view>
        <view v-if="lead.due && !reminding" class="row reminder-card">
          <view class="grow">
            <view class="due">{{ lead.due }}</view>
            <view>{{ lead.description }}</view>
          </view>
          <text class="action" @tap="change('done', {})">完成</text>
        </view>
        <view v-if="reminding" class="reminder-card">
          <view class="row">
            <picker class="grow" mode="date" :start="options.today" :value="day" @change="day = $event.detail.value">
              <view class="picker-label">{{ day || '提醒日期' }}<view class="chevron down" /></view>
            </picker>
            <picker class="grow" mode="time" :value="time" @change="time = $event.detail.value">
              <view class="picker-label">{{ time }}<view class="chevron down" /></view>
            </picker>
          </view>
          <input class="reminder-input" v-model="description" maxlength="255" placeholder="填写待办事项" />
          <view class="action" @tap="remind">保存提醒</view>
        </view>
        <view class="advice">
          <view class="row" @tap="advice">
            <view class="action"><view class="icon-svg icon icon-sparkles" />AI 综合建议</view>
            <view class="action">{{ suggestion ? '重新分析' : '查看建议' }}<view class="chevron" /></view>
          </view>
          <view v-if="suggestion" class="suggestion">{{ suggestion }}</view>
        </view>
      </view>
      <view class="footer">
        <navigator class="secondary" :url="'/sub-pages/sales-section-sub/salesSection/followUp/index?customerId=' + id">
          {{ session.isSalesAdmin ? '跟进历史' : '写跟进 / 历史' }}
        </navigator>
        <button class="primary" @tap="openInternal('order', { customerId: id })">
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
import { intentLevels, leadForm, saveLead } from './leadForm.js'

const session = useSessionStore()
const id = ref('')
const options = ref(null)
const lead = ref(null)
const editing = ref(false)
const error = ref('')
const busy = ref(false)
const form = ref(leadForm())
const reminding = ref(false)
const day = ref('')
const time = ref('10:00')
const description = ref('')
const suggestion = ref('')
const intents = computed(() => options.value?.intentLevels || intentLevels)
const intentIndex = computed(() => Math.max(0, intents.value.indexOf(lead.value?.intent)))
const initial = computed(() => Array.from(lead.value?.name || '客')[0].toUpperCase())
const salesIndex = computed(() => Math.max(0, options.value.sales.findIndex((s) => s.id == lead.value.salesId)))
const sourceIndex = computed(() => options.value?.sources.findIndex((s) => s.id == form.value.channelId))
const source = computed(() => options.value?.sources[sourceIndex.value]?.name)

let version = 0
let forOrder = false
let initialAction = ''
let originalIntent
let savedId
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
    if (row && initialAction === 'remind') toggleReminder()
    if (row && initialAction === 'advice') advice()
    initialAction = ''
  } catch (e) {
    if (v === version) error.value = e.message
  }
}
function intentClass(level) {
  return { 高意向: 'high', 中意向: 'medium', 低意向: 'low' }[level] || ''
}
function changeIntent(event) {
  const intent = intents.value[event.detail.value]
  if (intent && intent !== lead.value.intent) change('state', { intent })
}
function configureChannels() {
  if (busy.value || !session.canManageChannels) return
  uni.navigateTo({
    url: '/sub-pages/internal/settings?pick=1',
    events: {
      channelSelected(id) {
        form.value.channelId = id
      },
    },
  })
}
function edit() {
  form.value = leadForm(lead.value)
  originalIntent = form.value.intent
  editing.value = true
  uni.setNavigationBarTitle({ title: '编辑客资' })
}
function cancelEdit() {
  editing.value = false
  uni.setNavigationBarTitle({ title: '客资详情' })
}
function call() {
  uni.makePhoneCall({ phoneNumber: lead.value.tel })
}
async function save() {
  const f = form.value
  if (!options.value.sources.length) {
    return feedback(session.canManageChannels ? '请先新增渠道' : '请联系管理员添加渠道')
  }
  if (!f.name.trim() || !f.centerName.trim() || !source.value) return feedback('请填写姓名、来源和月子中心')
  if (f.tel && !/^1[3-9]\d{9}$/.test(f.tel)) return feedback('请填写正确手机号')
  if (busy.value) return
  busy.value = true
  try {
    const { customerId, intentError } = await saveLead(internalApi, {
      id: id.value || savedId,
      form: f,
      originalIntent,
      options: options.value,
    })
    // 即使保存后跳转失败，重试也只更新这条已建档的客资。
    savedId = customerId
    if (intentError) {
      // 旧接口超时不能确定意向是否已写入，重试时始终发送当前选择。
      originalIntent = undefined
      if (id.value) await refresh()
      return feedback('资料已保存，意向更新失败，请重试')
    }
    if (id.value) {
      cancelEdit()
      await refresh()
    } else {
      originalIntent = f.intent
      try {
        if (forOrder) {
          await uni.redirectTo({ url: '/sub-pages/internal/order?customerId=' + customerId })
        } else {
          await uni.navigateBack()
        }
      } catch {
        feedback('客资已保存，页面跳转失败')
      }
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
    if (action !== 'state') reminding.value = false
    await refresh()
  } catch (e) {
    feedback(e)
  } finally {
    busy.value = false
  }
}
async function toggleValid() {
  const valid = !Number(lead.value.valid)
  if (!valid && !(await uni.showModal({ title: '标为无效', content: '确定将这条客资标为无效？' })).confirm) return
  change('state', { valid })
}
async function assign(e) {
  const person = options.value.sales[e.detail.value]
  if (!person || person.id == lead.value.salesId) return
  const result = await uni.showModal({
    title: '确认负责人',
    content: '将此客资及待办交给 ' + person.name + '？历史业绩保持不变。',
  })
  if (result.confirm) change('state', { salesId: person.id })
}
function toggleReminder() {
  reminding.value = !reminding.value
  if (!reminding.value) return
  const { due, description: note } = lead.value
  day.value = due?.slice(0, 10) || ''
  time.value = due?.slice(11, 16) || '10:00'
  description.value = note || ''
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
<style scoped src="./lead.css"></style>
