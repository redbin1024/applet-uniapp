import { getStorageItem, removeStorageItem, setStorageItem } from './storage.js'

export const LOGIN_PATH = '/pages/newLogin/login/login'
export const HOME_PATH = '/pages/freshIndex/index'

const profileKeys = ['phone', 'tenantId', 'userId', 'companyName', 'roleCode', 'isRoomSystem', 'businessType', 'permissions']
let navigatingToLogin = false
let tokenReader = null
let sessionResetHandler = null

/**
 * 注册 Pinia 会话 Store 的内存同步钩子，避免与请求层形成循环依赖。
 *
 * @param {{ readToken?: () => string, onReset?: () => void }} hooks 同步钩子集合
 * @returns {void}
 */
export function bindSessionBridge(hooks = {}) {
  tokenReader = typeof hooks.readToken === 'function' ? hooks.readToken : null
  sessionResetHandler = typeof hooks.onReset === 'function' ? hooks.onReset : null
}

/**
 * 读取当前登录令牌（优先读 Pinia 内存态，冷启动回退持久化存储）。
 *
 * @returns {string} 登录令牌
 */
export function readToken() {
  if (tokenReader) {
    const inMemory = tokenReader()
    if (inMemory) return inMemory
  }
  return String(getStorageItem('token', '') || '')
}

/**
 * 持久化写入或清除登录令牌。
 *
 * @param {string} token 登录令牌
 * @returns {void}
 */
export function writeToken(token) {
  if (!token) removeStorageItem('token')
  else setStorageItem('token', token)
}

/**
 * 从持久化存储恢复员工基础资料。
 *
 * @returns {Record<string, any>} 员工资料字典
 */
export function readProfile() {
  const profile = {}
  for (const key of profileKeys) profile[key] = getStorageItem(key, '')
  return profile
}

/**
 * 将员工基础资料写入持久化存储。
 *
 * @param {Record<string, any>} profile 员工资料对象
 * @returns {void}
 */
export function writeProfile(profile) {
  for (const key of profileKeys) {
    if (profile?.[key] == null) removeStorageItem(key)
    else setStorageItem(key, profile[key])
  }
}

/**
 * 读取持久化的订阅消息模板 ID。
 *
 * @returns {string} 模板 ID
 */
export function readBirthdayTemplateId() {
  return String(getStorageItem('tmplIds', '') || '')
}

/**
 * 持久化写入或清除订阅消息模板 ID。
 *
 * @param {string} templateId 模板 ID
 * @returns {void}
 */
export function writeBirthdayTemplateId(templateId) {
  if (!templateId) removeStorageItem('tmplIds')
  else setStorageItem('tmplIds', templateId)
}

/**
 * 读取持久化的微信用户扩展信息。
 *
 * @returns {Record<string, any>} 用户扩展信息
 */
export function readUserInfo() {
  const raw = getStorageItem('userInfo', null)
  return raw && typeof raw === 'object' ? raw : {}
}

/**
 * 持久化写入微信用户扩展信息。
 *
 * @param {Record<string, any>} userInfo 用户信息对象
 * @returns {void}
 */
export function writeUserInfo(userInfo) {
  if (!userInfo || typeof userInfo !== 'object') removeStorageItem('userInfo')
  else setStorageItem('userInfo', userInfo)
}

/**
 * 清除全部会话相关持久化键值（含历史临时键清理）。
 *
 * @returns {void}
 */
export function clearSession() {
  for (const key of ['token', 'refreshIf', 'tmplIds', 'customerOperateBO', 'eventId', 'signatureImage', ...profileKeys]) {
    removeStorageItem(key)
  }
}

/**
 * 会话失效处理：清空持久化和 Pinia 内存态并安全跳转登录页。
 *
 * @returns {void}
 */
export function expireSession() {
  clearSession()
  sessionResetHandler?.()
  if (typeof getCurrentPages !== 'function' || typeof uni === 'undefined') return
  const pages = getCurrentPages()
  const current = pages[pages.length - 1]?.route
  if (navigatingToLogin || '/' + current === LOGIN_PATH) return
  navigatingToLogin = true
  uni.reLaunch({
    url: LOGIN_PATH,
    complete: () => { navigatingToLogin = false },
  })
}
