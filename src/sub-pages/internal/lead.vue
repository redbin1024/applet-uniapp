<template>
  <page-meta :page-style="followUpPanelVisible ? 'overflow: hidden;' : 'overflow: auto;'" />
  <view class="lead-page">
    <view v-if="id === '' && !session.canEditInternalLeads" class="empty">管理员仅可查看客资</view>
    <view v-else-if="error" class="empty" @tap="refresh">{{ error }} · 点击重试</view>
    <view v-else-if="!ready && !lead" class="panel contact loading-contact">
      <view class="row">
        <view class="avatar"></view>
        <view class="grow">
          <view class="loading-line"></view>
          <view class="loading-line secondary-line"></view>
        </view>
      </view>
      <view class="row phone-row small">正在读取客资…</view>
    </view>

    <template v-else>
      <template v-if="editing && session.canEditInternalLeads">
        <view class="panel">
          <view class="row">
            <text class="heading">基本信息</text>
            <text class="small"><text class="required-mark">*</text> 为必填项</text>
          </view>
          <view class="field-row">
            <text class="label">客户姓名<text class="required-mark">*</text></text>
            <input v-model="form.name" :disabled="busy" class="value" maxlength="100" placeholder="请输入姓名" />
          </view>
          <view class="field-row">
            <text class="label">联系方式</text>
            <input v-model="form.tel" :disabled="busy" class="value" maxlength="11" type="number" placeholder="请输入手机号" />
          </view>
          <view class="field-row">
            <text class="label">月子中心<text class="required-mark">*</text></text>
            <input v-model="form.centerName" :disabled="busy" class="value" maxlength="100" placeholder="请输入月子中心名称" />
          </view>
          <view class="field-row">
            <text class="label">省市区</text>
            <picker class="value" mode="region" :value="region" :disabled="busy" @change="setRegion($event.detail.value)">
              <view class="picker-label" :class="{ muted: !region.length }">
                {{ region.join(' ') || '选填，请选择' }}<view class="chevron" />
              </view>
            </picker>
            <text v-if="region.length && !busy" class="action" @tap="setRegion([])">清空</text>
          </view>
        </view>
        <view class="panel">
          <view class="heading">线索信息</view>
          <view class="field-row">
            <text class="label">线索来源<text class="required-mark">*</text></text>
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
            <text v-else class="value small">暂无渠道，请联系管理员添加</text>
          </view>
          <view class="field-row">
            <text class="label">内部来源</text>
            <picker
              v-if="personField.editable"
              class="value"
              :disabled="busy"
              :range="internalSources"
              :value="Math.max(0, internalSources.indexOf(form.sourcePerson))"
              @change="form.sourcePerson = internalSources[$event.detail.value]"
            >
              <view class="picker-label" :class="{ muted: !form.sourcePerson }">
                {{ form.sourcePerson || '选填，请选择' }}<view class="chevron" />
              </view>
            </picker>
            <template v-else-if="personField.changed">
              <text class="value">{{ form.sourcePerson || '已清空' }}（未保存）</text>
              <text v-if="!busy" class="action" @tap="form.sourcePerson = originalSourcePerson">撤销修改</text>
            </template>
            <text v-else class="value small">{{ form.sourcePerson ? form.sourcePerson + '（只读）' : '暂不可填写' }}</text>
            <text v-if="personField.editable && form.sourcePerson && !busy" class="action" @tap="form.sourcePerson = ''">清空</text>
          </view>
          <view v-if="!personField.editable && personField.changed" class="small">
            当前服务无法保存内部来源，撤销此项修改后可保存其他信息。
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
            <text class="heading">客户方向<text class="required-mark">*</text></text>
            <text class="small">可多选</text>
          </view>
          <checkbox-group class="row choices" @change="form.directions = $event.detail.value">
            <label v-for="item in directions" :key="item" class="choice">
              <checkbox :value="item" :checked="form.directions.includes(item)" :disabled="busy" color="#2563eb" />
              {{ item }}
            </label>
          </checkbox-group>
          <view class="row">
            <text class="heading">基本情况备注<text class="required-mark">*</text></text>
            <text class="small">{{ form.basicNotes.length }}/1000</text>
          </view>
          <textarea
            class="notes"
            v-model="form.basicNotes"
            :disabled="busy"
            maxlength="1000"
            placeholder="请填写客户的基本情况和需求"
            :cursor-spacing="100"
          />
        </view>
      </template>
      <template v-else-if="lead">
        <view class="panel contact">
          <view class="row">
            <view class="avatar">{{ initial }}</view>
            <view class="grow">
              <view class="name">{{ lead.name }}<text class="required-mark">*</text></view>
              <view class="center">{{ lead.centerName }}<text class="required-mark">*</text></view>
            </view>
            <view v-if="!ready || !session.canEditInternalLeads" class="intent-badge" :class="intentClass(lead.intent)">
              {{ lead.intent || '意向未填' }}
            </view>
            <picker v-else :range="intents" :value="intentIndex" :disabled="busy" @change="changeIntent">
              <view class="intent-badge" :class="intentClass(lead.intent)">
                {{ lead.intent || '设置意向' }}<view class="chevron down" />
              </view>
            </picker>
          </view>
          <view v-if="lead.tel" class="row phone-row" @tap="ready && callLead(lead)">
            <text class="phone">{{ lead.tel }}</text>
            <view v-if="ready" class="call"><view class="icon-svg icon phone-icon" />拨打电话</view>
          </view>
          <view v-else class="row phone-row">
            <text class="muted">暂未填写联系方式</text>
            <text v-if="ready && session.canEditInternalLeads" class="action" @tap="edit()">补充电话</text>
          </view>
          <view v-if="session.canViewTrajectory" class="row line">
            <text class="label">最近操作时间</text>
            <text class="value">{{ lead.lastOperationTime || '暂无操作记录' }}</text>
          </view>
        </view>

        <view v-if="ready" class="panel">
          <view class="row section-head">
            <text class="heading">客资信息</text>
            <text class="small"><text class="required-mark">*</text> 为必填项</text>
          </view>
          <view class="detail-row">
            <text class="label">省市区</text>
            <text class="value">{{ region.join(' ') || '未填写' }}</text>
          </view>
          <view class="detail-row">
            <text class="label">线索来源<text class="required-mark">*</text></text>
            <text class="value">{{ lead.source }}</text>
          </view>
          <view class="detail-row">
            <text class="label">内部来源</text>
            <text class="value">{{ lead.sourcePerson || '未填写' }}</text>
          </view>
          <view class="detail-row">
            <text class="label">业务负责人</text>
            <text class="value">{{ lead.salesName || '未分配' }}</text>
            <picker
              v-if="session.role === 'SALES_MANAGER' && options.sales.length"
              :range="options.sales"
              range-key="name"
              :value="salesIndex"
              @change="assign"
            >
              <view class="action">{{ lead.salesId ? '转交' : '分配' }}<view class="chevron" /></view>
            </picker>
            <text v-else-if="session.role === 'SALES_MANAGER'" class="small">暂无可选销售</text>
          </view>
          <view class="detail-row">
            <text class="label">有效状态</text>
            <view class="value status" :class="{ valid: Number(lead.valid) }">
              {{ Number(lead.valid) ? '有效' : '无效' }}
            </view>
            <text v-if="session.canEditInternalLeads" class="action" @tap="toggleValid">
              {{ Number(lead.valid) ? '标为无效' : '恢复有效' }}
            </text>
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
          <view class="detail-row">
            <text class="label">客户方向<text class="required-mark">*</text></text>
            <text class="value">{{ lead.directions.join('、') || '未填写' }}</text>
          </view>
          <view class="line">
            <text class="label">基本情况备注<text class="required-mark">*</text></text>
            <view class="note-content">{{ lead.basicNotes || '未填写' }}</view>
          </view>
          <view v-if="lead.notes" class="line">
            <text class="label">其他备注</text>
            <view class="note-content">{{ lead.notes }}</view>
          </view>
        </view>
      </template>

      <view v-if="ready && answers" id="business-questions" class="panel">
        <view class="row">
          <text class="heading">业务沟通</text>
          <text v-if="session.canEditInternalLeads" class="small">选“是”后需填写备注</text>
        </view>
        <view v-for="item in businesses" :key="item.discussed" class="discussion" :class="{ 'read-only': !session.canEditInternalLeads }">
          <view class="row">
            <text class="label">{{ item.label }}是否沟通<text class="required-mark">*</text></text>
            <radio-group
              v-if="session.canEditInternalLeads"
              class="row"
              @change="chooseAnswer(item, $event.detail.value)"
            >
              <label class="choice">
                <radio value="yes" :checked="answers[item.discussed] === true" :disabled="busy" color="#2563eb" />是
              </label>
              <label class="choice">
                <radio value="no" :checked="answers[item.discussed] === false" :disabled="busy" color="#2563eb" />否
              </label>
            </radio-group>
            <text v-else class="value" :class="{ muted: answers[item.discussed] == null }">
              {{ answers[item.discussed] == null ? '未选择' : answers[item.discussed] ? '是' : '否' }}
            </text>
          </view>
          <view v-if="answers[item.discussed] === true">
            <view class="row">
              <text class="label">{{ item.label }}沟通备注<text class="required-mark">*</text></text>
              <text v-if="editing" class="small">{{ form[item.remark].length }}/500</text>
            </view>
            <textarea
              v-if="editing"
              class="notes"
              v-model="form[item.remark]"
              :disabled="busy"
              maxlength="500"
              :placeholder="'请填写' + item.label + '的沟通情况'"
              :cursor-spacing="100"
            />
            <view v-else class="note-content">{{ lead[item.remark] || '未填写' }}</view>
          </view>
        </view>
      </view>

      <template v-if="editing && session.canEditInternalLeads">
        <view class="panel">
          <view class="row">
            <text class="heading">其他备注</text>
            <text class="small">{{ form.notes.length }}/255</text>
          </view>
          <textarea
            class="notes"
            v-model="form.notes"
            :disabled="busy"
            maxlength="255"
            placeholder="选填，可补充其他信息"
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
      <template v-else-if="lead && ready">
        <view class="panel">
          <view class="row section-head">
            <text class="heading">跟进与提醒</text>
            <view v-if="session.canEditInternalLeads" class="action" @tap="toggleReminder">
              <view class="icon-svg icon bell-icon" />{{ reminding ? '收起' : lead.due ? '修改提醒' : '设置提醒' }}
            </view>
          </view>
          <view v-if="lead.due && !reminding" class="row reminder-card">
            <view class="grow">
              <view class="due">{{ lead.due }}</view>
              <view>{{ lead.description }}</view>
            </view>
            <text v-if="session.canEditInternalLeads" class="action" @tap="change('done', {})">完成</text>
          </view>
          <view v-if="reminding && session.canEditInternalLeads" class="reminder-card">
            <view class="label">提醒时间<text class="required-mark">*</text></view>
            <view class="row">
              <picker class="grow" mode="date" :start="options.today" :value="day" @change="day = $event.detail.value">
                <view class="picker-label">{{ day || '提醒日期' }}<view class="chevron down" /></view>
              </picker>
              <picker class="grow" mode="time" :value="time" @change="time = $event.detail.value">
                <view class="picker-label">{{ time }}<view class="chevron down" /></view>
              </picker>
            </view>
            <view class="label">待办事项<text class="required-mark">*</text></view>
            <input class="reminder-input" v-model="description" maxlength="255" placeholder="填写待办事项" />
            <view class="action" @tap="remind">保存提醒</view>
          </view>
          <view v-if="historyRows.length" class="row history-toggle" role="button" @tap="expanded = !expanded">
            <text>跟进详情（{{ historyCount }} 条）</text>
            <view class="action">
              {{ expanded ? '收起' : '展开' }}<view class="chevron" :class="expanded ? 'up' : 'down'" />
            </view>
          </view>
          <view v-if="!expanded && historyRows.length" class="row detail-row" @tap="expanded = true">
            <text class="label">最近跟进</text>
            <text>{{ historyTime(historyRows[0].displayDate) }}</text>
          </view>
          <template v-else>
            <view class="history-list" v-if="historyRows.length">
              <view v-for="(item, index) in historyRows" :key="index" class="history-entry">
                <view class="row history-meta">
                  <text>{{ historyTime(item.displayDate) }}</text>
                  <text>{{ item.author }}</text>
                </view>
                <view class="note-content">{{ item.displayNotes || item.issueSummary || '未填写跟进内容' }}</view>
                <button
                  v-if="session.canUseFollowUpAi && item.displayNotes"
                  class="analyze-follow"
                  @tap.stop="analyzeRecord(item, index)"
                >
                  <view class="icon-svg icon icon-sparkles" />分析跟进
                </button>
              </view>
            </view>
            <view v-if="historyError" class="history-status" @tap="loadHistory">
              {{ historyError.message || '跟进记录加载失败' }} · 点击重试
            </view>
            <view v-else-if="historyLoading || historyCount == null" class="history-status">正在读取跟进记录…</view>
            <view v-else-if="!historyRows.length" class="history-status">暂无跟进记录</view>
            <view v-else-if="moreHistory" class="action" @tap="loadHistory">
              查看更早跟进（剩余 {{ historyCount - historyRows.length }} 条）<view class="chevron down" />
            </view>
          </template>
          <view class="advice">
            <view class="row" @tap="advice">
              <view class="action"><view class="icon-svg icon icon-sparkles" />AI 综合建议</view>
              <view class="action">{{ suggestion ? '重新分析' : '查看建议' }}<view class="chevron" /></view>
            </view>
            <view v-if="suggestion" class="suggestion">{{ suggestion }}</view>
          </view>
        </view>
        <view class="footer" :class="{ 'sales-footer': session.canEditInternalLeads }">
          <button v-if="session.canEditInternalLeads" class="secondary" :disabled="busy" @tap="edit()">修改客资</button>
          <navigator
            :class="!session.canEditInternalLeads ? 'primary' : 'secondary'"
            :url="historyUrl"
          >
            {{ !session.canEditInternalLeads || session.followUpHistoryOnly ? '跟进历史' : '写跟进 / 历史' }}
          </navigator>
          <button v-if="session.canEditInternalLeads" class="primary" @tap="openInternal('order', { customerId: id })">
            {{ Number(lead.contracted) ? '续签 / 增购' : '发起签约' }}
          </button>
        </view>
      </template>
    </template>
    <AiAdvicePanel
      id="record-analysis"
      :show="followUpPanelVisible"
      :status="followUpReport.status"
      :follow-up-report="followUpReport"
      title="跟进 AI 分析"
      :refreshable="true"
      :context="analysisContext"
      @retry="refreshFollowUpAnalysis"
      @refresh="refreshFollowUpAnalysis"
      @close="closeFollowUpPanel"
    />
    <page-container
      :show="followUpPanelVisible"
      :duration="100"
      :overlay="false"
      position="bottom"
      :close-on-slide-down="false"
      custom-style="height: 0; min-height: 0; overflow: hidden; background: transparent; pointer-events: none;"
      @beforeleave="onFollowUpBackClose"
      @afterleave="onFollowUpAfterLeave"
    />
  </view>
