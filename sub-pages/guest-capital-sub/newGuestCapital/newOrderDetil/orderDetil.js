// sub-pages/guest-capital-sub/newGuestCapital/newOrderDetil/orderDetil.js
const axios = require('../../../../utils/request.js').default;
const api = require('../../../../config/api.js');
const App = getApp();
Page({

  /**
   * 页面的初始数据
   */
  data: {
    customerId:'',
    orderDetailList:''
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.setData({
      customerId:options.customerId
    })
    this.getOrderDetail(options.customerId)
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
  getOrderDetail(customerId){
    let left=this
    let data={
      customerId:customerId
    }
    axios.get(api.getOrderDetail,data).then(res => {
      if(res.data.code==200){
        let item=res.data.data
          left.setData({
            orderDetailList:item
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
  next(){
        wx.navigateTo({
          url: '/sub-pages/guest-capital-sub/newGuestCapital/orderDetil/orderDetil?customerId=' +this.data.customerId,
        })
    
  }
})