// pages/coupon/coupon.js
const axios = require('../../utils/request.js').default;
const api = require('../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    pullDown:false,
    listData:[]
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
    this.getList()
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
  pullDownShow(){//使用规则
    this.setData({
      pullDown:!this.data.pullDown
    })
  },
  couponDetails(){//优惠劵详情
    wx.navigateTo({
      url: '/pages/couponDetails/couponDetails',
    })
  },
  getList(){
    let left=this
    let data={
      pageSize:1000,
      pageNum:1
    }
    axios.get(api.couponPage,data).then(res => {
      if(res.data.code==200){
         left.setData({
             listData:res.data.rows
         })
      }else{
        wx.showToast({
          title: res.data.msg,
          icon: 'none',
          duration: 2000//持续的时间
        })
      }
  })
  }
})