</template>
<script setup>
import { computed, getCurrentInstance, nextTick, ref } from 'vue'
import { onLoad, onShow, onHide, onUnload } from '@dcloudio/uni-app'
import { useSessionStore } from '../../stores/session.js'
import { usePagination } from '../../composables/usePagination.js'
import { useFollowUpAiAdvice } from '../../composables/useFollowUpAiAdvice.js'
import AiAdvicePanel from '../../ui/AiAdvicePanel.vue'
import { internalApi, feedback, openInternal, callLead, fetchInternalFollowUps, getLeadRevision } from '../../api/internal.js'
import { businesses, directions, intentLevels, internalSources, leadForm, saveLead, sourcePersonField } from './leadForm.js'

const session = useSessionStore()
const { token, tenantId } = session
const instance = getCurrentInstance()
const id = ref(null)
const options = ref(null)
const ready = computed(() => !!options.value)
const lead = ref(null)
const expanded = ref(true)
const {
  items: historyRows, totalCount: historyCount, loading: historyLoading,
  error: historyError, hasMore: moreHistory, loadMore: loadHistory, refresh: refreshHistory,
} = usePagination(page => fetchInternalFollowUps(id.value, page))
const {
  followUpPanelVisible, followUpReport, analysisContext, openFollowUpAnalysis,
  refreshFollowUpAnalysis, closeFollowUpPanel, abortFollowUpAnalysis,
  onFollowUpBackClose, onFollowUpAfterLeave,
} = useFollowUpAiAdvice(() => id.value)
const historyUrl = computed(() => '/sub-pages/sales-section-sub/salesSection/followUp/index?customerId=' + id.value)
const editing = ref(false)
const error = ref('')
const busy = ref(false)
const form = ref(leadForm())
const originalSourcePerson = ref('')
const personField = computed(() => sourcePersonField(options.value, form.value.sourcePerson, originalSourcePerson.value))
const answers = computed(() => editing.value && session.canEditInternalLeads ? form.value : lead.value)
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
const region = computed(() => {
  const data = editing.value ? form.value : lead.value
  return [data?.province, data?.city, data?.district].filter(Boolean)
})

