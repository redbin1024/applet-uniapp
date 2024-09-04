// pages/salesSection/message/index.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
    bgColor:'',
    tabActive:1,
    tabList:[{
      title:'新线索',
      id:1
    },
    {
      title:'操作延期',
      id:2
    }],
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {

  },
  onPageScroll: function (e) {
    if (e.scrollTop > 0) {
      this.setData({
        bgColor: "#ffffff",
      });
    } else if (e.scrollTop < 2) {
      this.setData({
        bgColor: "",
      });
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
  onJump(e){
    let id = e.currentTarget.dataset.id;
  }
})