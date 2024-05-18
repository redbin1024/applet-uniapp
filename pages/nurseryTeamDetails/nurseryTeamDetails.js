// pages/nurseryTeamDetails/nurseryTeamDetails.js
const axios = require('../../utils/request.js');
const api = require('../../config/api.js');
const point = require('../../utils/basePoint.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    userId:'',
    staffInfoList:'',
    clubName:'',
    userPageList:[]
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.staffInfo(options.staffId)//查询护理团队详情
    this.setData({
      clubName:wx.getStorageSync('clubName')
    })
    var newDateTime = Date.parse(new Date())
    let data={
     eventType:'PAGE_VIEW',
     pageUrl:'pages/nurseryTeamDetails/nurseryTeamDetails',
     module:'staff',
     eventTime:newDateTime,
     pageTitle:'护理详情'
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
  staffInfo(staffId){//查询护理团队详情
		let left=this
		let data={
			staffId:staffId
		}
		axios.get(api.staffInfo,data).then(res => {
				if(res.data.code==200){
				  left.setData({
            staffInfoList:res.data.data,
            userId:res.data.data.userId
          })
          left.feedPostUserPage(res.data.data.userId)//查询指定用户朋友圈列表
				}else{
					wx.showToast({
						title:  res.data.msg,
						icon: 'none',
						duration: 2000//持续的时间
					})
				}
		})
  },
  feedPostUserPage(userId){//查询指定用户朋友圈列表
    let left=this
		let data={
      pageSize:1000,
      pageNum:1,
    }
    if (userId) {
      data.userId=userId
    }
		axios.get(api.feedPostUserPage,data).then(res => {
				if(res.data.code==200){
				  left.setData({
						userPageList:res.data.rows,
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
  collect(e){//收藏
    let left=this
		let data={
      postId:e.currentTarget.dataset.postid
    }
		axios.get(api.feedPostFavorite,data).then(res => {
				if(res.data.code==200){
          wx.showToast({
						title:  '收藏成功',
						icon: 'none',
						duration: 2000//持续的时间
          })
          left.feedPostUserPage(left.data.userId)
				}else{
					wx.showToast({
						title:  res.data.msg,
						icon: 'none',
						duration: 2000//持续的时间
					})
				}
		})
  },
  like(e){//点赞
    let left=this
		let data={
      postId:e.currentTarget.dataset.postid
    }
		axios.get(api.feedPostLikes,data).then(res => {
				if(res.data.code==200){
          // wx.showToast({
					// 	title:  '点赞成功',
					// 	icon: 'none',
					// 	duration: 2000//持续的时间
          // })
          left.feedPostUserPage(left.data.userId)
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