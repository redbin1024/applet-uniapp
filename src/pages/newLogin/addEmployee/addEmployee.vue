<script setup>
import { computed, reactive, ref, shallowRef } from 'vue'
import { onLoad, onUnload } from '@dcloudio/uni-app'
import {
  createEmployee,
  getCurrentMerchantDetail,
  getEmployeeDetail,
  updateEmployee,
} from '../../../api/employee.js'
import { getRoomList } from '../../../api/roomSetup.js'
import { useShare } from '../../../composables/useShare.js'
import { showFeedback, useTask } from '../../../composables/useTask.js'
import { useSessionStore } from '../../../stores/session.js'
import PageNavigation from '../../../ui/PageNavigation.vue'

const session = useSessionStore()
useShare(session)

const RIGHT_ICON = 'http://cdn.xiaodingdang1.com/2024/11/11/67084cedd9794657a40521718f0972a5.png'
const TIP_ICON = 'http://cdn.xiaodingdang1.com/2025/03/04/30d25a2928224bc7991a28e1d43cbc3e.png'

const modeType = ref('2')
const roleCode = ref('')
const currentDetail = shallowRef({})
const employeeDetail = shallowRef({})
const roomList = ref([])
const selectedRoomIds = ref([])
const selectedRoomNumbers = ref([])
const roomPopupVisible = ref(false)

const form = reactive({
  employeeId: '',
  roleCode: '',
  name: '',
  phone: '',
  postDescription: '',
})

const pageTitle = computed(() => (modeType.value === '1' ? '修改员工' : '新增员工'))
const needsRooms = computed(() => !session.internal && ['NURSE','POSTPARTUM'].includes(roleCode.value))

const saved = ref(false)
let unloaded = false
let backTimer
onUnload(() => {
  unloaded = true
  clearTimeout(backTimer)
})

const saveTask = useTask(async (payload) => {
  const editing = modeType.value === '1'
  const result = await (editing ? updateEmployee(payload) : createEmployee(payload))
  if (unloaded) return
  // 接口用 R.ok 包装布尔值，data 为 false 时外层提示仍可能是“操作成功”。
  if (result.data === false) throw new Error('员工信息未保存，请重试')
  saved.value = true
  showFeedback(editing ? '修改成功' : '新增成功')
  backTimer = setTimeout(handleBack, 1500)
})
const locked = computed(() => saveTask.pending.value || saved.value)

/** 将房间接口返回结果扁平化为标准房间选项数组 */
function flattenRooms(raw) {
  const result = []
  for (const item of raw || []) {
    if (Array.isArray(item.rooms)) {
      for (const room of item.rooms) {
        result.push({ roomId: room.roomId, roomNumber: room.roomNumber, checked: false })
      }
    } else if (item.roomId !== undefined) {
      result.push({ roomId: item.roomId, roomNumber: item.roomNumber, checked: false })
    }
  }
  return result
}

/** 加载当前登录商户信息 */
async function loadCurrentMerchant() {
  try {
    currentDetail.value = await getCurrentMerchantDetail()
  } catch (err) {
    showFeedback(err, '获取企业信息失败')
  }
}

/** 加载可选房间列表并同步已有绑定状态 */
async function loadRooms(boundRooms = []) {
  try {
    const raw = await getRoomList()
    const boundIdSet = new Set((boundRooms || []).map(item => String(item.roomId)))
    const flattened = flattenRooms(raw).map(item => ({
      ...item,
      checked: boundIdSet.has(String(item.roomId)),
    }))
    roomList.value = flattened
    selectedRoomIds.value = flattened.filter(item => item.checked).map(item => item.roomId)
    selectedRoomNumbers.value = flattened.filter(item => item.checked).map(item => item.roomNumber)
  } catch (err) {
    showFeedback(err, '获取房间列表失败')
  }
}

/** 编辑模式下回填员工档案详情 */
async function loadEmployeeDetail(employeeId) {
  try {
    const data = await getEmployeeDetail(employeeId)
    employeeDetail.value = data
    form.employeeId = data.employeeId || employeeId
    form.name = data.name || ''
    form.phone = data.phone || ''
    form.postDescription = data.postDescription || ''
    if (!form.roleCode && data.roleCode) {
      form.roleCode = data.roleCode
      roleCode.value = data.roleCode
    }
    if (!session.internal) await loadRooms(data.rooms || [])
  } catch (err) {
    showFeedback(err, '获取员工详情失败')
  }
}

onLoad((options = {}) => {
  modeType.value = String(options.type || '2')
  roleCode.value = options.roleCode || ''
  form.roleCode = roleCode.value
  loadCurrentMerchant()
  if (modeType.value === '1' && options.employeeId) {
    loadEmployeeDetail(options.employeeId)
  } else {
    if (!session.internal) loadRooms()
  }
})