let version = 0
let historyRevision = -1
let forOrder = false
let initialAction = ''
let originalIntent
let savedId
onLoad((p) => {
  id.value = p.id || ''
  forOrder = !!p.forOrder
  initialAction = p.action
  editing.value = !id.value && session.canEditInternalLeads
  if (editing.value) uni.setNavigationBarTitle({ title: '新增客资' })
  if (id.value && !initialAction) {
    // 只预览列表中展示过的联系信息，等接口确认最新资料后再开放操作。
    instance.proxy.getOpenerEventChannel?.()?.once?.('leadPreview', row => {
      if (lead.value || error.value || String(row.customerId) !== String(id.value)) return
      lead.value = row
    })
  }
})
onShow(refresh)
onHide(() => {
  if (followUpPanelVisible.value) closeFollowUpPanel()
})
onUnload(() => {
  version++
  abortFollowUpAnalysis()
})
async function refresh() {
  if (session.token !== token || session.tenantId !== tenantId) return uni.reLaunch({ url: '/pages/freshIndex/index' })
  if (!id.value && !session.canEditInternalLeads) return
  error.value = ''
  const v = ++version
  const revision = getLeadRevision()
  try {
    const [data, result] = await Promise.all([
      internalApi('options'),
      id.value ? internalApi('leads', { customerId: id.value }) : null,
    ])
    if (v !== version) return
    const row = result?.rows[0]
    if (id.value && !row) throw new Error('客资不存在或已转交')
    const historyChanged = historyRevision !== revision || historyCount.value == null || lead.value?.lastFollow !== row?.lastFollow
    options.value = data
    lead.value = row ? { ...row, ...leadForm(row) } : null
    if (row && historyChanged) {
      historyRevision = revision
      refreshHistory()
    }
    suggestion.value = ''
    if (row && initialAction === 'edit') edit()
    if (row && initialAction === 'remind') toggleReminder()
    if (row && initialAction === 'advice') advice()
    initialAction = ''
  } catch (e) {
    if (v === version) error.value = e.message
  }
}
// 导入时只有日期的跟进使用零点占位，详情中只展示日期。
function historyTime(value) {
  return value.replace(/[ T]00:00:00(?:\.0+)?$/, '')
}
function analyzeRecord(item, index) {
  if (followUpPanelVisible.value || !session.canUseFollowUpAi || !item.notes) return
  openFollowUpAnalysis({
    content: item.notes,
    issueSummary: item.issueSummary,
    context: [historyTime(item.displayDate), '第' + (historyCount.value - index) + '次跟进'].filter(Boolean).join(' · '),
  })
}
function intentClass(level) {
  return { 高意向: 'high', 中意向: 'medium', 低意向: 'low' }[level] || ''
}
function changeIntent(event) {
  const intent = intents.value[event.detail.value]
  if (intent && intent !== lead.value.intent) change('state', { intent })
}
function setRegion([province = '', city = '', district = '']) {
  Object.assign(form.value, { province, city, district })
}
function edit(focusBusiness = false) {
  if (!session.canEditInternalLeads || busy.value || !lead.value) return
  form.value = leadForm(lead.value)
  originalIntent = form.value.intent
  originalSourcePerson.value = form.value.sourcePerson
  editing.value = true
  uni.setNavigationBarTitle({ title: '编辑客资' })
  nextTick(() => {
    const target = focusBusiness ? { selector: '#business-questions' } : { scrollTop: 0 }
    uni.pageScrollTo({ ...target, duration: 0 })
  })
}
function chooseAnswer(item, answer) {
  if (busy.value || !session.canEditInternalLeads || !['yes', 'no'].includes(answer)) return
  if (!editing.value) edit(true)
  form.value[item.discussed] = answer === 'yes'
}
function cancelEdit() {
  editing.value = false
  uni.setNavigationBarTitle({ title: '客资详情' })
}
async function save() {
  if (busy.value || !session.canEditInternalLeads) return
  const f = form.value
  if (!options.value.sources.length) return feedback('请联系管理员添加渠道')
  if (!f.name.trim() || !f.centerName.trim() || !source.value) return feedback('请填写姓名、来源和月子中心')
  if (f.tel && !/^1[3-9]\d{9}$/.test(f.tel)) return feedback('请填写正确手机号')
  busy.value = true
  try {
    const { customerId, intentError } = await saveLead(internalApi, {
      id: id.value || savedId,
      form: f,
      originalIntent,
      originalSourcePerson: originalSourcePerson.value,
      options: options.value,
    })
    // 即使保存后跳转失败，重试也只更新这条已建档的客资。
    savedId = customerId
    originalSourcePerson.value = f.sourcePerson.trim()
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
  if (busy.value || !session.canEditInternalLeads) return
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
  if (!session.canEditInternalLeads) return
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
