// pages/newTailAfter/addClient/addClient.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
    date:'请选择预产期',
    houseType:'请选择意向房型',
    array:['一室一厅','两室一厅'],
    setMeal:'请选择意向套餐',
    arrays:['套餐a','套餐b'],
    moreShow:false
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
  bindDateChange: function(e) {//预产期
      this.setData({
        date: e.detail.value
      })
  },
  bindPickerChange: function(e) {//意向房型 意向套餐
    let type=e.currentTarget.dataset.type
    if(type==1){
      this.setData({
        houseType: this.data.array[e.detail.value]
      })
    }else{
      this.setData({
        setMeal: this.data.arrays[e.detail.value]
      })
    }
   
  },
  more(){
    this.setData({
      moreShow:!this.data.moreShow
    })
  },
  tag(){//客户标签
    wx.navigateTo({
      url: '/pages/newTailAfter/tag/tag',
    })
  }
})