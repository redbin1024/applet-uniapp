// pages/newsRoom/channel/channel.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
  list:[1,2,3,4,6,7,8,9,9,9,9,9,9,9],
  showIndexs:null,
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
  update(){
    //修改
    this.setData({
      showIndexs:1,
    })
    wx.setPageStyle({
      style: {
        overflow: 'hidden'
      }
    })
  },
  addEmployee(){//新增
    this.setData({
      showIndexs:1,
    })
    wx.setPageStyle({
      style: {
        overflow: 'hidden'
      }
    })
  },
  resetPassword(){//确认
    this.setData({
      showIndexs:null,
    })
    wx.setPageStyle({
      style: {
        overflow: 'auto'
      }
    })
  },
  closePopup(){//取消
    this.setData({
      showIndexs:null,
    })
    wx.setPageStyle({
      style: {
        overflow: 'auto'
      }
    })
  },
  remove(){
    wx.showModal({
      title: '提示',
      content: '确定删除该渠道吗?',
      success: function (res) {
        if (res.confirm) {
          console.log('用户点击确定');
          // 用户点击确定后的逻辑处理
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
     
  }
})