// sub-pages/guest-capital-sub/newGuestCapital/index/index.js
const axios = require('../../utils/request.js').default;
const api = require('../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    bgColor:'',
    code:''
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    // wx.showToast({
		// 	title:  options.share,
		// 	icon: 'none',
		// 	duration: 5000//持续的时间
		// })
  this.getLogin()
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
  onPageScroll:function(e) {
    // if(e.scrollTop>0){
    //   this.setData({
    //     bgColor:'#ffffff'
    //   })
    // }else if(e.scrollTop<2){
    //   this.setData({
    //     bgColor:''
    //   })
    // }
  },
  dataMessage(){//员工端体验入口
    let phone='001'
    let password='123456'
 this.apply(phone,password)
  },
  channelAnalysis(){//管理端体验入口
    let phone='002'
    let password='123456'
 this.apply(phone,password)
  },
  apply(phone,password){//登录
    let left=this
    let data={
      phone:phone,
      password:password,
      clientId:'428a8310cd442757ae699df5d894f051',
      grantType:'sales',
      code: left.data.code,
		  appid: wx.getAccountInfoSync().miniProgram.appId,
    }
    axios.post(api.salesLogin,data).then(res => {
        if(res.data.code==200){
          wx.setStorageSync('token', res.data.data.access_token)
          wx.showToast({
            title:'登录成功',
            icon: 'none', 
            duration: 2000//持续的时间
          })
          wx.redirectTo({
            url: '/pages/freshIndex/index',
          })
        }else{
          wx.showToast({
            title:  res.data.msg,
            icon: 'none',
            duration: 2000//持续的时间
          })
        }
    })
  },
  getLogin(){
    const _this = this
    wx.login({
      success: function (res) {
        _this.setData({
          code:res.code
        })
      }
    })
  },
  
})