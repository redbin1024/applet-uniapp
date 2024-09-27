const axios = require("../../../utils/request.js").default;
const api = require("../../../config/api.js");
const App = getApp();
Page({

  /**
   * 页面的初始数据
   */
  data: {
    capsuleTop: '', 
    capsuleHeight: '', 
    navbarHeight: "",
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
    this.setData({
      capsuleTop: App.globalData.capsule.top, 
      capsuleHeight: App.globalData.capsule.height, 
      navbarHeight: (App.globalData.capsule.top - App.globalData.system.statusBarHeight) * 2 + App.globalData.capsule.height + App.globalData.system.statusBarHeight, 
    })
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
  formSubmit(e) {
    console.log("form发生了submit事件，携带数据为：", e.detail.value);

    axios.post(api.orderEntry,param).then((res) => {
      if (res.data.code == 200) {
        wx.showToast({
          title: "新增成功",
          icon: "success",
          duration: 2000,
        });
        setTimeout(() => {
          wx.navigateBack({
            delta: 1,
          });
        }, 500);
      }
  })
}
})