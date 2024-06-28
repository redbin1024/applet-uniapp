// pages/obstetricDetails/obstetricDetails.js
const axios = require('../../utils/request.js').default;
const api = require('../../config/api.js');
const point = require('../../utils/basePoint.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    postpartumRecoveryList:'',
    displayPhotos:[]
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
   this.postpartumRecoveryInfo(options.projectId)//查询产后康复信息
   var newDateTime = Date.parse(new Date())
   let data={
    eventType:'PAGE_VIEW',
    pageUrl:'pages/obstetricDetails/obstetricDetails',
    module:'recovery',
    eventTime:newDateTime
   }
   point.basePoint(data)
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
    var newDateTime = Date.parse(new Date())
    let data={
      eventId:wx.getStorageSync('eventId'),
      leaveTime:newDateTime
    }
    point.reportEnd(data)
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
  postpartumRecoveryInfo(projectId){//查询产后康复信息
		let left=this
		let data={
			projectId:projectId
		}
		axios.get(api.postpartumRecoveryInfo,data).then(res => {
				if(res.data.code==200){
          let displayPhotos=[]
          displayPhotos.push(res.data.data.displayPhotos[0])
				  left.setData({
            postpartumRecoveryList:res.data.data,
            displayPhotos:displayPhotos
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
      urls:this.data.displayPhotos// 需要预览的图片http链接列表
  })
  
  } 
})
