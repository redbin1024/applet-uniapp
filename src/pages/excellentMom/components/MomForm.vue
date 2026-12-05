<script setup>
import { reactive, ref, watch } from 'vue'
import { getMomTeamByRole } from '../../../api/excellentMom.js'
import { chooseAndUploadImage } from '../../../api/upload.js'
import { showFeedback } from '../../../composables/useTask.js'

const props = defineProps({
  initialData: { type: Object, default: null },
  showCreateStaff: { type: Boolean, default: false },
  saving: { type: Boolean, default: false },
})
const emit = defineEmits(['submit'])

const defaultAvatar = 'http://cdn.xiaodingdang1.com/2025/01/20/901f1b2808944213a1c9c600ffd9f28e.png'
const roleOptions = [
  { name: '护理', code: 'NURSE' },
  { name: '产康', code: 'POSTPARTUM' },
  { name: '厨师', code: 'CHEF' },
]

const form = reactive({
  momId: undefined,
  name: '',
  age: '',
  tel: '',
  babyWeight: '',
  serviceStartDate: '',
  avatar: '',
})
const medicList = ref([{ roleCode: '', roleName: '', employeeId: '', name: '' }])

const memberPickerVisible = ref(false)
const activeRowIndex = ref(-1)
const candidateMembers = ref([])
const tempSelectedMember = ref(null)

/** 当外部传入编辑详情数据时回显表单与医护团队列表 */
watch(() => props.initialData, (data) => {
  if (!data) return
  form.momId = data.momId
  form.name = data.name || ''
  form.age = data.age ?? ''
  form.tel = data.tel || ''
  form.babyWeight = data.babyWeight ?? ''
  form.serviceStartDate = data.serviceStartDate || ''
  form.avatar = data.avatar || ''
  medicList.value = Array.isArray(data.employees) && data.employees.length
    ? data.employees.map(item => ({
      roleCode: item.roleCode || '',
      roleName: item.roleName || '',
      employeeId: item.employeeId || '',
      name: item.name || '',
    }))
    : []
}, { immediate: true })

/** 选择并上传宝妈头像 */
async function onChooseAvatar() {
  try {
    const url = await chooseAndUploadImage()
    if (url) form.avatar = url
  } catch (err) {
    showFeedback(err)
  }
}

/** 更新入住日期字段 */
function onDateChange(event) {
  form.serviceStartDate = event.detail.value
}

/** 增加一行医护团队配置 */
function addTeamRow() {
  medicList.value.push({ roleCode: '', roleName: '', employeeId: '', name: '' })
}

/** 删除指定下标的医护团队行 */
function removeTeamRow(index) {
  medicList.value.splice(index, 1)
}

/** 切换某一行医护团队的角色并清空原已选人员 */
function onRoleChange(index, event) {
  const option = roleOptions[Number(event.detail.value)]
  const row = medicList.value[index]
  if (!option || !row) return
  row.roleName = option.name
  row.roleCode = option.code
  row.name = ''
  row.employeeId = ''
}

/** 按角色拉取可选人员并打开底部选择弹窗 */
async function openMemberPicker(index) {
  const row = medicList.value[index]
  if (!row?.roleCode) {
    showFeedback(null, '请先选择角色')
    return
  }
  activeRowIndex.value = index
  tempSelectedMember.value = row.employeeId
    ? { employeeId: row.employeeId, name: row.name }
    : null
  try {
    candidateMembers.value = await getMomTeamByRole(row.roleCode)
    memberPickerVisible.value = true
  } catch (err) {
    showFeedback(err)
  }
}

/** 确认弹窗中所选人员并回填到对应行 */
function confirmMemberPicker() {
  const row = medicList.value[activeRowIndex.value]
  if (row && tempSelectedMember.value) {
    row.name = tempSelectedMember.value.name
    row.employeeId = tempSelectedMember.value.employeeId
  }
  memberPickerVisible.value = false
}

/** 跳转到服务人员管理列表去新增人员 */
function goServiceStaff() {
  uni.navigateTo({ url: '/pages/serviceStaff/serviceList/index' })
}

