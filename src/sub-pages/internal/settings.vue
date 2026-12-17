<template>
  <view class="screen">
    <view v-if="session.canManageChannels" class="panel">
      <view class="row">
        <text class="title">新增渠道</text>
        <text class="small">{{ name.length }}/10</text>
      </view>
      <view class="row field">
        <input
          v-model="name"
          class="channel-input grow"
          maxlength="10"
          confirm-type="done"
          placeholder="如：朋友推荐、线下展会"
          :disabled="saving"
          @confirm="save"
        />
        <button class="add-channel" :disabled="saving || loading || !!error" :loading="saving" @tap="save">
          {{ pick ? '添加并选用' : '添加' }}
        </button>
      </view>
      <view class="small">添加后，全体员工录入客资时都可以选择这个渠道。</view>
    </view>
    <view class="panel">
      <view class="row">
        <text class="title">{{ pick ? '选择已有渠道' : '已有渠道' }}</text>
        <text v-if="!loading && !error" class="small">共 {{ sources.length }} 个</text>
      </view>
      <view v-if="!session.canManageChannels" class="small read-only">如需新增渠道，请联系管理员。</view>
      <view v-if="loading" class="empty">正在读取渠道…</view>
      <view v-else-if="error" class="empty" @tap="load">{{ error }} · 点击重试</view>
      <view v-else-if="sources.length" class="channel-list">
        <view
          v-for="source in sources"
          :key="source.id"
          class="channel"
          :class="{ added: source.name === lastAdded }"
          @tap="pick && !saving && select(source)"
        >
          <view class="channel-dot" />
          <text class="grow">{{ source.name }}</text>
          <text v-if="pick" class="link">选用</text>
          <text v-else-if="source.name === lastAdded" class="small">刚刚添加</text>
        </view>
      </view>
      <view v-else class="empty">暂无渠道</view>
    </view>
  </view>
</template>
<script setup>
import { getCurrentInstance, ref } from 'vue'
import { onLoad, onShow, onUnload } from '@dcloudio/uni-app'
import { internalApi, feedback } from '../../api/internal.js'
import { useSessionStore } from '../../stores/session.js'
import { channelName } from './channels.js'

const session = useSessionStore()
const instance = getCurrentInstance()
const pick = ref(false)
const sources = ref([])
const name = ref('')
const lastAdded = ref('')
const loading = ref(false)
const saving = ref(false)
const error = ref('')
let unloaded = false

onLoad((params) => {
  pick.value = params.pick === '1'
  if (!session.canManageChannels) uni.setNavigationBarTitle({ title: '客资渠道' })
})
onShow(() => {
  if (!saving.value) load()
})
onUnload(() => { unloaded = true })

async function load() {
  if (loading.value) return
  loading.value = true
  error.value = ''
  try {
    sources.value = (await internalApi('options')).sources
  } catch (e) {
    error.value = e.message || '渠道加载失败'
  } finally {
    loading.value = false
  }
}

function select(source) {
  if (unloaded) return
  instance.proxy.getOpenerEventChannel?.()?.emit('channelSelected', source.id)
  uni.navigateBack()
}

async function save() {
  if (!session.canManageChannels || saving.value || loading.value || error.value) return
  saving.value = true
  try {
    const value = channelName(name.value, sources.value)
    await internalApi('channels', { name: value }, 'POST')
    if (unloaded) return
    name.value = ''
    lastAdded.value = value
    await load()
    if (unloaded) return
    if (error.value) return feedback('渠道已添加，请重新加载列表')
    const added = sources.value.find(source => source.name === value)
    if (pick.value && added) return select(added)
    feedback('渠道已添加')
  } catch (e) {
    feedback(e)
  } finally {
    saving.value = false
  }
}
</script>
<style scoped src="../../styles/internal.css"></style>
<style scoped>
.add-channel {
  flex-shrink: 0;
  margin: 0;
  padding: 0 26rpx;
  color: white;
  background: linear-gradient(115deg, #327cf1, #4e5cee);
  border-radius: 16rpx;
  font-size: 28rpx;
  font-weight: 600;
  line-height: 82rpx;
}
.read-only, .channel-list {
  margin-top: 16rpx;
}
.channel {
  display: flex;
  align-items: center;
  gap: 18rpx;
  padding: 24rpx 4rpx;
  font-size: 29rpx;
  border-bottom: 1px solid #edf1f6;
}
.channel:last-child {
  border: 0;
  padding-bottom: 6rpx;
}
.channel-dot {
  width: 14rpx;
  height: 14rpx;
  border-radius: 50%;
  background: #5086ed;
  box-shadow: 0 0 0 7rpx #edf4ff;
  margin: 0 8rpx;
}
.added, .added .small {
  color: #087656;
}
.added .channel-dot {
  background: #10b981;
  box-shadow: 0 0 0 7rpx #e4f8f0;
}
</style>
