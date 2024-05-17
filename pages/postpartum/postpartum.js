// pages/postpartum/postpartum.js
const axios = require('../../utils/request.js');
const api = require('../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    suiteList:[],
    pageList:[],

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
    this.suiteRrecommendation()
    this.postpartumRecoveryPage()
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
  postpartumNext(e){
    let projectId=e.currentTarget.dataset.projectid
    wx.navigateTo({
      url: '/pages/postpartumDetails/postpartumDetails?projectId='+projectId,
    })
  },
  postpartumRecoveryPage(){//查询优惠套餐列表
    let left=this
    let data={
      pageSize:1000,
      pageNum:1
    }
    axios.get(api.postpartumRecoveryPage,data).then(res => {
        if(res.data.code==200){
          left.setData({
            pageList:res.data.rows,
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
  suiteRrecommendation(){//查询套房热门推荐列表
    let left=this
    axios.get(api.recoveryRecommendation).then(res => {
        if(res.data.code==200){
          left.setData({
            suiteList:res.data.data,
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
})