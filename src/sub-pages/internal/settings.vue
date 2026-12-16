<template>
  <view class="screen">
    <view class="panel">
      <view class="title">线索来源</view>
      <view class="small">新增后可在录入客资时选择，最多 10 个字。</view>
      <view class="row field">
        <input v-model="name" class="grow" maxlength="10" placeholder="输入来源名称" />
        <text class="btn" @tap="save">添加</text>
      </view>
      <view class="wrap">
        <text v-for="s in sources" :key="s.id" class="chip">{{ s.name }}</text>
      </view>
    </view>
  </view>
</template>
<script setup>
import { ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { internalApi, feedback } from '../../api/internal.js'
const sources = ref([]),
  name = ref('')
async function load() {
  try {
    sources.value = (await internalApi('options')).sources
  } catch (e) {
    feedback(e)
  }
}
onShow(load)
async function save() {
  if (!name.value.trim()) return feedback('请填写来源')
  try {
    await internalApi('channels', { name: name.value.trim() }, 'POST')
    name.value = ''
    await load()
  } catch (e) {
    feedback(e)
  }
}
</script>
<style scoped src="../../styles/internal.css"></style>
