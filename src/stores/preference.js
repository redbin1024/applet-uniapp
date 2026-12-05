import { defineStore } from 'pinia'
import { pinia } from './index.js'
import { getStorageItem, removeStorageItem, setStorageItem } from './storage.js'

const REMEMBER_ACCOUNT_KEY = 'rememberPass'
const SAVED_USERNAME_KEY = 'savedUserName'
const LEGACY_PASSWORD_KEY = 'savedPassWord'
const LAUNCH_LOGS_KEY = 'logs'

/**
 * 用户本地偏好与历史记录 Store（由 Store 内部统一负责持久化）。
 */
export const usePreferenceStore = defineStore('preference', {
  state: () => ({
    rememberAccount: Boolean(getStorageItem(REMEMBER_ACCOUNT_KEY, false)),
    savedUserName: String(getStorageItem(SAVED_USERNAME_KEY, '') || ''),
    launchLogs: Array.isArray(getStorageItem(LAUNCH_LOGS_KEY, []))
      ? getStorageItem(LAUNCH_LOGS_KEY, [])
      : [],
    supplementRefsMap: {},
  }),
  actions: {
    /**
     * 从持久化层重新加载登录记住账号偏好，并清理历史遗留明文密码键。
     *
     * @returns {void}
     */
    hydrateLoginPreference() {
      removeStorageItem(LEGACY_PASSWORD_KEY)
      this.rememberAccount = Boolean(getStorageItem(REMEMBER_ACCOUNT_KEY, false))
      this.savedUserName = this.rememberAccount
        ? String(getStorageItem(SAVED_USERNAME_KEY, '') || '')
        : ''
    },

    /**
     * 保存登录页“记住账号”开关与账号文本。
     *
     * @param {boolean} remember 是否记住账号
     * @param {string} userName 账号（手机号）
     * @returns {void}
     */
    saveLoginPreference(remember, userName = '') {
      this.rememberAccount = Boolean(remember)
      this.savedUserName = this.rememberAccount ? String(userName || '').trim() : ''
      setStorageItem(REMEMBER_ACCOUNT_KEY, this.rememberAccount)
      if (this.rememberAccount && this.savedUserName) {
        setStorageItem(SAVED_USERNAME_KEY, this.savedUserName)
      } else {
        removeStorageItem(SAVED_USERNAME_KEY)
      }
      removeStorageItem(LEGACY_PASSWORD_KEY)
    },

    /**
     * 读取指定键下的 AI 知识库补充去重记录列表。
     *
     * @param {string} storageKey 按租户和用户隔离的键名
     * @returns {string[]} 已提交过的引用键列表
     */
    getSupplementRefs(storageKey) {
      if (!storageKey) return []
      if (!Array.isArray(this.supplementRefsMap[storageKey])) {
        const stored = getStorageItem(storageKey, [])
        this.supplementRefsMap[storageKey] = Array.isArray(stored) ? stored : []
      }
      return this.supplementRefsMap[storageKey]
    },

    /**
     * 写入指定键下的 AI 知识库补充去重记录列表并持久化。
     *
     * @param {string} storageKey 按租户和用户隔离的键名
     * @param {string[]} refs 已提交过的引用键列表
     * @returns {void}
     */
    setSupplementRefs(storageKey, refs) {
      if (!storageKey) return
      const next = Array.isArray(refs) ? refs.slice() : []
      this.supplementRefsMap[storageKey] = next
      setStorageItem(storageKey, next)
    },

    /**
     * 刷新小程序启动日志列表。
     *
     * @returns {Array<number | string>} 日志时间戳列表
     */
    refreshLaunchLogs() {
      const stored = getStorageItem(LAUNCH_LOGS_KEY, [])
      this.launchLogs = Array.isArray(stored) ? stored : []
      return this.launchLogs
    },
  },
})

/**
 * 在非组件模块中获取全局唯一的 preference Store 实例。
 *
 * @returns {ReturnType<typeof usePreferenceStore>} preference Store 实例
 */
export function getPreferenceStore() {
  return usePreferenceStore(pinia)
}
