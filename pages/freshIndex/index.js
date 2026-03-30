
// pages/newIndex/index.js
const axios = require('../../utils/request.js').default;
const api = require('../../config/api.js');
const app = getApp();
Page({

  /**
   * 页面的初始数据
   */
  data: {
    topList: '',
    bgColor: '',
    roleCode: '',
    nurseList: [],
    showBtn: false,
    customerId: "",
    tabIndex: 0,
    name: '',
    momName: "",
    startDate: '',
    endDate: '',
    codeType: '',
    showCustomMenu: false,
    selectedCustomer: {},
    scrollViewHeight: 0,
    statusBarHeight: 0,
    navBarHeight: 44,
    companyName: '',
    isRoomSystem: false,
    showMainPage: false
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    const sysInfo = wx.getSystemInfoSync();
    let navBarHeight = 44;
    try {
      const menuButtonInfo = wx.getMenuButtonBoundingClientRect();
      navBarHeight = menuButtonInfo.height + (menuButtonInfo.top - sysInfo.statusBarHeight) * 2;
    } catch (err) { }

    this.setData({
      statusBarHeight: sysInfo.statusBarHeight,
      navBarHeight: navBarHeight
    });
  },

  onReady() {
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    let roleCode = wx.getStorageSync('roleCode')
    
    // 权限校验：控制主要模块页面的展示
    const validMainRoles = ['SALES', 'BOSS', 'SALES_MANAGER', 'ADMIN', 'POSTPARTUM'];
    let showMainPage = validMainRoles.includes(roleCode);

    let codeType = roleCode == 'ADMIN' || roleCode == 'APP_SUPER_ADMIN' || roleCode == 'BOSS' ? 1 : roleCode == 'SALES' || roleCode == 'SALES_MANAGER' ? 2 : 3
    let companyName = wx.getStorageSync('companyName')
    const _isRoomSystemRaw = wx.getStorageSync('isRoomSystem')
    let isRoomSystem = _isRoomSystemRaw === true || _isRoomSystemRaw === 'true'

    this.setData({
      roleCode: roleCode,
      codeType: codeType,
      companyName: companyName,
      isRoomSystem: isRoomSystem,
      showMainPage: showMainPage
    })

    this.getNurseList()
    this.getCareTopInfo()
    this.getTemplateByType()
  },

  /**
   * 生命周期函数--监听页面隐藏
   */

  getTemplateByType() {//微信消息推送模板配置相关接口
    let left = this
    let data = {
      type: 'birthday'
    }
    axios.get(api.getTemplateByType, data).then(res => {
      if (res.data.code == 200) {
        wx.setStorageSync('tmplIds', res.data.data.templateId)
      } else {

      }
    })
  },
  complaint() {
    wx.navigateTo({
      url: '/pages/complaint/complaintList/complaint?ifType=' + this.data.codeType,
    })
  },
  login() {
    wx.redirectTo({
      url: '/pages/newLogin/login/login',
    })
  },

  quit() {
    //退出
    wx.showModal({
      title: '提示',
      content: '确定要退出当前账号吗?',
      success: function (res) {
        if (res.confirm) {
          // 用户点击确定后的逻辑处理
          wx.removeStorageSync('phone')
          wx.removeStorageSync('token')
          wx.removeStorageSync('tenantId')
          wx.removeStorageSync('userId')
          wx.removeStorageSync('companyName')
          wx.removeStorageSync('roleCode')
          wx.removeStorageSync('refreshIf')
          wx.redirectTo({
            url: '/pages/newLogin/login/login',
          })
        } else if (res.cancel) {
          // 用户点击取消后的逻辑处理
        }
      },
      fail: function (err) {
        console.error('弹窗失败', err);
        // 弹窗失败的错误处理
      }
    });
  },

  getNurseList() {//查询宝妈护理列表
    let left = this
    let data = {
      momName: left.data.momName
    }
    axios.get(api.getNurseList, data).then(res => {
      if (res.data.code == 200) {
        left.setData({
          nurseList: res.data.data,
        })
      } else {
        wx.showToast({
          title: res.data.msg,
          icon: 'none',
          duration: 2000//持续的时间
        })
      }
    })
  },
  bindInput(e) {
    let value = e.detail.value
    this.setData({
      momName: value
    })
    this.getNurseList()
  },

  addClick(e) {
    let item = e.currentTarget.dataset.item
    wx.navigateTo({
      url: '/sub-pages/nurse-sub/nurse/baby/babyMessage/index?customerId=' + item.customerId + '&customerName=' + item.customerName,
    })
  },
  next(e) {
    let customerId = e.currentTarget.dataset.id
    let name = e.currentTarget.dataset.name
    let startDate = e.currentTarget.dataset.start
    let endDate = e.currentTarget.dataset.end
    this.setData({
      customerId: customerId,
      name: name,
      endDate: endDate,
      startDate: startDate,
      showCustomMenu: true,
      selectedCustomer: {
        customerId: customerId,
        customerName: name,
        endDate: endDate
      }
    })
  },
  // 隐藏customMenu
  hideCustomMenu() {
    this.setData({
      showCustomMenu: false,
      selectedCustomer: {}
    })
  },
  getCareTopInfo() {//护理端-获取头部统计信息
    let left = this
    axios.get(api.getCareTopInfo).then(res => {
      if (res.data.code == 200) {
        left.setData({
          topList: res.data.data,
        })
      } else {
        wx.showToast({
          title: res.data.msg,
          icon: 'none',
          duration: 2000//持续的时间
        })
      }
    })
  },
})