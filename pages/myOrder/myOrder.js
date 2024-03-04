// pages/myOrder/myOrder.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
    currentIndex:1,
    tabList:[
      {
        name:'全部'
      },
      {
        name:'待使用'
      },
      {
        name:'已使用'
      },
      {
        name:'已退款'
      }
    ],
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
   //用户点击tab时调用
   titleClick: function (e) {
    console.log(e.currentTarget.dataset.index);
      this.setData({
        //拿到当前索引并动态改变
        currentIndex: e.currentTarget.dataset.index,
      })
  },
  // orderDetails(){//订单详情
  //   wx.navigateTo({
  //     url: '/pages/orderDetails/orderDetails',
  //   })
  // },
  evaluate(){//我的评价
    wx.navigateTo({
      url: '/pages/evaluate/evaluate',
    })
  },
  refund(){//退款
    wx.showModal({
      title: '确认退款',
      content: '您确定要进行退款吗？',
      cancelText: "否", //默认是“取消”
     confirmText: "是", //默认是“确定”
      success: function (res) {
        if (res.confirm) { //这里是点击了确定以后
          console.log('用户点击确定')
          wx.navigateTo({
            url: '/pages/refundOrder/refundOrder',
          })
        } else { //这里是点击了取消以后
          console.log('用户点击取消')
        }
      }
    })
  }
})