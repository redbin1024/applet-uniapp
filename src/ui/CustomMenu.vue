<template>
  <view v-if="show" class="circle-menu-wrapper">
    <view class="circle-menu-container">
      <view class="center-control-container">
        <view class="center-control">
          {{ customerInfo.customerName || '' }}

          <view
            class="center-half left-half"
            :class="{ 'half-active': activeTab === 'mama' }"
            @tap="switchTab('mama')"
          >
            <image
              class="half-bg"
              :src="
                activeTab === 'mama'
                  ? 'http://cdn.xiaodingdang1.com/2025/06/21/6523137f34a948bb89c2d80425aeacd8.png'
                  : 'http://cdn.xiaodingdang1.com/2025/06/23/ff19450137d346039ebcf66944a00e2e.png'
              "
              mode="aspectFit"
            />
            <view class="half-content">
              <image
                class="half-icon"
                :src="
                  activeTab === 'mama'
                    ? 'http://cdn.xiaodingdang1.com/2025/06/27/944558772c59476c8d8590ea83739e85.png'
                    : 'http://cdn.xiaodingdang1.com/2025/06/27/1b54ed813b844fabb2c6a0acd8ddf42b.png'
                "
                mode="aspectFit"
              />
              <text class="half-text">宝妈</text>
            </view>
          </view>

          <view
            class="center-half right-half"
            :class="{ 'half-active': activeTab === 'baby' }"
            @tap="switchTab('baby')"
          >
            <image
              class="half-bg"
              :src="
                activeTab === 'baby'
                  ? 'http://cdn.xiaodingdang1.com/2025/06/21/6523137f34a948bb89c2d80425aeacd8.png'
                  : 'http://cdn.xiaodingdang1.com/2025/06/23/ff19450137d346039ebcf66944a00e2e.png'
              "
              mode="aspectFit"
            />
            <view class="half-content">
              <image
                class="half-icon"
                :src="
                  activeTab === 'baby'
                    ? 'http://cdn.xiaodingdang1.com/2025/06/27/14c44c22c05843d79cb8839e4bb6b333.png'
                    : 'http://cdn.xiaodingdang1.com/2025/06/21/021fc9d25c6045089214e03b0b0b1a95.png'
                "
                mode="aspectFit"
              />
              <text class="half-text">宝宝</text>
            </view>
          </view>
        </view>

        <image
          class="outer-ring"
          src="http://cdn.xiaodingdang1.com/2025/06/21/826ee7760d174cb4b13e91a0d5d745c2.png"
          mode="aspectFit"
        />

        <template v-if="activeTab === 'mama'">
          <view
            v-for="(item, index) in momActionItems"
            :key="item.id"
            class="menu-item"
            :class="{ 'mama-show': playAnimation[0] }"
            :style="{ '--i': index }"
          >
            <view
              class="menu-item-container"
              :class="item.bgClass"
              :style="{ '--i': index }"
              @tap="handleItemClick(item.id)"
            >
              <image class="menu-item-icon" :src="item.icon" mode="aspectFit" />
              <text class="menu-item-text">{{ item.text }}</text>
            </view>
          </view>
        </template>

        <template v-if="activeTab === 'baby'">
          <view
            v-for="(item, index) in babyActionItems"
            :key="item.id"
            class="menu-item"
            :class="{ show: playAnimation[1] }"
            :style="{ '--i': index }"
          >
            <view
              class="menu-item-container"
              :class="item.bgClass"
              :style="{ '--i': index }"
              @tap="handleItemClick(item.id)"
            >
              <image class="menu-item-icon" :src="item.icon" mode="aspectFit" />
              <text class="menu-item-text">{{ item.text }}</text>
            </view>
          </view>
        </template>
      </view>
    </view>

    <view class="menu-mask" @tap="toggleShow"></view>
  </view>
</template>

<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  show: {
    type: Boolean,
    default: false,
  },
  customerInfo: {
    type: Object,
    default: () => ({}),
  },
  portType: {
    type: [String, Number],
    default: '',
  },
})

const emit = defineEmits(['close'])

const activeTab = ref('mama')
const playAnimation = ref([false, false])

