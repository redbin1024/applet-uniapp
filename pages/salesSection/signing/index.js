// pages/salesSection/signing/index.js
Page({
  /**
   * 页面的初始数据
   */
  data: {
    date: [
      "价格不透明",
      "价格不透明",
      "价格不透明",
      "价格不透明",
      "价格不透明",
      "价格不透明",
      "价格不透明",
      "价格不透明",
      "价格不透明",
      "价格不透明",
    ],
    activeIndex: 0,
    priceList: [
      { title: "交定金", id: 0 },
      { title: "交合同金", id: 1 },
    ],
    //个人中心的签约管理不显示
    priceShow:true
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    let data = options
    this.setData({
      priceShow: !options.person,
    });
    console.log(this.data.priceShow);
  },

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
  formSubmit(e) {
    console.log("form发生了submit事件，携带数据为：", e.detail.value);
  },
  bindRadiochange(e) {
    console.log(e);
  },
  onClick(e) {
    let id = e.currentTarget.dataset.id;
    this.setData({
      activeIndex: id,
    });
  },
  formSubmit(e) {
    console.log('form发生了submit事件，携带数据为：', e.detail.value)
    wx.showModal({
      title: '我是标题', //提示的标题
      content: '我是内容', //提示的内容
      success: function(res) {
        if(res.confirm) {
          console.log('用户点击了确定')
        } else if (res.cancel) {
          console.log('用户点击了取消')
        }
      }
    })
  },
});