/** 校验表单完整性并向父页面派发提交数据 */
function handleSubmit() {
  if (!form.avatar) return showFeedback(null, '请上传头像')
  if (!String(form.name).trim()) return showFeedback(null, '请填写姓名')
  if (String(form.age).trim() === '') return showFeedback(null, '请填写年龄')
  if (!String(form.tel).trim()) return showFeedback(null, '请填写手机号码')
  if (!form.serviceStartDate) return showFeedback(null, '请选择入住时间')
  if (String(form.babyWeight).trim() === '') return showFeedback(null, '请填写宝宝体重')

  for (const row of medicList.value) {
    if (!row.roleName) return showFeedback(null, '请选择角色')
    if (!row.name || !row.employeeId) return showFeedback(null, '请选择姓名')
  }

  emit('submit', {
    ...form,
    employeeIds: medicList.value.map(row => row.employeeId),
  })
}
</script>

<template>
  <page-meta :page-style="memberPickerVisible ? 'overflow: hidden;' : ''" />
  <view class="main">
    <view class="message">
      <view class="title">基本信息</view>
      <view class="list">
        <view class="list-title">头像</view>
        <view class="avatar-cell" @tap="onChooseAvatar">
          <image :src="form.avatar || defaultAvatar" class="avatar-img" mode="aspectFill" />
        </view>
      </view>
      <view class="list">
        <view class="list-title">姓名</view>
        <view class="list-field">
          <input v-model="form.name" type="text" placeholder="请输入姓名" />
        </view>
      </view>
      <view class="list">
        <view class="list-title">年龄</view>
        <view class="list-field">
          <input v-model="form.age" type="text" placeholder="请输入年龄" />
        </view>
      </view>
      <view class="list">
        <view class="list-title">手机号码</view>
        <view class="list-field">
          <input v-model="form.tel" type="text" placeholder="请输入手机号码" />
        </view>
      </view>
      <view class="list">
        <view class="list-title">入住时间</view>
        <view class="list-field">
          <view class="date-cell">
            <picker mode="date" :value="form.serviceStartDate" @change="onDateChange">
              <view class="picker">{{ form.serviceStartDate || '请选择入住时间' }}</view>
            </picker>
          </view>
        </view>
      </view>
      <view class="list">
        <view class="list-title">宝宝体重</view>
        <view class="list-field">
          <input v-model="form.babyWeight" type="text" placeholder="请输入宝宝体重" />
        </view>
      </view>
    </view>

    <view class="message">
      <view class="team-header">
        <view class="title">医护团队</view>
        <view v-if="showCreateStaff" class="service-staff-btn" @tap="goServiceStaff">
          <image src="http://cdn.xiaodingdang1.com/2025/03/18/85a3e17f61f64da1afb4c6011482de0a.png" class="staff-icon" />
          <text class="service-title">服务人员创建</text>
        </view>
      </view>

      <view v-for="(item, index) in medicList" :key="index" class="add-list">
        <view class="list">
          <view class="list-title">角色</view>
          <view class="list-field-narrow">
            <picker
              class="picker-grow"
              mode="selector"
              :range="roleOptions"
              range-key="name"
              @change="onRoleChange(index, $event)"
            >
              <view class="picker">{{ item.roleName || '请选择角色' }}</view>
            </picker>
            <image src="http://cdn.xiaodingdang1.com/2025/01/03/194ac6923ab043b29c1bbdf57806eaa0.png" class="arrow-img" />
          </view>
        </view>

        <view class="list">
          <view class="list-title">姓名</view>
          <view class="list-field-narrow" @tap="openMemberPicker(index)">
            <view class="picker-grow picker">{{ item.name || '请选择姓名' }}</view>
            <image src="http://cdn.xiaodingdang1.com/2025/01/03/194ac6923ab043b29c1bbdf57806eaa0.png" class="arrow-img" />
          </view>
        </view>

        <view class="delete-btn" @tap="removeTeamRow(index)">
          <image src="http://cdn.xiaodingdang1.com/2025/01/03/e851ad27dd7b468599f855e9fe60ff1b.png" class="delete-img" />
        </view>
      </view>

      <view class="add-btn" @tap="addTeamRow">
        <image src="http://cdn.xiaodingdang1.com/2025/01/03/8c45869390b04d7d9b6314dd9884aca2.png" class="add-img" />
      </view>
    </view>
  </view>

  <view class="black" />
  <view class="boot-btn">
    <button class="boot-btn-inner" :loading="saving" :disabled="saving" @tap="handleSubmit">保存</button>
  </view>

  <template v-if="memberPickerVisible">
    <view class="popup-box" @tap="memberPickerVisible = false" />
    <view class="info-bottom">
      <view class="row-info">
        <view
          v-for="member in candidateMembers"
          :key="member.employeeId"
          class="member-option"
          :class="{ choice: tempSelectedMember && tempSelectedMember.employeeId === member.employeeId }"
          @tap="tempSelectedMember = member"
        >{{ member.name }}</view>
        <view v-if="!candidateMembers.length" class="jm-empty">该角色暂无可选人员</view>
      </view>
      <view class="row-btn">
        <view class="left-btn" @tap="memberPickerVisible = false">取消</view>
        <view class="right-btn" @tap="confirmMemberPicker">确认</view>
      </view>
    </view>
  </template>
