<template>
  <view class="cu-bar tabbar" :class="variant === 'guestCapital' ? 'is-floating' : ''">
    <view
      v-for="(item, index) in tabItems"
      :key="item.pagePath"
      class="text-active"
      :style="{ color: Number(selected) === index ? selectedColor : defaultColor }"
      @tap="handleNav(item, index)"
    >
      <image
        :src="Number(selected) === index ? item.selectedIconPath : item.iconPath"
        class="tab-img"
        mode="aspectFit"
      />
      <view class="tab-title">{{ item.text }}</view>
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  selected: {
    type: [Number, String],
    default: 0,
  },
  variant: {
    type: String,
    default: 'tailAfter',
  },
  isSalestion: {
    type: Boolean,
    default: false,
  },
})

const TAB_PRESETS = {
  tailAfter: {
    color: '#777777',
    list: [
      {
        pagePath: '/pages/tailAfter/dataAnalysis/dataAnalysis',
        iconPath: 'http://cdn.xiaodingdang1.com/2024/07/18/793217e1b8dd4ee993e17de67c58e916.png',
        selectedIconPath: 'http://cdn.xiaodingdang1.com/2024/07/18/f5618f0e43c749c0a51e69711cc72c4a.png',
        text: '数据跟踪',
      },
      {
        pagePath: '/pages/install/index',
        iconPath: 'http://cdn.xiaodingdang1.com/2024/07/18/b1b260c0f21748b284bb108422dee2cd.png',
        selectedIconPath: 'http://cdn.xiaodingdang1.com/2024/07/18/617358edcf7b437db62d1146f10a043c.png',
        text: '我的',
      },
    ],
  },
  newTailAfter: {
    color: '#AAAAAA',
    list: [
      {
        pagePath: '/pages/newTailAfter/myClient/myClient',
        iconPath: 'http://cdn.xiaodingdang1.com/2024/08/15/6a0f46d3badc41e58c15a4b6905efe58.png',
        selectedIconPath: 'http://cdn.xiaodingdang1.com/2024/08/15/44f68d72734b450b8556eb0baca1fc39.png',
        text: '客资跟踪',
      },
      {
        pagePath: '/pages/newTailAfter/roomManagement/roomManagement',
        iconPath: 'http://cdn.xiaodingdang1.com/2024/08/15/c009088bca6c44ed8d58ff0d562e77d2.png',
        selectedIconPath: 'http://cdn.xiaodingdang1.com/2024/08/15/2283a52c5078459d813eff524bd30d63.png',
        text: '房间管理',
      },
    ],
  },
  guestCapital: {
    color: '#AAAAAA',
    list: [
      {
        pagePath: '/sub-pages/guest-capital-sub/guestCapital/guestCapital',
        iconPath: 'http://cdn.xiaodingdang1.com/2024/09/05/a0100ac261dd48239c730abfcbf1e572.png',
        selectedIconPath: 'http://cdn.xiaodingdang1.com/2024/09/05/810ec1424b4b4b19a6863e4f5e13593c.png',
        text: '首页',
      },
      {
        pagePath: '/sub-pages/guest-capital-sub/my/my',
        iconPath: 'http://cdn.xiaodingdang1.com/2024/09/05/492e3e715b4749dd817f1f0a56249026.png',
        selectedIconPath: 'http://cdn.xiaodingdang1.com/2024/09/05/4d765774860c49cf852729c998c260b7.png',
        text: '我的',
      },
    ],
  },
}

const selectedColor = '#3F6FFF'
const currentPreset = computed(() => TAB_PRESETS[props.variant] || TAB_PRESETS.tailAfter)
const defaultColor = computed(() => currentPreset.value.color)
const tabItems = computed(() => currentPreset.value.list)

/**
 * 点击底部导航项切换目标页面。
 *
 * @param {Record<string, any>} item 导航配置项
 * @param {number} index 导航索引
 * @returns {void}
 */
function handleNav(item, index) {
  if (props.variant === 'guestCapital' && index === 1 && props.isSalestion) {
    uni.redirectTo({ url: '/sub-pages/sales-section-sub/salesSection/person/index' })
    return
  }
  if (Number(props.selected) === index) return
  if (item?.pagePath) {
    uni.redirectTo({ url: item.pagePath })
  }
}
</script>

<style scoped lang="scss">
.cu-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  width: 100%;
  background-color: #ffffff;
  display: flex;
  justify-content: space-around;
  padding: 20rpx 0 40rpx;
  z-index: 999;
}

.cu-bar.is-floating {
  bottom: 34rpx;
  left: 5%;
  width: 90%;
  padding: 20rpx 0;
  border-radius: 100rpx;
  opacity: 0.85;
}

.text-active {
  text-align: center;
}

.tab-img {
  display: block;
  margin: 0 auto;
  width: 50rpx;
  height: 50rpx;
}

.tab-title {
  font-size: 20rpx;
}
</style>
