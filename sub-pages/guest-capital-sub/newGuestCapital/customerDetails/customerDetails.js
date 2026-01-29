// sub-pages/guest-capital-sub/newGuestCapital/customerDetails/customerDetails.js
const axios = require('../../../../utils/request.js').default;
const api = require('../../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    unfoldShow:true,
     list:[1,2,3,4],
     customerId:'',
     customerDetail:''
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.setData({
      customerId:options.id
    })
    this.getcustomerDetail(options.id)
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
  getcustomerDetail(customerId){
    let left=this
    let data={
      customerId:customerId
    }
    axios.get(api.customerDetail,data).then(res => {
      if(res.data.code==200){
              left.setData({
                customerDetail:res.data.data
              })
            wx.hideLoading()
          }else{
            wx.showToast({
              title:  res.data.msg,
              icon: 'none',
              duration: 2000//持续的时间
            })
          }
    })
  },
  phoneCall(){
     wx.makePhoneCall({
       phoneNumber:this.data.customerDetail.tel,
       success: function () {
       console.log("成功拨打电话")
       },
       })
   },
   unfold(){
     this.setData({
      unfoldShow:!this.data.unfoldShow
     })
   }
})