const babyActionItems = [
  {
    id: 1,
    text: '喂奶记录',
    icon: 'http://cdn.xiaodingdang1.com/2025/06/23/d0b171f58067436db547801e9cef07b4.png',
    bgClass: 'menu-bg-1',
  },
  {
    id: 2,
    text: '宝宝护理',
    icon: 'http://cdn.xiaodingdang1.com/2025/06/23/1dcbc5a810f54ba7ac84d3d1412706c9.png',
    bgClass: 'menu-bg-2',
  },
  {
    id: 3,
    text: '宝宝用药',
    icon: 'http://cdn.xiaodingdang1.com/2025/06/23/c940b8722adc4e2db17b25f049543858.png',
    bgClass: 'menu-bg-3',
  },
  {
    id: 4,
    text: '更换尿布',
    icon: 'http://cdn.xiaodingdang1.com/2025/06/23/4640b41bf98c48fc9f1d01b73994d60a.png',
    bgClass: 'menu-bg-4',
  },
  {
    id: 5,
    text: '宝宝记录',
    icon: 'http://cdn.xiaodingdang1.com/2025/06/23/c1852191a7dd4fdfa64bd2adaca4bd37.png',
    bgClass: 'menu-bg-5',
  },
  {
    id: 6,
    text: '宝宝洗澡',
    icon: 'http://cdn.xiaodingdang1.com/2025/06/23/8229f61866f34d24b952d2598700c319.png',
    bgClass: 'menu-bg-6',
  },
]

const momActionItems = [
  {
    id: 7,
    text: '数据记录',
    icon: 'http://cdn.xiaodingdang1.com/2025/06/27/469a845d97d54b3489e30cf004994085.png',
    bgClass: 'menu-bg-1',
  },
  {
    id: 8,
    text: '宝妈护理',
    icon: 'http://cdn.xiaodingdang1.com/2025/06/27/b2a08d075d2a437ba43d44afac21f49c.png',
    bgClass: 'menu-bg-2',
  },
  {
    id: 9,
    text: '宝妈记录',
    icon: 'http://cdn.xiaodingdang1.com/2025/06/27/9551b666b7554cff97ac88a661659565.png',
    bgClass: 'menu-bg-3',
  },
]

watch(
  () => props.show,
  (visible) => {
    setTimeout(() => {
      playAnimation.value = [Boolean(visible), false]
    }, 20)
  },
  { immediate: true },
)

/**
 * 关闭底部扇形菜单并复位标签与动画状态。
 *
 * @returns {void}
 */
function toggleShow() {
  playAnimation.value = [false, false]
  activeTab.value = 'mama'
  emit('close')
}

/**
 * 切换「宝妈 / 宝宝」扇形菜单页签并播放展开动效。
 *
 * @param {'mama' | 'baby'} tab 目标页签
 * @returns {void}
 */
function switchTab(tab) {
  if (tab === activeTab.value) return
  activeTab.value = tab
  const initial = tab === 'baby' ? [true, false] : [false, true]
  playAnimation.value = initial
  setTimeout(() => {
    playAnimation.value = [initial[1], initial[0]]
  }, 20)
}

/**
 * 点击扇形菜单功能按钮并按端口类型跳转对应护理页面。
 *
 * @param {number} id 功能项编号 1-9
 * @returns {void}
 */
function handleItemClick(id) {
  const customerId = props.customerInfo?.customerId ? String(props.customerInfo.customerId) : ''
  if (!customerId) {
    uni.showToast({ title: '请先选择客户', icon: 'none' })
    return
  }

  const sourceType = String(props.portType) === '1' ? '1' : '2'
  let url = ''
  if (id >= 1 && id <= 6) {
    url = `/sub-pages/nurse-sub/nurse/baby/babyList/index?customerId=${customerId}&babyType=${id}&sourceType=${sourceType}`
  } else if (id === 7) {
    url = `/sub-pages/nurse-sub/nurse/dataLogging/index?customerId=${customerId}&sourceType=${sourceType}`
  } else if (id === 8) {
    url = `/sub-pages/nurse-sub/nurse/bama/bamaList/index?customerId=${customerId}&babyType=8&sourceType=${sourceType}`
  } else if (id === 9) {
    url = `/sub-pages/nurse-sub/nurse/bama/bamaRecord/index?customerId=${customerId}&babyType=9&sourceType=${sourceType}`
  }

  if (url) {
    uni.navigateTo({ url })
  }
  toggleShow()
}
</script>

