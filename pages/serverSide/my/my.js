// pages/clientEnd/my/my.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
    selected: 1,//默认选中首页
    color: "#777777",
    selectedColor: "#7E6DFC",
    backgroundColor: "#ffffff",
    list: [
      {
        pagePath: "/pages/serverSide/dynamic/dynamic",
        iconPath: "https://aiermuying.oss-cn-shenzhen.aliyuncs.com/Frame%20722%403x%20%2812%29.png",
        selectedIconPath: "https://aiermuying.oss-cn-shenzhen.aliyuncs.com/Frame%20722%403x%20%2814%29.png",
        text: "动态"
      },
      {
        pagePath: "/pages/serverSide/my/my",
        iconPath: "https://aiermuying.oss-cn-shenzhen.aliyuncs.com/Frame%20722%403x%20%2813%29.png",
        selectedIconPath: "https://aiermuying.oss-cn-shenzhen.aliyuncs.com/Frame%20722%403x%20%2815%29.png",
        text: "我的"
      },
    ],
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
  nav(e) {
    const data = e.currentTarget.dataset
    const url = data.path
    if (url){
      wx.redirectTo({
        url:url,
      })
     
    }
  },
  historicalDynamics(){//历史动态
    wx.navigateTo({
      url: '/pages/serverSide/historicalDynamics/historicalDynamics',
    })
  },
  myMessage(){//我的消息
    wx.navigateTo({
      url: '/pages/serverSide/myMessage/myMessage',
    })
  }
})