// pages/management/dataAnalysisDetails/dataAnalysisDetails.js
const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    userStatsVisits:''
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
  this.userStatsVisits(options.userId)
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
  userStatsVisits(userId){//统计用户访问详情 总访问次数、总访问时常、访问最多模块、访问时间最长模块、首次访问模块、最近访问模块
    let left=this
    let data={
      userId:userId
    }
          axios.get(api.userStatsVisits,data).then(res => {
              if(res.data.code==200){
                left.setData({
                  userStatsVisits:res.data.data,
                })
              }else{
                wx.showToast({
                  title:  res.data.msg,
                  icon: 'none',
                  duration: 2000//持续的时间
                })
              }
          })
  },
  phoneCall(e){
    let tel=e.currentTarget.dataset.tel 
    console.log(tel);
    wx.makePhoneCall({
      phoneNumber:tel,
      success: function () {
      console.log("成功拨打电话")
      },
      })
  },
})
