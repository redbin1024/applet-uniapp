<template>
  <view class="panel">
    <view class="row">
      <input
        class="grow"
        v-model="keyword"
        :placeholder="orders ? '中心、客户或订单号' : '中心、联系人或电话'"
        confirm-type="search"
        @confirm="emit('set', 'keyword', keyword)"
      />
      <text class="link" @tap="emit('set', 'keyword', keyword)">搜索</text>
    </view>
    <view v-if="!locked" class="wrap">
      <picker v-if="!personal" :range="names" @change="emit('sales', $event)">
        <view class="chip">{{ salesName }}</view>
      </picker>
      <picker mode="date" :end="today" @change="emit('date', 'start', $event)">
        <view class="chip">{{ filter.start || (orders ? '签约起日' : '录入起日') }}</view>
      </picker>
      <picker mode="date" :end="today" @change="emit('date', 'end', $event)">
        <view class="chip">{{ filter.end || '截止日' }}</view>
      </picker>
      <slot />
      <text class="link" @tap="reset">重置</text>
    </view>
  </view>
</template>
<script setup>
import { computed, ref } from 'vue'
const props = defineProps({
  filter: Object,
  sales: Array,
  orders: Boolean,
  personal: Boolean,
  locked: Boolean,
  today: String,
})
const keyword = ref('')
const names = computed(() => ['全部销售', ...props.sales.map((s) => s.name)])
const salesName = computed(() => props.sales.find((s) => s.id == props.filter.salesId)?.name || '全部销售')
const emit = defineEmits(['set', 'sales', 'date', 'clear'])
function reset() {
  keyword.value = ''
  emit('clear')
}
</script>
<style scoped src="../../styles/internal.css"></style>
