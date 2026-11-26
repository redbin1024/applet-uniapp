// pages/internalRhyme/internalRhyme.js
const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
const AUTH = require('../../../utils/auth.js');
const agreements = require('./agreements.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    open: false,
    msg: '',
    showIndex: null,//打开弹窗的对应下标
    height: '',//屏幕高度
    userName: '',
    passWord: '',
    wzColor: '#0f172a',
    bgColor: '#f8fafc',
    code: '',
    checkedShow: false,
    rememberPass: false,
    showAgreementConfirm: false,//协议同意确认弹窗
    agreementDocument: null,
    canOpenPrivacyContract: typeof wx.openPrivacyContract === 'function',
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.getLogin();
    let rememberPass = wx.getStorageSync('rememberPass') || false;
    if (rememberPass) {
      this.setData({
        rememberPass: true,
        userName: wx.getStorageSync('savedUserName') || '',
        passWord: wx.getStorageSync('savedPassWord') || ''
      });
    }
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {

  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide() {

  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {

  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh() {

  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom() {

  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {

  },
  viewTerms() {
    this.setData({ agreementDocument: agreements.terms });
  },
  viewPrivacy() {
    this.setData({ agreementDocument: agreements.privacy });
  },
  closeAgreementDocument() {
    this.setData({ agreementDocument: null });
  },
  openPrivacyGuide() {
    wx.openPrivacyContract({
      fail() {
        wx.showToast({ title: '暂时无法打开隐私保护指引', icon: 'none' });
      },
    });
  },
  bindInput(e) {//输入框
    let name = e.currentTarget.dataset.name
    let value = e.detail.value
    this.setData({
      [`${name}`]: value
    })
  },
  onPageScroll: function (e) {
    // if (e.scrollTop > 0) {
    //   this.setData({
    //     bgColor: '#ffffff'
    //   })
    // } else if (e.scrollTop < 2) {
    //   this.setData({
    //     bgColor: ''
    //   })
    // }
  },
  register() {
    wx.navigateTo({
      url: '/pages/register/register',
    })
  },
  log() {
    if (this.data.userName == '') {
      wx.showToast({
        title: '请填写账号',
        icon: 'none',
        duration: 2000//持续的时间
      })
      return
    }
    if (this.data.passWord == '') {
      wx.showToast({
        title: '请填写密码',
        icon: 'none',
        duration: 2000//持续的时间
      })
      return
    }
    // 未勾选协议时，弹窗询问是否同意，不自动勾选
    if (!this.data.checkedShow) {
      this.setData({
        showAgreementConfirm: true
      })
      return
    }
    this.apply()
  },
  cancelAgreement() {//弹窗取消：不勾选、不登录
    this.setData({
      showAgreementConfirm: false
    })
  },
  confirmAgreement() {//弹窗同意：勾选协议并登录
    this.setData({
      showAgreementConfirm: false,
      checkedShow: true
    })
    this.apply()
  },
  apply() {//登录
    let left = this
    wx.login({
      success(response) {
        let data = {
          phone: left.data.userName,
          password: left.data.passWord,
          clientId: '428a8310cd442757ae699df5d894f051',
          grantType: 'sales',
          code: response.code,
          appid: wx.getAccountInfoSync().miniProgram.appId,
        }
        axios.post(api.salesLogin, data).then(res => {
          if (res.data.code == 200) {
            wx.setStorageSync('token', res.data.data.access_token)

            if (left.data.rememberPass) {
              wx.setStorageSync('rememberPass', true);
              wx.setStorageSync('savedUserName', left.data.userName);
              wx.setStorageSync('savedPassWord', left.data.passWord);
            } else {
              wx.setStorageSync('rememberPass', false);
              wx.removeStorageSync('savedUserName');
              wx.removeStorageSync('savedPassWord');
            }
            wx.showLoading({
              title: '登录中...',
              mask: true,
              duration: 1000,
            })
            setTimeout(() => {
              left.loginDetail()
            }, 1000)
          } else {
            left.setData({
              msg: res.data.msg,
              showIndex: 1
            })
            setTimeout(() => {
              left.setData({
                showIndex: null
              })
            }, 3000)
          }
        })
      }
    })

  },
  getLogin() {
    const _this = this
    wx.login({
      success: function (res) {
        _this.setData({
          code: res.code
        })
      }
    })
  },
  radio() {
    this.setData({
      checkedShow: !this.data.checkedShow
    })
  },
  toggleRemember() {
    this.setData({
      rememberPass: !this.data.rememberPass
    });
  },
  goRegister() {
    wx.navigateTo({
      url: '/pages/newLogin/register/register',
    })
  },
  onReady() {
    var that = this;
    // 动态获取屏幕高度
    wx.getSystemInfo({
      success: (result) => {
        that.setData({
          height: result.windowHeight
        });
      },
    })
  },
  closePopup() {
    this.setData({
      showIndex: null
    })
  },
  loginDetail() {//登录
    axios.get(api.loginDetail).then(res => {
      if (res.data.code == 200 && res.data.data) {
        wx.setStorageSync('phone', res.data.data.phone)
        wx.setStorageSync('tenantId', res.data.data.tenantId)
        wx.setStorageSync('userId', res.data.data.userId)
        wx.setStorageSync('companyName', res.data.data.companyName)
        wx.setStorageSync('roleCode', res.data.data.roleCode)
        wx.setStorageSync('isRoomSystem', res.data.data.isRoomSystem)
        wx.redirectTo({
          url: '/pages/freshIndex/index',
        })
      } else {
        wx.redirectTo({
          url: '/pages/newLogin/login/login',
        })
      }
    })
  },
  switch() {
    this.setData({
      open: !this.data.open
    })
  },
})
