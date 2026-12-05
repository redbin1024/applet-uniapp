<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { getFieldConfig, setFieldEnabled } from '../../api/configAdmin.js'
import { useShare } from '../../composables/useShare.js'
import { showFeedback } from '../../composables/useTask.js'
import { useSessionStore } from '../../stores/session.js'
import { formatFieldTitle } from '../../utils/formatters.js'

useShare(useSessionStore())

const tabs = ['宝宝配置', '宝妈配置']
const babyTables = [
  { name: '宝宝信息', id: 'biz_baby_info' },
  { name: '宝宝护理', id: 'biz_baby_care' },
  { name: '宝宝用药', id: 'biz_baby_medication' },
  { name: '更换尿布', id: 'biz_baby_diaper' },
  { name: '宝宝记录', id: 'biz_baby_routine' },
  { name: '喂奶记录', id: 'biz_baby_feeding' },
  { name: '宝宝洗澡', id: 'biz_baby_bath' },
]
const motherTables = [
  { name: '宝妈护理', id: 'biz_mother_care' },
  { name: '宝妈查房', id: 'biz_mother_rounds' },
]

const tabIndex = ref(0)
const tableName = ref(babyTables[0].id)
const fieldList = ref([])

/** 按当前业务表名加载护理表单字段配置列表 */
async function loadFieldConfig(targetTable) {
  try {
    fieldList.value = await getFieldConfig(targetTable)
  } catch (err) {
    showFeedback(err?.message || '获取字段配置失败')
  }
}

onLoad(() => {
  loadFieldConfig(tableName.value)
})

/** 切换宝宝配置与宝妈配置主标签 */
function switchMainTab(index) {
  tabIndex.value = index
  tableName.value = index === 0 ? babyTables[0].id : motherTables[0].id
  loadFieldConfig(tableName.value)
}

/** 切换单个字段的启用状态并同步到后端 */
async function toggleFieldSwitch(index, item) {
  const nextEnabled = !item.isEnabled
  fieldList.value[index].isEnabled = nextEnabled
  try {
    await setFieldEnabled(item.configId, nextEnabled)
  } catch (err) {
    fieldList.value[index].isEnabled = !nextEnabled
    showFeedback(err?.message || '更新字段状态失败')
  }
}
</script>

<template>
  <view class="page">
    <view class="navBar">
      <view
        v-for="(item, idx) in tabs"
        :key="item"
        class="navItem"
        :class="{ active: tabIndex === idx }"
        @tap="switchMainTab(idx)"
      >
        <view class="navItemTitle">{{ item }}</view>
      </view>
    </view>

    <view class="main">
      <view class="coment">
        <view v-if="!fieldList.length" class="empty-tip">暂无字段配置</view>
        <view v-for="(item, idx) in fieldList" :key="item.configId || idx" class="list">
          <view class="title">{{ formatFieldTitle(item.fieldName) }}</view>
          <view class="title2">
            <switch :checked="item.isEnabled" @change="toggleFieldSwitch(idx, item)" />
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<style lang="scss">
.page {
  min-height: 100vh;
  background: #eff2f5;
}

.navBar {
  display: flex;
  justify-content: space-around;
  height: 100rpx;
  background: #ffffff;
}

.navItem {
  display: flex;
  align-items: center;
  justify-content: center;
  border-bottom: 4rpx solid transparent;
  padding: 0 24rpx;
}

.navItemTitle {
  color: #333333;
  font-size: 28rpx;
  font-weight: bold;
}

.active {
  border-bottom: 6rpx solid #2f6cf4;
}

.main {
  padding: 24rpx;
  box-sizing: border-box;
}

.coment {
  background: #ffffff;
  border-radius: 20rpx;
  padding: 32rpx 28rpx;
}

.empty-tip {
  padding: 64rpx 0;
  text-align: center;
  color: #94a3b8;
  font-size: 26rpx;
}

.list {
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: #333333;
  font-size: 28rpx;
  padding: 16rpx 0;
  border-bottom: 1rpx solid #f1f5f9;
}

.list:last-child {
  border-bottom: none;
}

.title {
  flex: 1;
  font-weight: bold;
}
</style>
