import { onLoad, onShareAppMessage, onShareTimeline } from '@dcloudio/uni-app'
import { HOME_PATH } from '../stores/session-storage.js'
import { getSessionStore } from '../stores/session.js'

/**
 * 注册页面微信转发好友与朋友圈分享配置。
 *
 * @param {Record<string, any>} [session] 可选会话 Store 对象
 * @param {() => string} [getTitle] 获取分享标题的回调
 * @returns {void}
 */
export function useShare(session, getTitle = () => '宝妈小叮当管理版') {
  const sessionObj = typeof session === 'object' && session !== null ? session : null
  const resolveTitle = typeof session === 'string' ? () => session : getTitle

  /**
   * 生成分享标题与封面图配置。
   *
   * @returns {{ title: string, imageUrl: string }} 分享参数
   */
  function config() {
    const isRoomSystem = Boolean(sessionObj?.isRoomSystem ?? getSessionStore().isRoomSystem)
    return {
      title: resolveTitle(),
      imageUrl: isRoomSystem
        ? '/static/assets/share/room-system-cover.jpg'
        : '/static/assets/share/not-login-cover.jpg',
    }
  }

  onLoad(() =>
    wx.showShareMenu({ withShareTicket: true, menus: ['shareAppMessage', 'shareTimeline'] }),
  )
  onShareAppMessage(() => ({ ...config(), path: HOME_PATH }))
  onShareTimeline(config)
}
