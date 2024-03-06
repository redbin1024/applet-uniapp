// pages/clientEnd/dynamic/dynamic.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
    selected: 0,//默认选中首页
    color: "#777777",
    selectedColor: "#7E6DFC",
    backgroundColor: "#ffffff",
    list: [
      {
        pagePath: "/pages/clientEnd/dynamic/dynamic",
        iconPath: "https://aiermuying.oss-cn-shenzhen.aliyuncs.com/Frame%20722%403x%20%2812%29.png",
        selectedIconPath: "https://aiermuying.oss-cn-shenzhen.aliyuncs.com/Frame%20722%403x%20%2814%29.png",
        text: "动态"
      },
      {
        pagePath: "/pages/clientEnd/my/my",
        iconPath: "https://aiermuying.oss-cn-shenzhen.aliyuncs.com/Frame%20722%403x%20%2813%29.png",
        selectedIconPath: "https://aiermuying.oss-cn-shenzhen.aliyuncs.com/Frame%20722%403x%20%2815%29.png",
        text: "我的"
      },
    ],
    mediaList:[
      {
        url:'http://47.106.72.143:9000/tools/files/1746798009883627522/download',
        type:1,
      },
      {
        url:'../../../images/icon/WeChat_20240111141223.mp4',
        type:2,
      },
      {
        url:'http://47.106.72.143:9000/tools/files/1746797843919212545/download'
      },
      {
        url:'http://47.106.72.143:9000/tools/files/1746797843919212545/download'
      },
         {
        url:'https://lupic.cdn.bcebos.com/20220708/3087013573_14_600_429.jpg'
      },
      
    ]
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
  like(){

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
  dynamic(){//发动态
    wx.navigateTo({
      url: '/pages/clientEnd/dynamics/dynamics',
    })
  }
  
})