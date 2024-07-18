// pages/tailAfter/index/index.js
const App = getApp();
Page({

  /**
   * 页面的初始数据
   */
  data: {
    navbarHeight:'',
    bgColor:'',
    tabIndex:1,
    tabLists:[
      {
        name:'团队管理',
        index:1
      },
      {
        name:'个人跟进',
        index:2
      },
    ],
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.setData({
      navbarHeight: (App.globalData.capsule.top - App.globalData.system.statusBarHeight) * 2 + App.globalData.capsule.height + App.globalData.system.statusBarHeight, 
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
  titleClick(e){
    let index = e.currentTarget.dataset.index
    this.setData({
	  tabIndex:index,
    })
  },
  onPageScroll:function(e) {
    if(e.scrollTop>0){
      this.setData({
        bgColor:'linear-gradient(to right,#FF3413,#FF924D)'
      })
    }else if(e.scrollTop<2){
      this.setData({
        bgColor:''
      })
    }
  },
  leadClient(){
    wx.navigateTo({
      url: '/pages/tailAfter/leadClient/leadClient',
    })
  },
  copy(e){//复制
    let data=e.currentTarget.dataset.copy
    wx.setClipboardData({
      data: data,
      success (res) {
        console.log(res);
        wx.getClipboardData({
          success (res) {
            console.log(res);
            if(res.errMsg=='getClipboardData:ok'){
              wx.showToast({
                title: '复制成功',
               icon:"none",
               mask:"true"//是否设置点击蒙版，防止点击穿透
             })
            }
          }
        })
      }
    })
  }
})