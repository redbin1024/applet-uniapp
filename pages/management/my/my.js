// pages/management/my/my.js
const axios = require('../../../utils/request.js');
const api = require('../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    clubName:'',
    userList:'',
    roomStatus:'',
    selected: 4,//默认选中首页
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
        pagePath: "/pages/management/dataAnalysis/dataAnalysis",
        iconPath: "http://aiermuying.oss-cn-shenzhen.aliyuncs.com/2024/05/17/46f41ef093484c1e9547d6cf618ade59png",
        selectedIconPath: "http://aiermuying.oss-cn-shenzhen.aliyuncs.com/2024/05/17/742bf57a4d70465b8a31d565f8ca180bpng",
        text: "数据分析"
      },
      {
        pagePath: "/pages/management/my/my",
        iconPath: "https://aiermuying.oss-cn-shenzhen.aliyuncs.com/Frame%20722%403x%20%2811%29.png",
        selectedIconPath: "https://aiermuying.oss-cn-shenzhen.aliyuncs.com/Frame%20722%403x%20%288%29.png ",
        text: "我的"
      },

    ],
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.setData({
      clubName:wx.getStorageSync('clubName')
    })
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
    this.roomStatus()
    this.userInfo()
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
  staffDynamic(){//员工动态
    wx.navigateTo({
      url: '/pages/management/staffDynamic/staffDynamic',
    })
  },
  customerDynamics(){//客户动态
    wx.navigateTo({
      url: '/pages/management/customerDynamics/customerDynamics',
    })
  },
  myMessage(){//我的消息
    wx.navigateTo({
      url: '/pages/management/myMessage/myMessage',
    })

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
  roomStatus(){//获取房间待办状态数量统计
    let left=this
   axios.get(api.roomStatus).then(res => {
     if(res.data.code==200){
       wx.showToast({
         title: res.data.msg,
         icon: 'none',
         duration: 2000//持续的时间
       })
       left.setData({
        roomStatus:res.data.data
       })
     }else{
       wx.showToast({
         title: res.data.msg,
         icon: 'none',
         duration: 2000//持续的时间
       })
     }
 })
 },
 userInfo(){//获取登录用户信息
  let left=this
  axios.get(api.userInfo).then(res => {
    if(res.data.code==200){
      wx.showToast({
        title: res.data.msg,
        icon: 'none',
        duration: 2000//持续的时间
      })
      left.setData({
        userList:res.data.data
      })
    }else{
      wx.showToast({
        title: res.data.msg,
        icon: 'none',
        duration: 2000//持续的时间
      })
    }
})
},
login(){
  wx.navigateTo({
    url: '/packageA/pages/login/login?identification=4' ,
  })
}
})