import { getCurrentInstance } from 'vue'
import { HOME_PATH } from '../stores/session-storage.js'
import { getSessionStore } from '../stores/session.js'

export const DEFAULT_SHARE_TITLE = '宝妈小叮当管理版'
export const SHARE_COVER = '/static/assets/share/not-login-cover.jpg'
export const ROOM_SYSTEM_SHARE_COVER = '/static/assets/share/room-system-cover.jpg'

/** 按页面组件内部实例保存页面级分享覆盖解析器，随实例销毁自动回收 */
const pageShareResolvers = new WeakMap()

/**
 * 判断传入对象是否为 session Store 或包含业务系统标识的会话对象。
 *
 * @param {unknown} value 待判断参数
 * @returns {boolean} 若为会话对象返回 true
 */
function isSessionLike(value) {
  return Boolean(
    value &&
      typeof value === 'object' &&
      ('$id' in value || 'isRoomSystem' in value || 'profile' in value),
  )
}

/**
 * 解析当前登录模式对应的转发封面路径。
 *
 * @param {Record<string, any> | null} [session] 可选会话对象
 * @returns {string} 代码包内绝对路径形式的封面图地址
 */
export function getShareCover(session) {
  const isRoomSystem = Boolean(session?.isRoomSystem ?? getSessionStore().isRoomSystem)
  return isRoomSystem ? ROOM_SYSTEM_SHARE_COVER : SHARE_COVER
}

/**
 * 将页面分享覆盖参数归一化为统一的配置解析函数。
 *
 * @param {Record<string, any> | string | ((options?: Record<string, any>) => Record<string, any> | string) | undefined} sessionOrConfig
 *   会话 Store、页面标题、分享配置对象或动态配置回调
 * @param {() => string} [getTitle] 获取分享标题的回调
 * @returns {(options?: Record<string, any>) => { session: Record<string, any> | null, title?: string, path?: string, imageUrl?: string, query?: string }}
 *   归一化后的解析函数
 */
function createShareResolver(sessionOrConfig, getTitle) {
  if (typeof sessionOrConfig === 'string') {
    return () => ({ session: null, title: sessionOrConfig })
  }

  if (typeof sessionOrConfig === 'function') {
    return options => {
      const result = sessionOrConfig(options)
      if (typeof result === 'string') return { session: null, title: result }
      if (result && typeof result === 'object') return { session: null, ...result }
      return { session: null }
    }
  }

  if (sessionOrConfig && typeof sessionOrConfig === 'object' && !isSessionLike(sessionOrConfig)) {
    return () => ({ session: null, ...sessionOrConfig })
  }

  const sessionObj = isSessionLike(sessionOrConfig) ? sessionOrConfig : null
  const resolveTitle = typeof getTitle === 'function' ? getTitle : null
  return () => ({
    session: sessionObj,
    title: resolveTitle ? resolveTitle() : undefined,
  })
}

/**
 * 构建指定页面的「转发给好友」最终配置（始终兜底标题、首页路径与动态封面图）。
 *
 * @param {object | null | undefined} instance Vue 组件内部实例（如 `this.$` 或 `getCurrentInstance()`）
 * @param {Record<string, any>} [options] 微信传入的转发事件参数
 * @returns {{ title: string, path: string, imageUrl: string }} 转发给好友配置对象
 */
export function resolvePageShareConfig(instance, options) {
  const resolver = instance ? pageShareResolvers.get(instance) : null
  const overrides = resolver ? resolver(options) || {} : {}
  const title = overrides.title || DEFAULT_SHARE_TITLE
  const path = overrides.path || HOME_PATH
  const imageUrl = overrides.imageUrl || getShareCover(overrides.session)
  return { title, path, imageUrl }
}

/**
 * 构建指定页面的「分享到朋友圈」最终配置（始终兜底标题与动态封面图）。
 *
 * @param {object | null | undefined} instance Vue 组件内部实例（如 `this.$` 或 `getCurrentInstance()`）
 * @param {Record<string, any>} [options] 微信传入的分享事件参数
 * @returns {{ title: string, imageUrl: string, query?: string }} 朋友圈分享配置对象
 */
export function resolvePageTimelineConfig(instance, options) {
  const resolver = instance ? pageShareResolvers.get(instance) : null
  const overrides = resolver ? resolver(options) || {} : {}
  const title = overrides.title || DEFAULT_SHARE_TITLE
  const imageUrl = overrides.imageUrl || getShareCover(overrides.session)
  return overrides.query ? { title, imageUrl, query: overrides.query } : { title, imageUrl }
}

/**
 * 为当前页面注册自定义的转发标题、路径或会话上下文；最终由全局分享 Mixin 统一合并封面图并输出给微信。
 *
 * @param {Record<string, any> | string | ((options?: Record<string, any>) => Record<string, any> | string)} [sessionOrConfig]
 *   可选会话 Store、静态标题、分享配置对象或动态配置回调
 * @param {() => string} [getTitle] 获取动态分享标题的回调
 * @param {object | null} [targetInstance] 可选目标组件实例（默认取当前 setup 实例，便于单测注入）
 * @returns {void}
 */
export function useShare(sessionOrConfig, getTitle, targetInstance = getCurrentInstance()) {
  if (!targetInstance) return
  pageShareResolvers.set(targetInstance, createShareResolver(sessionOrConfig, getTitle))
}

/**
 * 创建全局分享 Mixin，统一管理转发菜单和分享回调。内部销售账号仅允许分享首页。
 *
 * @returns {Record<string, Function>} Vue 全局 Mixin 对象
 */
export function createGlobalShareMixin() {
  return {
    onLoad() {
      if (this?.$mpType && this.$mpType !== 'page') return
      const isHome = this?.$scope?.route === HOME_PATH.slice(1)
      if (getSessionStore().internal && !isHome) {
        uni.hideShareMenu?.({ menus: ['shareAppMessage', 'shareTimeline'] })
        return
      }
      if (typeof wx !== 'undefined' && typeof wx.showShareMenu === 'function') {
        wx.showShareMenu({
          withShareTicket: true,
          menus: ['shareAppMessage', 'shareTimeline'],
          fail() {},
        })
      }
    },
    onShareAppMessage(options) {
      return resolvePageShareConfig(this?.$, options)
    },
    onShareTimeline(options) {
      return resolvePageTimelineConfig(this?.$, options)
    },
  }
}
