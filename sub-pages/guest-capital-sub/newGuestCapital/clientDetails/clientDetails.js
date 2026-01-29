// sub-pages/guest-capital-sub/newGuestCapital/clientDetails/clientDetails.js
const axios = require('../../../../utils/request.js').default;
const api = require('../../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
	customerDetail:'',
	justsee:0
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
this.getCustomerDetail(options.customerId)
if (options.justsee) {
	this.setData({
		justsee:options.justsee
	})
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
  getCustomerDetail(customerId){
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
  update(){
    wx.navigateTo({
      url: '/sub-pages/sales-section-sub/salesSection/editCustom/index?id='+this.data.customerDetail.customerId,
    })
  },
  delete(){
    let left=this
    wx.showModal({
      title: '提示',
      content: '确定删除这个客户吗？',
      success: function (res) {
        if (res.confirm) {
          // 用户点击确定后的逻辑处理
          left.getCustomerDelete(left.data.customerDetail.customerId)
        } else if (res.cancel) {
          console.log('用户点击取消');
          // 用户点击取消后的逻辑处理
        }
      },
      fail: function (err) {
        console.error('弹窗失败', err);
        // 弹窗失败的错误处理
      }
    });
    
  },
  getCustomerDelete(customerId){
    let left=this
    let data={
      customerId:customerId
    }
    axios.get(api.customerTrackDelete,data).then(res => {
      if(res.data.code==200){
        wx.showToast({
          title:  '删除成功',
          icon: 'none',
          duration: 2000//持续的时间
        })
        wx.navigateBack({
          delta: 1  // 返回的页面数，如果 delta 大于现有页面数，则返回到首页。
        });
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