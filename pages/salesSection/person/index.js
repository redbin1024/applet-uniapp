// pages/salesSection/person/index.js
Page({
  /**
   * 页面的初始数据
   */
  data: {},

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {},

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {},

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {},

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide() {},

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {},

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh() {},

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom() {},

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {},
  onJump(e) {
    let id = e.currentTarget.dataset.id;
    console.log(id);
    if (id == 0) {
      wx.navigateTo({
        url: "/pages/salesSection/mySigning/index",
      });
    } else {
      wx.navigateTo({
        url: "/pages/salesSection/message/index",
      });
    }
  },
  onJumpHome(e) {
    let id = e.currentTarget.dataset.id;
    if (id == 0) {
      wx.navigateTo({
        url: "/pages/salesSection/index/index",
      });
    }
  },
});
