// pages/clientEnd/my/my.js
const axios = require('../../../utils/request.js');
const api = require('../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    num:0,
    userList:'',    
    selected: 1,//默认选中首页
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
    this.userInfo()
    this.notificationNum()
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
  myRating(){//我的评价
    wx.navigateTo({
      url: '/pages/clientEnd/myRating/myRating',
    })
  },
  myMessage(){//我的消息
    wx.navigateTo({
      url: '/pages/clientEnd/myMessageList/myMessageList',
    })
  }, historical(){//历史评价
    wx.navigateTo({
      url: '/pages/clientEnd/historical/historical',
    })
  },
  evaluate(){//总体评价
    wx.navigateTo({
      url: '/pages/clientEnd/evaluate/evaluate',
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
  notificationNum(){//查询朋友圈我的未读消息数量(点赞和评论全部数量)
    let left=this
    axios.get(api.notificationNum).then(res => {
      if(res.data.code==200){
        left.setData({
          num:res.data.data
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
      url: '/packageA/pages/login/login?identification=3' ,
    })
  }
})