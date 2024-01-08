// pages/monthlyDiet/monthlyDiet.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
    currentIndex:0,
   tabList:[
     {
       name:'早餐'
     },
     {
       name:'午餐'
     },
     {
       name:'下午茶'
     },
     {
       name:'晚餐'
     }
   ]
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
})