// pages/introduction/introduction.js
const axios = require('../../utils/request.js').default;
const api = require('../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    listData:''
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
     this.homeBrand()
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
  homeBrand(){
    let left=this
    axios.get(api.homeBrand).then(res => {
      if(res.data.code==200){
        wx.showToast({
          title: res.data.msg,
          icon: 'none',
          duration: 2000//持续的时间
        })
        left.setData({
          listData:res.data.data
        })
      }else{
        wx.showToast({
          title: res.data.msg,
          icon: 'none',
          duration: 2000//持续的时间
        })
      }
  })
  },
  next(){
    wx.navigateBack({
      delta: 1
    });
  },
  previewImage: function (e) {  
    var current=e.currentTarget.dataset.src;
    var url=e.currentTarget.dataset.url;
    wx.previewImage({
      current: current, // 当前显示图片的http链接
      urls:url// 需要预览的图片http链接列表
  })
  
  },
})
