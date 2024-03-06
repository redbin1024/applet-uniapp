// pages/clientEnd/dynamic/dynamic.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
    selected: 2,//默认选中首页
    color: "#777777",
    selectedColor: "#3F6FFF",
    backgroundColor: "#ffffff",
    list: [
      {
        pagePath: "/pages/management/index/index",
        iconPath: "https://aiermuying.oss-cn-shenzhen.aliyuncs.com/Frame%20722%403x%20%289%29.png",
        selectedIconPath: "https://aiermuying.oss-cn-shenzhen.aliyuncs.com/Frame%20722%403x%20%286%29.png",
        text: "首页"
      },
      {
        pagePath: "/pages/management/backlog/backlog",
        iconPath: "https://aiermuying.oss-cn-shenzhen.aliyuncs.com/%E6%B8%85%E5%8D%95_%E4%BF%A1%E6%81%AF_%E8%AE%BE%E5%A4%87%E5%9F%BA%E7%A1%80%E4%BF%A1%E6%81%AF_%E5%B7%A5%E5%8D%95%E4%BF%A1%E6%81%AF%201%403x%20%281%29.png ",
        selectedIconPath: "https://aiermuying.oss-cn-shenzhen.aliyuncs.com/%E6%B8%85%E5%8D%95_%E4%BF%A1%E6%81%AF_%E8%AE%BE%E5%A4%87%E5%9F%BA%E7%A1%80%E4%BF%A1%E6%81%AF_%E5%B7%A5%E5%8D%95%E4%BF%A1%E6%81%AF%201%403x.png",
        text: "待办事项"
      },
      {
        pagePath: "/pages/management/dynamic/dynamic",
        iconPath: "https://aiermuying.oss-cn-shenzhen.aliyuncs.com/Frame%20722%403x%20%2810%29.png ",
        selectedIconPath: "https://aiermuying.oss-cn-shenzhen.aliyuncs.com/Frame%20722%403x%20%287%29.png",
        text: "动态"
      },
      {
        pagePath: "/pages/management/my/my",
        iconPath: "https://aiermuying.oss-cn-shenzhen.aliyuncs.com/Frame%20722%403x%20%2811%29.png",
        selectedIconPath: "https://aiermuying.oss-cn-shenzhen.aliyuncs.com/Frame%20722%403x%20%288%29.png ",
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
      url: '/pages/management/dynamics/dynamics',
    })
   }
})