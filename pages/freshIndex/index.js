// pages/freshIndex/index.js
const request = require('../../utils/request.js').default;
const api = require('../../config/api.js');
const { getShareConfig, getTimelineConfig } = require('../../config/share.js');
const app = getApp();

/** 有权限访问主页面的角色列表 */
const MAIN_PAGE_ROLES = ['SALES', 'BOSS', 'SALES_MANAGER', 'ADMIN', 'POSTPARTUM'];
const AI_ASSISTANT_ROLES = ['SALES', 'BOSS', 'SALES_MANAGER', 'ADMIN', 'APP_SUPER_ADMIN', 'SUPERADMIN'];

/**
 * 根据角色代码计算权限类型
 * 1 = 管理员/老板  2 = 销售  3 = 其他
 */
function resolveCodeType(roleCode) {
  if (['ADMIN', 'APP_SUPER_ADMIN', 'BOSS', 'SALES_MANAGER'].includes(roleCode)) return 1;
  if (['SALES'].includes(roleCode)) return 2;
  return 3;
}

Page({

  /** 页面初始数据 */
  data: {
    // 角色与权限
    roleCode: '',        // 当前用户角色代码
    codeType: 3,         // 权限类型：1管理员 2销售 3其他
    showMainPage: false, // 是否显示主功能页（非护士/厨师角色）
    aiAssistantEnabled: false, // 是否显示 AI 经营助手

    // 企业信息
    companyName: '',     // 公司名称
    isRoomSystem: false, // 是否业务管理系统模式

    // 导航栏尺寸（自定义导航栏适配）
    statusBarHeight: 0,
    navBarHeight: 44,

    // 护理端数据
    nurseList: [],       // 在院客户列表
    nurseStats: null,    // 护理统计数据（宝妈/宝宝/异常/正常人数）
    searchKeyword: '',   // 客户姓名搜索关键词

    // 操作菜单状态
    showCustomMenu: false,   // 是否展示客户操作菜单
    selectedCustomer: {},    // 当前选中的客户信息
  },

  // ─────────────────────────────────────────────
  // 生命周期
  // ─────────────────────────────────────────────

  /** 页面加载：获取系统信息，计算自定义导航栏高度 */
  onLoad() {
    const sysInfo = wx.getSystemInfoSync();
    let navBarHeight = 44;
    try {
      const menuBtn = wx.getMenuButtonBoundingClientRect();
      navBarHeight = menuBtn.height + (menuBtn.top - sysInfo.statusBarHeight) * 2;
    } catch (err) {
      console.warn('[freshIndex] 获取胶囊按钮信息失败:', err);
    }
    this.setData({
      statusBarHeight: sysInfo.statusBarHeight,
      navBarHeight,
    });
  },

  /** 页面显示：每次进入页面刷新用户状态和数据 */
  onShow() {
    this._initUserState();
    this._fetchNurseData();
    this._fetchWxTemplate();

    // 在全局转发配置基础上覆盖标题，确保包含最新的 companyName 状态
    const shareTitle = this.data.isRoomSystem ? '业务管理系统' : (this.data.companyName || '宝妈小叮当');
    this.onShareAppMessage = () => getShareConfig({ title: shareTitle });
    this.onShareTimeline = () => getTimelineConfig({ title: shareTitle });
  },

  // ─────────────────────────────────────────────
  // 初始化逻辑
  // ─────────────────────────────────────────────

  /** 初始化用户角色与页面权限状态 */
  _initUserState() {
    const roleCode = wx.getStorageSync('roleCode') || '';
    const companyName = wx.getStorageSync('companyName') || '';
    const isRoomSystemRaw = wx.getStorageSync('isRoomSystem');
    const isRoomSystem = isRoomSystemRaw === true || isRoomSystemRaw === 'true';

    this.setData({
      roleCode,
      codeType: resolveCodeType(roleCode),
      companyName,
      isRoomSystem,
      showMainPage: MAIN_PAGE_ROLES.includes(roleCode),
      aiAssistantEnabled: AI_ASSISTANT_ROLES.includes(roleCode),
    });
  },

  /** 拉取护理端所需数据（仅护理角色需要，但提前加载不影响其他角色） */
  _fetchNurseData() {
    this._getNurseList();
    this._getNurseStats();
  },

  // ─────────────────────────────────────────────
  // 护理端数据请求
  // ─────────────────────────────────────────────

  /** 查询在院客户护理列表 */
  _getNurseList() {
    const params = { momName: this.data.searchKeyword };
    request.get(api.getNurseList, params).then(res => {
      if (res.data.code === 200) {
        this.setData({ nurseList: res.data.data || [] });
      } else {
        this._showToast(res.data.msg);
      }
    }).catch(err => {
      console.error('[freshIndex] 获取护理列表失败:', err);
    });
  },

  /** 获取护理端头部统计信息（宝妈/宝宝/异常/正常人数） */
  _getNurseStats() {
    request.get(api.getCareTopInfo).then(res => {
      if (res.data.code === 200) {
        this.setData({ nurseStats: res.data.data });
      } else {
        this._showToast(res.data.msg);
      }
    }).catch(err => {
      console.error('[freshIndex] 获取护理统计失败:', err);
    });
  },

  /** 获取微信消息推送模板并缓存 */
  _fetchWxTemplate() {
    request.get(api.getTemplateByType, { type: 'birthday' }).then(res => {
      if (res.data.code === 200) {
        wx.setStorageSync('tmplIds', res.data.data?.templateId || '');
      }
    }).catch(err => {
      console.warn('[freshIndex] 获取消息模板失败:', err);
    });
  },

  // ─────────────────────────────────────────────
  // 护理端交互事件
  // ─────────────────────────────────────────────

  /** 搜索框输入事件：实时搜索客户 */
  onSearchInput(e) {
    this.setData({ searchKeyword: e.detail.value });
    this._getNurseList();
  },

  /**
   * 点击客户卡片：展示操作菜单
   * @param {Object} e - 携带 data-id / data-name / data-start / data-end
   */
  onCardTap(e) {
    const { id: customerId, name: customerName, start: startDate, end: endDate } = e.currentTarget.dataset;
    this.setData({
      showCustomMenu: true,
      selectedCustomer: { customerId, customerName, startDate, endDate },
    });
  },

  /** 关闭操作菜单 */
  onCustomMenuClose() {
    this.setData({
      showCustomMenu: false,
      selectedCustomer: {},
    });
  },

  /**
   * 点击添加按钮：跳转到新增护理记录页
   * 使用 catchtap 阻止事件冒泡，避免触发卡片的 onCardTap
   */
  onAddBtnTap(e) {
    const item = e.currentTarget.dataset.item;
    wx.navigateTo({
      url: `/sub-pages/nurse-sub/nurse/baby/babyMessage/index?customerId=${item.customerId}&customerName=${item.customerName}`,
    });
  },

  // ─────────────────────────────────────────────
  // 主页面事件
  // ─────────────────────────────────────────────

  /** 跳转到设置页 */
  onInstallTap() {
    wx.navigateTo({
      url: '/pages/setting/setting',
    });
  },

  /** 跳转至物料库存主页 */
  onGoMaterial() {
    wx.navigateTo({
      url: '/sub-pages/material-sub/material/index/index',
    });
  },

  /** 退出登录：弹窗确认后清除本地缓存并跳转登录页 */
  onQuitTap() {
    wx.showModal({
      title: '提示',
      content: '确定要退出当前账号吗？',
      success: (res) => {
        if (!res.confirm) return;
        const keys = ['phone', 'token', 'tenantId', 'userId', 'companyName', 'roleCode', 'refreshIf'];
        keys.forEach(key => wx.removeStorageSync(key));
        wx.redirectTo({ url: '/pages/newLogin/login/login' });
      },
      fail: (err) => {
        console.error('[freshIndex] 退出弹窗失败:', err);
      },
    });
  },

  // ─────────────────────────────────────────────
  // 工具方法
  // ─────────────────────────────────────────────

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage(options) {
    const title = this.data.isRoomSystem ? '业务管理系统' : (this.data.companyName || '宝妈小叮当');
    return {
      title: title,
      path: '/pages/freshIndex/index'
    };
  },

  /**
   * 分享到朋友圈
   */
  onShareTimeline() {
    const title = this.data.isRoomSystem ? '业务管理系统' : (this.data.companyName || '宝妈小叮当');
    return {
      title: title,
      path: '/pages/freshIndex/index'
    };
  },

  /** 展示轻提示 */
  _showToast(msg) {
    wx.showToast({ title: msg || '操作失败', icon: 'none', duration: 2000 });
  },

});