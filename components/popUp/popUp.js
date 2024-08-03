// components/popUp/popUp.js
// packageA/pages/login/login.js
const axios = require('../../utils/request.js').default;
const api = require('../../config/api.js');
const AUTH = require('../../utils/auth.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    popUpShow:true
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {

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
  getPhoneNumber(e) {
    console.log(e);
    this.userPhone(e.detail.code)
   },
   userPhone(code) {
    let left = this
    let data = {
      appid: wx.getAccountInfoSync().miniProgram.appId,
      code: code
    }
    axios.get(api.userPhone, data).then(res => {
      left.getLogin(res.data.data.phoneNumber)
      wx.setStorageSync('hasBindPhone', true)
    }).catch(err => {
      wx.showToast({
        title: "手机号码获取失败",
        icon: 'none',
        duration: 2000//持续的时间
      })
    })
  },
  getLogin(tel) {
    let userId = wx.getStorageSync('uid')
    let left = this
    let data = {
      userId: userId,
      tel:tel
    }
    axios.post(api.userUpdateInfo, data).then(res => {
      if (res.data.code == 200) {
        wx.showToast({
          title: res.data.msg,
          icon: 'none',
          duration: 2000//持续的时间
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
   deleteBtn(){
     console.log(this.data.popUpShow);
     this.setData({
      popUpShow:!this.data.popUpShow
     })
   },
   deleteBtns(){
    console.log(this.data.popUpShow);
    this.setData({
     popUpShow:!this.data.popUpShow
    })
   }
})