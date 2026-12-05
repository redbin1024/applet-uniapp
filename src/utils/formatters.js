const ROLE_LABELS = {
  BOSS: '老板',
  ADMIN: '管理员',
  SALES_MANAGER: '销售主管',
  NURSE: '护理',
  POSTPARTUM: '产康',
  CHEF: '厨师',
  MATERNITY_NANNY: '月嫂',
  SALES: '销售',
}

const LEAD_STAGE_LABELS = {
  NEW_LEAD: '新线索',
  PENDING_COMMUNICATION: '待再次沟通',
  INTERESTED: '有意向',
  DEAL_CLOSED: '已成交',
  INVALID_LEAD: '无效线索',
  SECONDARY_LEAD: '二次线索',
}

const OPERATION_TYPE_LABELS = {
  FOLLOW_UP: '跟进记录',
  CHANGE_STAGE: '修改线索阶段',
  CHANGE_ASSIGNMENT_STATUS: '修改分配状态',
  CHANGE_TAG: '修改标签',
}

const FIELD_TITLE_LABELS = {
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

const ROLE_PERMISSION_LABELS = {
  USER: '用户',
  CUSTOMER: '客户',
  STAFF: '员工',
  BOSS: '老板',
  SALES: '销售员工',
  SALES_MANAGER: '销售主管',
}

/** 将后端员工角色编码转换为中文名称 */
export function formatRoleCode(code) {
  return ROLE_LABELS[code] || ''
}

/** 将员工权限角色标识转换为中文名称 */
export function formatRolePermission(permission) {
  return ROLE_PERMISSION_LABELS[permission] || ''
}

/** 将护理表单字段标识转换为中文标题 */
export function formatFieldTitle(fieldName) {
  return FIELD_TITLE_LABELS[fieldName] || fieldName || ''
}

/** 将线索阶段编码转换为中文名称 */
export function formatLeadStage(stage) {
  return LEAD_STAGE_LABELS[stage] || ''
}

/** 将跟进操作类型编码转换为中文名称 */
export function formatOperationType(type) {
  return OPERATION_TYPE_LABELS[type] || ''
}

/** 将手机号中间四位脱敏隐藏 */
export function maskPhone(phone) {
  if (!phone || typeof phone !== 'string') return ''
  return `${phone.substring(0, 3)}****${phone.substring(7)}`
}

/** 将金额格式化为万级简写或整数字符串 */
export function formatWan(val) {
  const num = val ? Number.parseFloat(val) : 0
  if (Number.isNaN(num)) return '0'
  if (num >= 10000) {
    return `${(num / 10000).toFixed(1).replace(/\.0$/, '')}万`
  }
  return String(Math.round(num))
}
