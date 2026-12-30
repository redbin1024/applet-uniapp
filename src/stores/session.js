import { defineStore } from 'pinia'
import { getEmployee, signIn } from '../api/employee.js'
import { pinia } from './index.js'
import { getAppFlowStore } from './app-flow.js'
import {
  bindSessionBridge,
  clearSession,
  readBirthdayTemplateId,
  readProfile,
  readToken,
  readUserInfo,
  writeBirthdayTemplateId,
  writeProfile,
  writeToken,
  writeUserInfo,
} from './session-storage.js'

const businessRoles = new Set([
  'BOSS',
  'ADMIN',
  'SALES_MANAGER',
  'APP_SUPER_ADMIN',
  'SUPERADMIN',
  'SALES',
  'POSTPARTUM',
])

const aiFollowUpRoles = new Set([
  'BOSS',
  'ADMIN',
  'SALES_MANAGER',
  'APP_SUPER_ADMIN',
  'SUPERADMIN',
  'SALES',
])

const salesKnowledgeManageRoles = new Set([
  'SALES_MANAGER',
  'BOSS',
  'ADMIN',
  'APP_SUPER_ADMIN',
  'SUPERADMIN',
  'TENANT_ADMIN',
])

export const SALES_KNOWLEDGE_MANAGE_PERMISSION = 'ai:customer-sales-knowledge:manage'

/**
 * 归一化后端返回的权限列表字段，兼容 permissions / perms / permissionList。
 *
 * @param {Record<string, any> | null | undefined} profile 员工资料对象
 * @returns {string[]} 字符串权限数组
 */
function normalizeProfilePermissions(profile) {
  const source =
    profile?.permissions ??
    profile?.perms ??
    profile?.permissionList ??
    profile?.menuPermissions
  if (!Array.isArray(source)) return []
  return source
    .filter(item => item !== undefined && item !== null && String(item).trim() !== '')
    .map(item => String(item).trim())
}

/**
 * 归一化员工资料，将权限字段统一写入 profile.permissions。
 *
 * @param {Record<string, any> | null | undefined} profile 原始员工资料
 * @returns {Record<string, any>} 归一化后的员工资料
 */
function normalizeProfile(profile) {
  if (!profile || typeof profile !== 'object') return {}
  const next = { ...profile }
  const perms = normalizeProfilePermissions(next)
  if (perms.length) next.permissions = perms
  else if (!Array.isArray(next.permissions)) delete next.permissions
  return next
}

/**
 * 会话与用户身份 Pinia Store（全工程唯一身份数据源，内部自动同步持久化层）。
 */
