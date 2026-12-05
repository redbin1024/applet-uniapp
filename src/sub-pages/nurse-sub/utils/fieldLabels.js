import { fetchFieldConfig, uploadImageToOss } from '../api.js'

/**
 * 护理端表单配置字段中文名称映射表（源自原生 wxs/filter.wxs）。
 */
export const FIELD_LABEL_MAP = {
  babyId: '宝妈姓名',
  customerId: '宝宝胞胎数',
  fetusNumber: '宝宝姓名',
  gender: '宝宝性别',
  deliveryHospital: '分娩医院',
  birthDate: '出生日期',
  birthWeight: '出生体重',
  birthHeight: '出生身高',
  headCircumference: '头围',
  deliveryMethod: '出生方式',
  vaccinationRecords: '接种疫苗',
  remarks: '备注信息',
  photoPath: '添加照片',
  recordTime: '记录时间',
  stoolColor: '大便颜色',
  stoolConsistency: '大便性状',
  stoolAmount: '大便量',
  diaperChangeCount: '换尿不湿次数',
  urine: '小便情况',
  urineCount: '小便次数',
  abnormalCondition: '异常情况',
  notes: '备注信息',
  photoList: '照片',
  medicineName: '药名',
  dosage: '用量',
  administrationMethod: '用药方法',
  waterVolume: '用水冲服',
  feedingMethod: '进食方式',
  feedingDuration: '进食时长',
  milkAmount: '喂奶量',
  waterAmount: '喂水量',
  roomTemperature: '房间温度',
  roomHumidity: '房间湿度',
  bathDuration: '洗澡时长',
  bodyTemperature: '体温',
  motherBabySendTime: '母婴同房送去时间',
  motherBabyReceiveTime: '母婴同房接回时间',
  temperature: '体温',
  height: '身高',
  weight: '重量',
  chestCircumference: '胸围',
  jaundiceValue: '黄疸值',
  heartRate: '心跳',
  respiratoryRate: '呼吸频率',
  sound: '声音',
  skinColor: '肤色',
  allergyHistory: '过敏史',
  sleepDuration: '睡眠时长',
  shift: '班次',
  head: '头部情况',
  fontanelle: '囟门情况',
  eyes: '眼部情况',
  nose: '鼻部情况',
  mouth: '口腔情况',
  face: '面部情况',
  neck: '颈部情况',
  abdomen: '腹部情况',
  umbilicus: '脐部情况',
  genitals: '生殖器情况',
  limbs: '四肢情况',
  muscleTone: '肌张力',
  rashLocation: '红疹部位',
  hemangiomaLocation: '血管瘤部位',
  mongolianSpotLocation: '蒙古斑部位',
  imageInfo: '图片信息',
  checkinTemperature: '入住体温',
  checkinWeight: '入住重量',
  systolicPressure: '收缩压',
  diastolicPressure: '舒张压',
  bloodSugar: '血糖',
  bloodPressure: '血压',
  sleepCondition: '睡眠情况',
  dietCondition: '饮食情况',
  appetite: '食欲',
  breastCondition: '乳房情况',
  milkCondition: '乳汁情况',
  nippleCondition: '乳头情况',
  moodCondition: '情绪情况',
  uterineCondition: '宫体情况',
  lochiaCondition: '恶露情况',
  lochiaColor: '恶露颜色',
  diastasisRecti: '腹直肌分离',
  woundCondition: '伤口情况',
  hemorrhoids: '痔疮情况',
  lowerLimbEdema: '下肢水肿情况',
  medication: '用药情况',
  roomNumber: '入住房号',
  deliveryDays: '分娩天数',
  digestiveSystem: '消化系统',
  bodyFeeling: '体感状况',
  lumbarSacralCondition: '腰骶情况',
}

/**
 * 将字段英文 key 转换为护理配置展示中文标题。
 *
 * @param {string} fieldName 字段名
 * @returns {string} 中文标题
 */
export function getFieldLabel(fieldName) {
  return FIELD_LABEL_MAP[fieldName] || ''
}

/**
 * 拉取指定业务表的动态字段启用配置并转换为 `{ fieldName: boolean }` 映射。
 *
 * @param {string} tableName 业务表名
 * @returns {Promise<Record<string, boolean>>} 字段启用状态映射表
 */
export async function loadEnabledFieldMap(tableName) {
  const list = await fetchFieldConfig(tableName)
  const map = {}
  if (Array.isArray(list)) {
    list.forEach((item) => {
      if (item && item.fieldName) {
        map[item.fieldName] = Boolean(item.isEnabled)
      }
    })
  }
  return map
}

/**
 * 格式化当前日期时间（YYYY-MM-DD HH:mm:ss 或 YYYY-MM-DD HH:mm）。
 *
 * @param {Date} [date=new Date()] 日期对象
 * @param {boolean} [withSeconds=true] 是否包含秒
 * @returns {string} 格式化后的日期时间字符串
 */
export function formatDateTime(date = new Date(), withSeconds = true) {
  const pad = (n) => String(n).padStart(2, '0')
  const y = date.getFullYear()
  const m = pad(date.getMonth() + 1)
  const d = pad(date.getDate())
  const hh = pad(date.getHours())
  const mm = pad(date.getMinutes())
  const ss = pad(date.getSeconds())
  return withSeconds ? `${y}-${m}-${d} ${hh}:${mm}:${ss}` : `${y}-${m}-${d} ${hh}:${mm}`
}

/**
 * 格式化当前日期（YYYY-MM-DD）。
 *
 * @param {Date} [date=new Date()] 日期对象
 * @returns {string} 格式化后的日期字符串
 */
export function formatDate(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

/**
 * 拆分逗号分隔的图片 URL 字符串为有效 URL 数组。
 *
 * @param {string | string[] | undefined | null} raw 原始图片值
 * @returns {string[]} 图片 URL 数组
 */
export function parsePhotoUrls(raw) {
  if (!raw) return []
  if (Array.isArray(raw)) return raw.filter(Boolean)
  return String(raw)
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
}

/**
 * 调用微信相册/相机选择图片并逐张上传至 OSS，返回上传成功的 URL 数组。
 *
 * @param {number} [count=9] 最多可选图片张数
 * @returns {Promise<string[]>} 上传成功的远程图片 URL 列表
 */
export function chooseAndUploadPhotos(count = 9) {
  return new Promise((resolve) => {
    uni.chooseMedia({
      count,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      success: async (res) => {
        const files = res.tempFiles || []
        if (!files.length) {
          resolve([])
          return
        }
        uni.showLoading({ title: '上传中...', mask: true })
        const urls = []
        try {
          for (const file of files) {
            const url = await uploadImageToOss(file.tempFilePath)
            if (url) urls.push(url)
          }
        } catch (err) {
          uni.showToast({ title: err?.message || '部分图片上传失败', icon: 'none' })
        } finally {
          uni.hideLoading()
        }
        resolve(urls)
      },
      fail: () => resolve([]),
    })
  })
}

/**
 * 预览图片列表。
 *
 * @param {string[]} urls 图片地址数组
 * @param {number | string} [current=0] 当前下标或当前图片地址
 * @returns {void}
 */
export function previewPhotoList(urls, current = 0) {
  if (!Array.isArray(urls) || !urls.length) return
  const currentUrl = typeof current === 'number' ? urls[current] || urls[0] : current
  uni.previewImage({
    urls,
    current: currentUrl,
  })
}
