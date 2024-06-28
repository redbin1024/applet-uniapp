// pages/postbirthRecovery/postbirthRecovery.js
const axios = require('../../utils/request.js').default;
const api = require('../../config/api.js');
const point = require('../../utils/basePoint.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    postpartumRecoveryPageList:[]
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    var newDateTime = Date.parse(new Date())
    let data={
     eventType:'PAGE_VIEW',
     pageUrl:'pages/maternitySuite/maternitySuite',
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
     this.postpartumRecoveryPage()//分页查询产后康复项目列表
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
  details(e){//产康详情
    let projectId=e.currentTarget.dataset.projectid
    wx.navigateTo({
      url: '/pages/obstetricDetails/obstetricDetails?projectId='+projectId,
    })
  },
  postpartumRecoveryPage(){//分页查询产后康复项目列表
    let left=this
		let data={
      pageSize:1000,
      pageNum:1,
		}
		axios.get(api.postpartumRecoveryPage,data).then(res => {
				if(res.data.code==200){
				  left.setData({
						postpartumRecoveryPageList:res.data.rows,
					})
				}else{
					wx.showToast({
						title:  res.data.msg,
						icon: 'none',
						duration: 2000//持续的时间
					})
				}
		})
  }
})