/** 打开多选房间号底部弹窗 */
function openRoomPopup() {
  if (locked.value) return
  const idSet = new Set(selectedRoomIds.value.map(String))
  roomList.value = roomList.value.map(item => ({
    ...item,
    checked: idSet.has(String(item.roomId)),
  }))
  roomPopupVisible.value = true
}

/** 关闭多选房间号弹窗 */
function closeRoomPopup() {
  roomPopupVisible.value = false
}

/** 切换弹窗中单个房间的勾选状态 */
function toggleRoomChecked(index) {
  roomList.value[index].checked = !roomList.value[index].checked
}

/** 确认房间多选结果并关闭弹窗 */
function confirmRoomSelection() {
  const checkedItems = roomList.value.filter(item => item.checked)
  selectedRoomIds.value = checkedItems.map(item => item.roomId)
  selectedRoomNumbers.value = checkedItems.map(item => item.roomNumber)
  roomPopupVisible.value = false
}

/** 校验表单并保存员工档案 */
function handleSubmit() {
  if (locked.value) return
  if (!form.name.trim()) {
    showFeedback('请填写姓名')
    return
  }
  if (!form.phone.trim()) {
    showFeedback('请填写联系方式')
    return
  }
  if (form.phone.trim().length !== 11 && !(session.internal && form.phone === employeeDetail.value.phone)) {
    showFeedback('请填写11位联系方式')
    return
  }
  if (needsRooms.value && !selectedRoomIds.value.length) {
    showFeedback('请选择房间号')
    return
  }
  const payload = {
    name: form.name.trim(),
    phone: form.phone.trim(),
    postDescription: form.postDescription.trim(),
    roleCode: form.roleCode,
  }
  if (modeType.value === '1' && form.employeeId) {
    payload.employeeId = form.employeeId
  }
  if (needsRooms.value) {
    payload.roomIds = selectedRoomIds.value
  }
  saveTask.run(payload)
}

/** 用户提前返回时，取消保存成功后的自动返回。 */
function handleBack() {
  clearTimeout(backTimer)
  uni.navigateBack({ delta: 1 })
}
</script>

<template>
  <page-meta :page-style="roomPopupVisible ? 'overflow: hidden;' : ''" />
  <view class="page-wrap">
    <PageNavigation :title="pageTitle" back />
    <view class="main">
      <view class="mains">
        <image v-if="employeeDetail.photos" :src="employeeDetail.photos" mode="aspectFill" class="avatar" />
        <view class="content" :class="{ 'no-avatar': !employeeDetail.photos }">
          <view class="content1">
            <view class="content1_1">企业编号</view>
            <view class="content1_2">{{ currentDetail.tenantId || '--' }}</view>
          </view>
          <view class="fgx" />

          <view class="content1">
            <view class="content1_1">企业名称</view>
            <view class="content1_2">{{ currentDetail.companyName || '--' }}</view>
          </view>
          <view class="fgx" />

          <view class="content2">
            <view class="content1_1">姓名</view>
            <view class="content2_1">
              <input v-model="form.name" :disabled="locked" type="text" placeholder="请输入姓名" />
            </view>
          </view>

          <view class="content2">
            <view class="content1_1">联系方式</view>
            <view class="content2_1">
              <input v-model="form.phone" :disabled="locked" type="number" maxlength="11" placeholder="请输入联系方式" />
            </view>
          </view>

          <view class="content2">
            <view class="content1_1">职位</view>
            <view class="content2_1">
              <input v-model="form.postDescription" :disabled="locked" type="text" placeholder="请输入职位" />
            </view>
          </view>

          <view v-if="needsRooms" class="content2">
            <view class="content1_1">房间号</view>
            <view class="content2_1 room-trigger" @tap="openRoomPopup">
              <view class="room-selected-text">
                <text v-if="!selectedRoomNumbers.length">请选择房间号</text>
                <text v-else>{{ selectedRoomNumbers.join('、') }}</text>
              </view>
              <image :src="RIGHT_ICON" class="right-arrow" />
            </view>
          </view>

          <view class="hint">
            <image :src="TIP_ICON" class="hint-img" />
            <view class="hintTitle">手机号码为登录账号，默认登录密码为123456</view>
          </view>

          <view class="logBtn" :aria-disabled="locked" @tap="handleSubmit">
            {{ saved ? '已保存' : locked ? '保存中...' : '保存' }}
          </view>
          <view class="cancel" @tap="handleBack">{{ saved ? '返回' : '取消' }}</view>
        </view>
      </view>
    </view>

    <!-- 多选房间底部弹窗 -->
    <view v-if="roomPopupVisible" class="popup-box" @tap="closeRoomPopup" />
    <view v-if="roomPopupVisible" class="info-bottom">
      <scroll-view scroll-y class="room-scroll">
        <view
          v-for="(item, idx) in roomList"
          :key="item.roomId || idx"
          class="room-row"
          @tap="toggleRoomChecked(idx)"
        >
          <checkbox :checked="item.checked" />
          <text class="room-label">{{ item.roomNumber }}</text>
        </view>
      </scroll-view>
      <view class="row-btn">
        <view class="left-btn" @tap="closeRoomPopup">取消</view>
        <view class="right-btn" @tap="confirmRoomSelection">确认</view>
      </view>
    </view>
  </view>