<style scoped lang="scss">
.circle-menu-wrapper {
  position: fixed;
  inset: 0;
  z-index: 200;
}

.circle-menu-container {
  position: fixed;
  bottom: env(safe-area-inset-bottom);
  left: 0;
  width: 100vw;
  height: 415rpx;
  max-height: 415rpx;
  overflow: hidden;
  box-sizing: border-box;
  z-index: 202;
}

.menu-mask {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: 201;
}

.center-control-container {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
}

.center-control {
  position: absolute;
  z-index: 205;
  bottom: -132rpx;
  left: 50%;
  transform: translateX(-50%);
  width: 240rpx;
  height: 240rpx;
  background-color: #ffffff;
  border-radius: 50%;
  padding-top: 50rpx;
  text-align: center;
  box-sizing: border-box;
  font-size: 32rpx;
  color: #333333;
  font-weight: 500;
}

.center-half {
  position: absolute;
  width: 235rpx;
  height: 235rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4rpx;
}

.left-half {
  left: -50%;
  bottom: 50%;
}

.right-half {
  right: -50%;
  bottom: 50%;
}

.right-half .half-bg {
  transform: rotateY(180deg);
}

.half-bg {
  width: 234rpx;
  height: 234rpx;
  position: absolute;
  top: 0;
  left: 0;
  pointer-events: none;
}

.half-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  margin-right: 20px;
  gap: 4rpx;
  z-index: 206;
}

.right-half .half-content {
  margin-left: 20px;
  margin-right: 0;
}

.half-icon {
  width: 40rpx;
  height: 40rpx;
  z-index: 206;
}

.half-text {
  font-size: 24rpx;
  color: #6b6b6b;
  z-index: 206;
}

.half-active .half-text {
  color: #ffffff;
}

.outer-ring {
  position: absolute;
  width: 100%;
  height: 415rpx;
  left: 0;
  top: 0;
  z-index: 203;
  pointer-events: none;
}

.menu-item {
  position: absolute;
  top: 0;
  bottom: auto;
  left: 0;
  transform-origin: 50vw 176rpx;
  width: 120rpx;
  height: 120rpx;
  z-index: 204;
  transition: 0.45s;
  transition-delay: calc(0.08s * var(--i));
  transform: rotate(0deg) translateX(50vw) translateY(415rpx);
}

.show {
  transform: translateX(0) translateY(240rpx) rotate(calc(var(--i) * 25deg + 10deg)) !important;
}

.show .menu-item-container {
  transform: rotate(calc((var(--i) * 25deg + 10deg) * -1));
}

.mama-show {
  transform: translateX(0) translateY(240rpx) rotate(calc(var(--i) * 25deg + 45deg)) !important;
}

.mama-show .menu-item-container {
  transform: rotate(calc((var(--i) * 25deg + 45deg) * -1));
}

.menu-item-container {
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2rpx;
  border-radius: 50%;
  z-index: 205;
}

.menu-item-icon {
  width: 48rpx;
  height: 48rpx;
}

.menu-item-text {
  color: #ffffff;
  font-size: 22rpx;
  font-weight: 600;
}

.menu-bg-1 {
  background: linear-gradient(157deg, #7858ff 14.21%, #362be8 87.83%);
}
.menu-bg-2 {
  background: linear-gradient(157deg, #fa3e33 14.21%, #d12821 87.83%);
}
.menu-bg-3 {
  background: linear-gradient(157deg, #8b13fc 14.21%, #6807ef 87.83%);
}
.menu-bg-4 {
  background: linear-gradient(157deg, #04b95c 14.21%, #0f8c66 87.83%);
}
.menu-bg-5 {
  background: linear-gradient(157deg, #ff2b94 14.21%, #ff340f 87.83%);
}
.menu-bg-6 {
  background: linear-gradient(157deg, #609afc 14.21%, #1051ff 87.83%);
}
</style>
