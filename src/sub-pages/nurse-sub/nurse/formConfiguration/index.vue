<template>
  <view class="page">
    <!-- 顶部主 Tab -->
    <view class="nav-bar">
      <view
        v-for="(item, index) in tabs"
        :key="item"
        class="nav-item"
        :class="{ active: tabIndex === index }"
        @tap="handleMainTabClick(index)"
      >
        <view class="nav-item-title">{{ item }}</view>
      </view>
    </view>

    <view class="main">
      <!-- 二级子表横向滑动标签 -->
      <scroll-view class="tab-bar-container" scroll-x>
        <view class="tab-bar">
          <view
            v-for="(item, index) in activeSubTabs"
            :key="item.id"
            class="sub-tab-item"
            :class="index === subTabIndex ? 'active-tab' : 'normal-tab'"
            @tap="handleSubTabClick(index, item.id)"
          >
            {{ item.name }}
          </view>
        </view>
      </scroll-view>

      <!-- 字段开关列表 -->
      <view class="content-wrapper">
        <view class="card">
          <view v-if="fieldList.length === 0" class="empty-tip">暂无可配置字段</view>
          <view v-for="(item, index) in fieldList" :key="item.configId || index" class="field-row">
            <view class="field-title">{{ getFieldLabel(item.fieldName) || item.fieldName }}</view>
            <view class="field-switch">
              <switch
                :checked="Boolean(item.isEnabled)"
                color="#2F6CF4"
                @change="handleSwitchChange(index, item)"
              />
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { fetchFieldConfig, keepRawId, toggleFieldEnabled } from '../../api.js'
import { getFieldLabel } from '../../utils/fieldLabels.js'
import { useShare } from '../../../../composables/useShare.js'

useShare()

const tabs = ['宝宝配置', '宝妈配置']

const babySubTabs = [
  { name: '宝宝信息', id: 'biz_baby_info' },
  { name: '宝宝护理', id: 'biz_baby_care' },
  { name: '宝宝用药', id: 'biz_baby_medication' },
  { name: '更换尿布', id: 'biz_baby_diaper' },
  { name: '宝宝记录', id: 'biz_baby_routine' },
  { name: '喂奶记录', id: 'biz_baby_feeding' },
  { name: '宝宝洗澡', id: 'biz_baby_bath' },
]

const momSubTabs = [
  { name: '宝妈护理', id: 'biz_mother_care' },
  { name: '宝妈查房', id: 'biz_mother_rounds' },
]

const tabIndex = ref(0)
const subTabIndex = ref(0)
const tableName = ref(babySubTabs[0].id)
const fieldList = ref([])

const activeSubTabs = computed(() => (tabIndex.value === 0 ? babySubTabs : momSubTabs))

/**
 * 加载当前业务表的可配置字段列表。
 *
 * @returns {Promise<void>}
 */
async function loadFieldList() {
  try {
    const data = await fetchFieldConfig(tableName.value || babySubTabs[0].id)
    fieldList.value = Array.isArray(data) ? data : []
  } catch (err) {
    uni.showToast({ title: err?.message || '获取字段配置失败', icon: 'none' })
  }
}

/**
 * 切换顶部「宝宝配置 / 宝妈配置」主标签。
 *
 * @param {number} index 主标签索引
 * @returns {void}
 */
function handleMainTabClick(index) {
  tabIndex.value = index
  subTabIndex.value = 0
  tableName.value = index === 0 ? babySubTabs[0].id : momSubTabs[0].id
  loadFieldList()
}

/**
 * 切换二级业务表标签并重新拉取字段列表。
 *
 * @param {number} index 二级标签索引
 * @param {string} id 业务表名
 * @returns {void}
 */
function handleSubTabClick(index, id) {
  subTabIndex.value = index
  tableName.value = id
  loadFieldList()
}

/**
 * 切换单个表单字段的启用状态并同步至服务端。
 *
 * @param {number} index 字段列表索引
 * @param {Record<string, any>} item 字段配置项
 * @returns {Promise<void>}
 */
async function handleSwitchChange(index, item) {
  const nextEnabled = !fieldList.value[index].isEnabled
  fieldList.value[index].isEnabled = nextEnabled
  try {
    await toggleFieldEnabled({
      configId: keepRawId(item.configId),
      isEnabled: nextEnabled,
    })
  } catch (err) {
    fieldList.value[index].isEnabled = !nextEnabled
    uni.showToast({ title: err?.message || '更新字段状态失败', icon: 'none' })
  }
}

onLoad(() => {
  loadFieldList()
})
</script>

<style scoped lang="scss">
.page {
  min-height: 100vh;
  background: #eff2f5;
  display: flex;
  flex-direction: column;
}

.nav-bar {
  display: flex;
  justify-content: space-around;
  height: 100rpx;
  background: #ffffff;
}

.nav-item {
  display: flex;
  align-items: center;
  justify-content: center;
  border-bottom: 6rpx solid transparent;
  padding: 0 24rpx;
}

.nav-item-title {
  color: #333333;
  font-size: 28rpx;
  font-weight: bold;
}

.active {
  border-bottom-color: #2f6cf4;
}

.main {
  flex: 1;
  background: #eff2f5;
  padding: 24rpx;
  box-sizing: border-box;
}

.tab-bar-container {
  white-space: nowrap;
  width: 100%;
  height: 92rpx;
  margin-top: 8rpx;
}

.tab-bar {
  display: inline-flex;
  white-space: nowrap;
  align-items: center;
}

.sub-tab-item {
  margin-right: 32rpx;
  font-size: 24rpx;
  font-weight: bold;
  padding: 12rpx 24rpx;
  border-radius: 80rpx;
}

.active-tab {
  color: #ffffff;
  background: #2f6cf4;
}

.normal-tab {
  color: #333333;
  background: #ffffff;
}

.content-wrapper {
  margin-top: 12rpx;
}

.card {
  background: #ffffff;
  border-radius: 20rpx;
  padding: 36rpx 24rpx;
}

.empty-tip {
  text-align: center;
  color: #94a3b8;
  font-size: 26rpx;
  padding: 40rpx 0;
}

.field-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: #333333;
  font-size: 28rpx;
  margin-bottom: 26rpx;
}

.field-row:last-child {
  margin-bottom: 0;
}

.field-title {
  flex: 1;
  font-weight: bold;
}

.field-switch {
  flex-shrink: 0;
}
</style>
