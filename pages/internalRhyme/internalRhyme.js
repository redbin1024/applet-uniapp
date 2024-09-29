// pages/internalRhyme/internalRhyme.js
const axios = require('../../utils/request.js').default;
const api = require('../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
      userName:'',
      passWord:'',
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    		let token=wx.getStorageSync('token')
		if(token){
      this.loginDetail()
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
  bindInput(e){//输入框
    let name=e.currentTarget.dataset.name
    let value=e.detail.value
    this.setData({
      [`${name}`]:value
    })
  },
  onPageScroll:function(e) {
    if(e.scrollTop>0){
      this.setData({
        bgColor:'#ffffff'
      })
    }else if(e.scrollTop<2){
      this.setData({
        bgColor:''
      })
    }
  },
  register(){
    wx.navigateTo({
      url: '/pages/register/register',
    })
  },
  log(){
    if(this.data.userName==''){
      wx.showToast({
        title:'请填写账号',
        icon: 'none',
        duration: 2000//持续的时间
      })
      return
    }
    if(this.data.passWord==''){
      wx.showToast({
        title:'请填写密码',
        icon: 'none',
        duration: 2000//持续的时间
      })
      return
    }
    this.apply()
  },
  apply(){//登录
    let left=this
    let data={
      phone:left.data.userName,
      password:left.data.passWord,
      clientId:'428a8310cd442757ae699df5d894f051',
      grantType:'sales'
    }
    axios.post(api.salesLogin,data).then(res => {
        if(res.data.code==200){
          wx.setStorageSync('token', res.data.data.access_token)
          wx.showToast({
            title:'登录成功',
            icon: 'none',
            duration: 2000//持续的时间
          })
       left.loginDetail()
        }else{
          wx.showToast({
            title:  res.data.msg,
            icon: 'none',
            duration: 2000//持续的时间
          })
        }
    })
  },
  loginDetail(){//登录
    let left=this
    axios.get(api.loginDetail).then(res => {
        if(res.data.code==200){
          let data=res.data.data
          if(data.roleCode=='BOSS'||data.roleCode=='SALES_MANAGER'){//主管
              wx.redirectTo({
                url: '/pages/newGuestCapital/index/index',
              })
          }else if(data.roleCode=='SALES'){//销售
            wx.redirectTo({
              url: '/pages/salesSection/inlet/index',
            })
          }
        }else{
          wx.showToast({
            title:  res.data.msg,
            icon: 'none',
            duration: 2000//持续的时间
          })
        }
    })
  },
})