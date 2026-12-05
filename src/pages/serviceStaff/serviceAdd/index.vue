<script setup>
import { reactive, ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { createEmployee, getEmployeeDetail, updateEmployee } from '../../../api/employee.js'
import { chooseAndUploadImage } from '../../../api/upload.js'
import { useShare } from '../../../composables/useShare.js'
import { showFeedback, useTask } from '../../../composables/useTask.js'
import { useSessionStore } from '../../../stores/session.js'
import PageNavigation from '../../../ui/PageNavigation.vue'

useShare(useSessionStore())

const staffPostList = [
  '孕产厨师', '孕产医师', '孕产护士', '孕产月嫂', '孕产育婴员',
  '孕产心理咨询师', '孕产产后康复师', '孕产健康管理师', '孕产母婴护理师', '母婴顾问',
]
const roleOptions = [
  { name: '护理', code: 'NURSE' },
  { name: '产康', code: 'POSTPARTUM' },
  { name: '厨师', code: 'CHEF' },
]

const editId = ref('')
const roleName = ref('')
const roleIndex = ref(0)
const postIndex = ref(0)
const tagList = ref([])
const tagInputVisible = ref(false)
const tagDraft = ref('')

const form = reactive({
  employeeId: undefined,
  name: '',
  phone: '',
  roleCode: '',
  staffPost: '',
  description: '',
  practiceTime: '',
  serviceNum: '',
  photos: '',
})

/** 编辑模式下加载已有服务人员档案并回显表单 */
async function loadStaffDetail(id) {
  try {
    const data = await getEmployeeDetail(id)
    form.employeeId = data.employeeId
    form.name = data.name || ''
    form.phone = data.phone || ''
    form.roleCode = data.roleCode || ''
    form.staffPost = data.staffPost || ''
    form.description = data.description || ''
    form.practiceTime = data.practiceTime ? String(data.practiceTime).slice(0, 4) : ''
    form.serviceNum = data.serviceNum ?? ''
    form.photos = data.photos || ''
    roleName.value = data.roleName || roleOptions.find(item => item.code === data.roleCode)?.name || ''
    tagList.value = Array.isArray(data.tag) ? [...data.tag] : []
  } catch (err) {
    showFeedback(err)
  }
}

onLoad((options = {}) => {
  if (options.id) {
    editId.value = options.id
    loadStaffDetail(options.id)
  }
})

/** 选择服务人员角色 */
function onRoleChange(event) {
  const index = Number(event.detail.value) || 0
  const selected = roleOptions[index]
  if (!selected) return
  roleIndex.value = index
  form.roleCode = selected.code
  roleName.value = selected.name
}

/** 选择服务人员职业类型 */
function onPostChange(event) {
  const index = Number(event.detail.value) || 0
  postIndex.value = index
  form.staffPost = staffPostList[index] || ''
}

/** 选择从业起始年份 */
function onPracticeYearChange(event) {
  form.practiceTime = event.detail.value
}

/** 确认添加新的服务人员标签 */
function confirmAddTag() {
  const title = tagDraft.value.trim()
  if (!title) {
    showFeedback(null, '请填写标签')
    return
  }
  tagList.value.push(title)
  tagDraft.value = ''
  tagInputVisible.value = false
}

/** 移除指定下标的服务人员标签 */
function removeTag(index) {
  tagList.value.splice(index, 1)
}

/** 选择并上传服务人员头像照片 */
async function onChoosePhoto() {
  try {
    const url = await chooseAndUploadImage()
    if (url) form.photos = url
  } catch (err) {
    showFeedback(err)
  }
}

/** 校验表单并保存新增或修改的服务人员档案 */
const { pending: saving, run: saveStaff } = useTask(async () => {
  if (!String(form.name).trim()) return showFeedback(null, '请填写姓名')
  if (!String(form.phone).trim()) return showFeedback(null, '请填写手机号')
  if (!form.roleCode) return showFeedback(null, '请选择角色')
  if (!form.staffPost) return showFeedback(null, '请选择职位')
  if (!form.practiceTime) return showFeedback(null, '请填写从业年限')
  if (String(form.serviceNum).trim() === '') return showFeedback(null, '请填写服务人数')

  const payload = {
    ...form,
    tag: [...tagList.value],
    practiceTime: `${String(form.practiceTime).slice(0, 4)}-01-01`,
  }
  if (editId.value) await updateEmployee(payload)
  else await createEmployee(payload)

  uni.showToast({ title: '操作成功', icon: 'none', duration: 1500 })
  setTimeout(() => uni.navigateBack({ delta: 1 }), 1500)
})
</script>

<template>
  <view class="main">
    <PageNavigation title="服务人员" back />

    <view class="content-img">
      <view class="contents">
        <view class="headimg">
          <view v-if="!form.photos" class="content-img1" @tap="onChoosePhoto">
            <image src="http://cdn.xiaodingdang1.com/2025/03/18/42edb68fed65491aa987c04884573b06.png" class="avatar-img" />
            <image src="http://cdn.xiaodingdang1.com/2025/03/18/ec8f435dabba4ec59a30783958ac57a6.png" class="camera-badge" />
          </view>
          <view v-else class="content-img1" @tap="onChoosePhoto">
            <image :src="form.photos" class="avatar-img" mode="aspectFill" />
          </view>
          <image src="http://cdn.xiaodingdang1.com/2025/03/18/5de159a654ee428e95ceee35e2f47d26.png" class="decor-img" />
        </view>

        <view class="basics">
          <view class="basics-row">
            <view class="basics-title">姓名</view>
            <view class="basics-inp">
              <input v-model="form.name" type="text" placeholder="请输入姓名" />
            </view>
          </view>
          <view class="fgx" />

          <view class="basics-row">
            <view class="basics-title">手机</view>
            <view class="basics-inp">
              <input v-model="form.phone" type="text" placeholder="请输入手机" />
            </view>
          </view>
          <view class="fgx" />

          <view class="basics-pair">
            <view class="basics-half">
              <view class="basics-title-sm">角色</view>
              <view class="basics-field">
                <picker mode="selector" :value="roleIndex" :range="roleOptions" range-key="name" @change="onRoleChange">
                  <view class="picker">
                    <view class="picker-text">{{ roleName || '请选择' }}</view>
                    <image src="http://cdn.xiaodingdang1.com/2024/09/04/02355be628434f89a391294d986a8e98.png" class="picker-arrow" />
                  </view>
                </picker>
              </view>
            </view>
            <view class="basics-half">
              <view class="basics-title-sm">职业</view>
              <view class="basics-field">
                <picker mode="selector" :value="postIndex" :range="staffPostList" @change="onPostChange">
                  <view class="picker">
                    <view class="picker-text">{{ form.staffPost || '请选择' }}</view>
                    <image src="http://cdn.xiaodingdang1.com/2024/09/04/02355be628434f89a391294d986a8e98.png" class="picker-arrow" />
                  </view>
                </picker>
              </view>
            </view>
          </view>
          <view class="fgx" />

          <view class="basics-pair">
            <view class="basics-half">
              <view class="basics-title-md">从业时间</view>
              <view class="basics-field">
                <picker mode="date" fields="year" :value="form.practiceTime" @change="onPracticeYearChange">
                  <view class="picker">
                    <view class="picker-text">{{ form.practiceTime || '请选择' }}</view>
                    <image src="http://cdn.xiaodingdang1.com/2024/09/04/02355be628434f89a391294d986a8e98.png" class="picker-arrow" />
                  </view>
                </picker>
              </view>
            </view>
            <view class="basics-half">
              <view class="basics-title-md">服务人数</view>
              <view class="basics-field">
                <input v-model="form.serviceNum" type="text" placeholder="请输入" />
              </view>
            </view>
          </view>
        </view>

        <view class="basics">
          <view class="basics-tag-header">
            <view class="basics-tag-title">标签</view>
            <view class="basics-tag-tip">宝妈小叮当客户端服务人员标签</view>
            <view class="basics-tag-example">例如:十年经验、科学护理</view>
          </view>
          <view class="tag-list">
            <view v-for="(tag, index) in tagList" :key="index" class="tag-chip">
              <text>{{ tag }}</text>
              <image
                src="http://cdn.xiaodingdang1.com/2025/03/18/7494940a2de04eaf879ff03ca723bef8.png"
                class="del-img"
                @tap="removeTag(index)"
              />
            </view>
            <view v-if="tagInputVisible" class="tag-input-box">
              <input v-model="tagDraft" type="text" placeholder="请输入" />
            </view>
            <view v-if="!tagInputVisible" class="tag-add-btn" @tap="tagInputVisible = true">+ 添加标签</view>
            <view v-else class="tag-add-btn" @tap="confirmAddTag">确定添加</view>
          </view>

          <view class="basics-intro-title">个人简介</view>
          <textarea
            v-model="form.description"
            placeholder="请输入个人简介信息"
            class="textarea"
          />
        </view>
      </view>
    </view>

    <view class="black" />
    <view class="boot-btn">
      <button class="boot-btn-inner" :loading="saving" :disabled="saving" @tap="saveStaff">保存</button>
    </view>
  </view>
</template>

<style scoped lang="scss">
.main {
  min-height: 100vh;
  background: linear-gradient(to bottom, #3f6fff, #d8e2ff);
}

.content-img {
  background-image: url('http://cdn.xiaodingdang1.com/2025/03/18/0129acd739994c2a9cdf08d92d5c5e22.png');
  background-size: cover;
  background-repeat: no-repeat;
  width: 93%;
  margin: 24rpx auto 0;
}

.contents {
  padding: 20rpx 20rpx 1rpx;
}

.headimg {
  display: flex;
  justify-content: space-between;
  padding: 60rpx 40rpx 0;
}

.content-img1 {
  position: relative;
  width: 170rpx;
  height: 170rpx;
}

.avatar-img {
  width: 170rpx;
  height: 170rpx;
  border-radius: 100rpx;
}

.camera-badge {
  height: 56rpx;
  width: 56rpx;
  position: absolute;
  right: -10rpx;
  bottom: 0;
}

.decor-img {
  width: 290rpx;
  height: 200rpx;
}

.basics {
  background: #ffffff;
  padding: 20rpx;
  border-radius: 20rpx;
  margin-bottom: 30rpx;
}

.basics-row {
  height: 80rpx;
  display: flex;
  align-items: center;
}

.basics-title {
  color: #333333;
  font-size: 30rpx;
  font-weight: bold;
  width: 120rpx;
}

.basics-inp {
  flex: 1;
  margin-left: 20rpx;
}

.basics-pair {
  display: flex;
  align-items: center;
  height: 80rpx;
  width: 100%;
}

.basics-half {
  display: flex;
  align-items: center;
  width: 50%;
}

.basics-title-sm {
  color: #333333;
  font-size: 30rpx;
  font-weight: bold;
  width: 40%;
}

.basics-title-md {
  color: #333333;
  font-size: 30rpx;
  font-weight: bold;
  width: 50%;
}

.basics-field {
  flex: 1;
  min-width: 0;
}

.fgx {
  background: #f5f5f5;
  height: 1rpx;
}

.picker {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-right: 12rpx;
}

.picker-text {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.picker-arrow {
  width: 22rpx;
  height: 18rpx;
  flex-shrink: 0;
}

.basics-tag-header {
  min-height: 80rpx;
  color: #333333;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12rpx;
  margin-bottom: 12rpx;
}

.basics-tag-title {
  font-size: 30rpx;
  font-weight: bold;
}

.basics-tag-tip {
  font-size: 20rpx;
}

.basics-tag-example {
  font-size: 20rpx;
  color: #ef4444;
}

.tag-list {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12rpx;
  margin-bottom: 30rpx;
}

.tag-chip {
  padding: 10rpx 16rpx;
  border: 1rpx solid #3f6fff;
  background: #eef2ff;
  border-radius: 8rpx;
  color: #3f6fff;
  font-size: 22rpx;
  display: flex;
  align-items: center;
}

.del-img {
  width: 28rpx;
  height: 28rpx;
  margin-left: 12rpx;
}

.tag-input-box input {
  width: 200rpx;
  border: 1rpx solid #cccccc;
  height: 54rpx;
  border-radius: 8rpx;
  padding: 0 12rpx;
  font-size: 24rpx;
}

.tag-add-btn {
  padding: 12rpx 20rpx;
  background: #eef2ff;
  color: #3f6fff;
  font-size: 22rpx;
  border-radius: 8rpx;
}

.basics-intro-title {
  font-size: 30rpx;
  color: #333333;
  font-weight: bold;
}

.textarea {
  background: #f9f9f9;
  border-radius: 20rpx;
  width: 100%;
  box-sizing: border-box;
  padding: 20rpx;
  margin-top: 24rpx;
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
</style>
