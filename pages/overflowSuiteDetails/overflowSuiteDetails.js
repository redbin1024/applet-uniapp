// pages/overflowSuiteDetails/overflowSuiteDetails.js
const axios = require('../../utils/request.js').default;
const api = require('../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    showFacility:false,
    packageInfoList:'',
    clubInfo:''
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
  this.packageInfo(options.packageId)//查询优惠套餐详情
  this.setData({
    clubInfo:wx.getStorageSync('clubInfo')
  })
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
  logFacility(){
    this.setData({
      showFacility:!this.data.showFacility
    })
  },
  packageInfo(packageId){//查询优惠套餐详情
    let left=this
    let data={
      packageId:packageId,
    }
    axios.get(api.packageInfo,data).then(res => {
        if(res.data.code==200){
          left.setData({
            packageInfoList:res.data.data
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
