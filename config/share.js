/**
 * 全局转发（分享）配置
 *
 * 所有页面的转发卡片统一在这里维护，页面如需自定义只需覆盖 title / path，
 * 封面图等公共配置不要在各页面重复定义。
 */

/** 小程序首页 */
const HOME_PATH = '/pages/freshIndex/index';

/** 默认转发标题 */
const DEFAULT_TITLE = '宝妈小叮当管理版';

/**
 * 转发封面（5:4，位于 assets/share/not-login-cover.jpg）
 * 未登录时会被重定向到登录页，使用固定封面避免分享卡片截图为登录页
 */
const SHARE_COVER = '/assets/share/not-login-cover.jpg';

/** 默认转发配置 */
const DEFAULT_SHARE_CONFIG = {
  title: DEFAULT_TITLE,
  path: HOME_PATH,
  imageUrl: SHARE_COVER
};

/**
 * 获取转发配置
 * @param {Object} overrides 需要覆盖的字段，如 { title: '排房系统' }
 * @returns {Object} 可直接作为 onShareAppMessage 的返回值
 */
function getShareConfig(overrides = {}) {
  return Object.assign({}, DEFAULT_SHARE_CONFIG, overrides);
}

/**
 * 获取朋友圈分享配置
 * @param {Object} overrides 需要覆盖的字段，如 { title: '排房系统' }
 * @returns {Object} 可直接作为 onShareTimeline 的返回值
 */
function getTimelineConfig(overrides = {}) {
  const config = getShareConfig(overrides);
  return {
    title: config.title,
    imageUrl: config.imageUrl
  };
}

/**
 * 全局接管所有页面的转发（在 app.js 顶层调用一次）
 *
 * 小程序没有官方的全局分享配置，这里在页面注册前重写 Page，
 * 为所有页面（含分包）统一注入转发方法，保证每个页面转发都使用同一套配置；
 * 个别页面如需动态标题，可在 onShow 中重新赋值 this.onShareAppMessage（参考首页）。
 */
function setupGlobalShare() {
  const originalPage = Page;

  // 统一转发配置
  const onShareAppMessage = function () {
    return getShareConfig();
  };
  const onShareTimeline = function () {
    return getTimelineConfig();
  };

  Page = function (pageConfig) {
    const options = pageConfig || {};

    // 所有页面统一使用全局转发配置
    options.onShareAppMessage = onShareAppMessage;
    options.onShareTimeline = onShareTimeline;

    // 每个页面都展示「转发」「分享到朋友圈」入口
    const originalOnLoad = options.onLoad;
    options.onLoad = function () {
      wx.showShareMenu({
        withShareTicket: true,
        menus: ['shareAppMessage', 'shareTimeline'],
        fail() {}
      });
      if (typeof originalOnLoad === 'function') {
        return originalOnLoad.apply(this, arguments);
      }
    };

    return originalPage(options);
  };
}

module.exports = {
  HOME_PATH,
  DEFAULT_TITLE,
  SHARE_COVER,
  DEFAULT_SHARE_CONFIG,
  getShareConfig,
  getTimelineConfig,
  setupGlobalShare
};