</template>

<style lang="scss">
.page-wrap {
  min-height: 100vh;
  background: #ffffff;
}

.main {
  background: url(http://cdn.xiaodingdang1.com/2024/10/11/5f648e162ac34a3b95b0d76e0d747982.png) no-repeat;
  background-size: 100% auto;
  padding-top: 220rpx;
}

.mains {
  width: 100%;
  min-height: calc(100vh - 220rpx);
  background: #ffffff;
  position: relative;
  border-radius: 32rpx 32rpx 0 0;
  padding-bottom: 60rpx;
}

.avatar {
  width: 180rpx;
  height: 180rpx;
  border-radius: 50%;
  position: absolute;
  top: -90rpx;
  left: 50%;
  transform: translateX(-50%);
  border: 6rpx solid #ffffff;
  background: #f1f5f9;
}

.content {
  padding-top: 112rpx;
}

.content.no-avatar {
  padding-top: 32rpx;
}

.content1 {
  padding: 24rpx 32rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.content1_1 {
  color: #333333;
  font-size: 30rpx;
  font-weight: bold;
}

.content1_2 {
  color: #333333;
  font-size: 30rpx;
}

.fgx {
  width: 100%;
  height: 1rpx;
  background: #ebebeb;
}

.content2 {
  padding: 24rpx 32rpx;
}

.content2_1 {
  padding: 24rpx;
  background: #f9f9f9;
  border-radius: 10rpx;
  margin-top: 16rpx;
  color: #333333;
  box-sizing: border-box;
}

.content2_1 input {
  width: 100%;
}

.room-trigger {
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: #8f959e;
}

.room-selected-text {
  flex: 1;
  color: #333333;
}

.right-arrow {
  width: 12rpx;
  height: 22rpx;
  margin-left: 12rpx;
}

.hint {
  display: flex;
  align-items: center;
  background: #fff1f2;
  color: #f84343;
  font-size: 24rpx;
  padding: 14rpx 24rpx;
  justify-content: center;
  margin: 16rpx 32rpx 0;
  border-radius: 12rpx;
}

.hint-img {
  width: 24rpx;
  height: 20rpx;
}

.hintTitle {
  margin-left: 10rpx;
}

.logBtn {
  width: 90%;
  height: 100rpx;
  background: #3f6fff;
  color: #ffffff;
  font-size: 32rpx;
  text-align: center;
  line-height: 100rpx;
  border-radius: 200rpx;
  margin: 40rpx auto 0;
}

.cancel {
  width: 90%;
  height: 100rpx;
  background: #ebebeb;
  color: #777777;
  font-size: 32rpx;
  text-align: center;
  line-height: 100rpx;
  border-radius: 200rpx;
  margin: 20rpx auto 0;
}

.popup-box {
  position: fixed;
  z-index: 99;
  top: 0;
  left: 0;
  background-color: rgba(0, 0, 0, 0.5);
  width: 100%;
  height: 100%;
}

.info-bottom {
  position: fixed;
  z-index: 999;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: #ffffff;
  border-radius: 24rpx 24rpx 0 0;
  display: flex;
  flex-direction: column;
  max-height: 65vh;
}

.room-scroll {
  max-height: 46vh;
  padding: 24rpx 32rpx;
  box-sizing: border-box;
}

.room-row {
  display: flex;
  align-items: center;
  gap: 20rpx;
  padding: 18rpx 0;
  border-bottom: 1rpx solid #f1f5f9;
}

.room-label {
  font-size: 30rpx;
  color: #1e293b;
}

.row-btn {
  display: flex;
  gap: 24rpx;
  padding: 24rpx 32rpx calc(28rpx + env(safe-area-inset-bottom));
  border-top: 1rpx solid #f1f5f9;
}

.left-btn,
.right-btn {
  flex: 1;
  text-align: center;
  font-size: 30rpx;
  border-radius: 100rpx;
  height: 84rpx;
  line-height: 84rpx;
}

.left-btn {
  color: #64748b;
  border: 1rpx solid #cbd5e1;
}

.right-btn {
  background-color: #3f6fff;
  color: #ffffff;
}
</style>
