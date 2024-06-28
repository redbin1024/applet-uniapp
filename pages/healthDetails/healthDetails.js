// pages/healthDetails/healthDetails.js
const axios = require('../../utils/request.js').default;
const api = require('../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    mobileNannyInfoList:'',
    clubName:'',
    nursePhotoUrl:[]
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.mobileNannyInfo(options.nurseId)//查询商家总体评价详情
    this.setData({
      clubName:wx.getStorageSync('clubName')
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
  mobileNannyInfo(nurseId){//查询商家总体评价详情
    let left=this
    let data={
      nurseId:nurseId
    }
		axios.get(api.mobileNannyInfo,data).then(res => {
				if(res.data.code==200){
          let nursePhotoUrl=[]
          nursePhotoUrl.push(res.data.data.nursePhotoUrl[0])
				  left.setData({
            mobileNannyInfoList:res.data.data,
            nursePhotoUrl:nursePhotoUrl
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
  previewImage: function (e) {  
    var current=e.currentTarget.dataset.src;
    wx.previewImage({
      current: current, // 当前显示图片的http链接
      urls:this.data.nursePhotoUrl// 需要预览的图片http链接列表
  })
  
  } 
})
