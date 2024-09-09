// pages/newGuestCapital/messageNotification/messageNotification.js
const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    contractDetail:''
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
   this.getcontractDetail(options.id)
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
  phoneCall(){
     wx.makePhoneCall({
       phoneNumber:this.data.contractDetail.tel,
       success: function () {
       console.log("成功拨打电话")
       },
       })
   },
   getcontractDetail(id){
    let left=this
    let data={
      customerContractId:id
    }
    axios.get(api.contractDetail,data).then(res => {
      if(res.data.code==200){
              left.setData({
                contractDetail:res.data.data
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
})