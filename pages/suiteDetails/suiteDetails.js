// pages/suiteDetails/suiteDetails.js
const axios = require('../../utils/request.js').default;
const api = require('../../config/api.js');
const point = require('../../utils/basePoint.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    suiteInfoList:'',
    suitePhotos:[]
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
      let suiteId=options.suiteId
      this.suiteInfo(suiteId)
      var newDateTime = Date.parse(new Date())
      let data={
       eventType:'PAGE_VIEW',
       pageUrl:'pages/suiteDetails/suiteDetails',
       module:'room',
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
  suiteInfo(suiteId){//查询月子餐列表 主页月子餐
		let left=this
		let data={suiteId:suiteId,
		}
		axios.get(api.suiteInfo,data).then(res => {
				if(res.data.code==200){
				
          let suitePhotos=[]
            suitePhotos.push(res.data.data.suitePhotos[0])
          left.setData({
            suiteInfoList:res.data.data,
            suitePhotos:suitePhotos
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
      urls:this.data.suitePhotos// 需要预览的图片http链接列表
  })
  
  } 
})