</template>

<style scoped lang="scss">
.main {
  background: #f0f0f0;
  min-height: 100vh;
}

.message {
  background: #ffffff;
  padding: 30rpx;
  margin-bottom: 20rpx;
}

.title {
  font-size: 48rpx;
  color: #333333;
}

.list {
  display: flex;
  align-items: center;
  margin: 24rpx 0;
  border-bottom: 1rpx solid #f0f0f0;
}

.list-title {
  width: 24%;
  color: #333333;
  font-size: 28rpx;
}

.avatar-cell {
  flex: 1;
  text-align: right;
  padding-bottom: 12rpx;
}

.avatar-img {
  width: 80rpx;
  height: 80rpx;
  border-radius: 100rpx;
}

.list-field {
  flex: 1;
  display: flex;
  align-items: center;
  padding: 18rpx 20rpx;
}

.list-field input {
  width: 100%;
  text-align: right;
}

.date-cell {
  width: 100%;
  text-align: right;
}

.list-field-narrow {
  width: 60%;
  display: flex;
  align-items: center;
  padding: 18rpx 20rpx;
}

.picker-grow {
  flex: 1;
  text-align: right;
  padding-right: 16rpx;
}

.picker {
  color: #737373;
}

.arrow-img {
  width: 44rpx;
  height: 44rpx;
  flex-shrink: 0;
}

.team-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.service-staff-btn {
  background: #3f6fff;
  border-radius: 44rpx;
  padding: 16rpx 24rpx;
  color: #ffffff;
  font-size: 26rpx;
  display: flex;
  align-items: center;
}

.staff-icon {
  width: 24rpx;
  height: 24rpx;
}

.service-title {
  margin-left: 12rpx;
}

.add-list {
  position: relative;
}

.delete-btn {
  position: absolute;
  top: 55rpx;
  right: 0;
}

.delete-img {
  width: 70rpx;
  height: 70rpx;
}

.add-btn {
  display: flex;
  justify-content: center;
  margin-top: 16rpx;
}

.add-img {
  width: 76rpx;
  height: 76rpx;
}

.black {
  height: 200rpx;
}

.boot-btn {
  width: 100%;
  padding: 20rpx 0 calc(24rpx + env(safe-area-inset-bottom));
  background: #ffffff;
  position: fixed;
  bottom: 0;
  left: 0;
}

.boot-btn-inner {
  width: 90%;
  height: 90rpx;
  background: #3f6fff;
  border-radius: 108rpx;
  color: #ffffff;
  font-size: 30rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto;
}

.popup-box {
  position: fixed;
  inset: 0;
  z-index: 99;
  background-color: rgba(0, 0, 0, 0.5);
}

.info-bottom {
  position: fixed;
  z-index: 999;
  width: 100%;
  left: 0;
  bottom: 0;
  background-color: #ffffff;
  border-top-left-radius: 20rpx;
  border-top-right-radius: 20rpx;
  padding-bottom: env(safe-area-inset-bottom);
}

.row-info {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin: 15rpx;
  font-size: 32rpx;
  height: 500rpx;
  overflow-y: auto;
}

.member-option {
  padding: 16rpx 0;
}

.choice {
  color: #3f6fff;
  font-weight: 600;
}

.row-btn {
  display: flex;
  align-items: center;
  border-top: 1rpx dashed #f1f1f1;
}

.left-btn,
.right-btn {
  flex: 1;
  text-align: center;
  margin: 20rpx 10%;
  padding: 14rpx 0;
  font-size: 32rpx;
  border-radius: 10rpx;
}

.left-btn {
  background-color: #f1f1f1;
  color: #3f6fff;
}

.right-btn {
  background-color: #3f6fff;
  color: #ffffff;
}
</style>