export const useSessionStore = defineStore('session', {
  state: () => ({
    token: readToken(),
    profile: readProfile(),
    birthdayTemplateId: readBirthdayTemplateId(),
    userInfo: readUserInfo(),
  }),
  getters: {
    role: state => state.profile.roleCode || '',
    tenantId: state => state.profile.tenantId || '',
    userId: state => state.profile.userId || '',
    companyName: state => state.profile.companyName || '',
    phone: state => state.profile.phone || '',
    permissions: state => normalizeProfilePermissions(state.profile),
    internal: state => state.profile.businessType === 'INTERNAL_SALES',
    isRoomSystem: state => [true, 'true'].includes(state.profile.isRoomSystem),
    isLoggedIn: state => Boolean(state.token),
    isBusinessRole() {
      return businessRoles.has(this.role) || this.isInternalAdmin
    },
    isSalesAdmin() {
      return ['ADMIN', 'APP_SUPER_ADMIN', 'BOSS'].includes(this.role)
    },
    isInternalAdmin() {
      return this.internal && (this.isSalesAdmin || ['SUPERADMIN', 'superadmin'].includes(this.role))
    },
    canManageChannels() {
      return this.isInternalAdmin
    },
    canEditInternalLeads() {
      return this.internal && ['SALES', 'SALES_MANAGER'].includes(this.role)
    },
    followUpHistoryOnly() {
      return String(this.tenantId) === '818801'
    },
    canViewTrajectory() {
      return this.isInternalAdmin || (this.internal && this.role === 'SALES_MANAGER')
    },
    canUseFollowUpAi() {
      return Boolean(this.token) && aiFollowUpRoles.has(this.role)
    },
    canAccessSalesKnowledge() {
      return Boolean(this.token) && salesKnowledgeManageRoles.has(this.role)
    },
    canManageSalesKnowledge() {
      if (!this.token) return false
      if (salesKnowledgeManageRoles.has(this.role)) return true
      return (
        this.permissions.includes(SALES_KNOWLEDGE_MANAGE_PERMISSION) ||
        this.permissions.includes('*:*:*')
      )
    },
  },
  actions: {
    /**
     * 从持久化层恢复会话状态，并确保与底层请求桥接保持绑定。
     *
     * @returns {void}
     */
    restore() {
      this.token = readToken()
      this.profile = readProfile()
      this.birthdayTemplateId = readBirthdayTemplateId()
      this.userInfo = readUserInfo()
    },

    /**
     * 直接更新登录令牌并同步持久化（用于客户侧静默登录等场景）。
     *
     * @param {string} token 登录令牌
     * @returns {void}
     */
    setToken(token) {
      this.token = token || ''
      writeToken(this.token)
    },

    /**
     * 更新员工基础资料并同步持久化。
     *
     * @param {Record<string, any>} profile 员工资料对象
     * @returns {void}
     */
    setProfile(profile) {
      const next = normalizeProfile(profile)
      writeProfile(next)
      this.profile = next
    },

    /**
     * 更新订阅消息模板 ID 并同步持久化。
     *
     * @param {string} templateId 微信订阅消息模板 ID
     * @returns {void}
     */
    setBirthdayTemplateId(templateId) {
      this.birthdayTemplateId = templateId || ''
      writeBirthdayTemplateId(this.birthdayTemplateId)
    },

    /**
     * 更新微信用户扩展资料并同步持久化。
     *
     * @param {Record<string, any>} info 用户信息对象
     * @returns {void}
     */
    setUserInfo(info) {
      const next = info && typeof info === 'object' ? { ...info } : {}
      this.userInfo = next
      writeUserInfo(next)
    },

    /** 旧版本会话在显示首页前补全业务类型。 */
    async refreshEmployee() {
      const token = this.token
      // 当前会话走统一的 401 处理，只有登录验证新凭证时才显式传 token。
      const employee = await getEmployee()
      if (token && this.token === token) this.setProfile(employee)
    },
    /**
     * 使用手机号与密码完成员工端登录并拉取员工资料。
     *
     * @param {Record<string, any>} credentials 登录凭据
     * @returns {Promise<void>}
     */
    async login(credentials) {
      const { code } = await uni.login()
      if (!code) throw new Error('获取微信登录凭证失败')
      const { appId } = uni.getAccountInfoSync().miniProgram
      const token = await signIn({ ...credentials, code, appid: appId })
      const profile = normalizeProfile(await getEmployee(token))
      try {
        writeProfile(profile)
        writeToken(token)
      } catch (error) {
        this.logout()
        throw error
      }
      this.setBirthdayTemplateId('')
      getAppFlowStore().reset()
      this.token = token
      this.profile = profile
    },

    /**
     * 仅重置 Pinia 内存会话及临时流转态（供 401 过期回调调用）。
     *
     * @returns {void}
     */
    clearInMemory() {
      this.token = ''
      this.profile = {}
      this.birthdayTemplateId = ''
      getAppFlowStore().reset()
    },

    /**
     * 主动退出登录，清理持久化会话与 Pinia 内存态。
     *
     * @returns {void}
     */
    logout() {
      clearSession()
      this.clearInMemory()
    },
  },
})

/**
 * 在非组件模块中获取全局唯一的 session Store 实例，并自动完成与请求层的桥接绑定。
 *
 * @returns {ReturnType<typeof useSessionStore>} session Store 实例
 */
export function getSessionStore() {
  const store = useSessionStore(pinia)
  bindSessionBridge({
    readToken: () => store.token,
    onReset: () => store.clearInMemory(),
  })
  return store
}
