// pages/nurseryTeam/nurseryTeam.js
const axios = require('../../utils/request.js').default;
const api = require('../../config/api.js');
const point = require('../../utils/basePoint.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    staffPageList:[],
    clubName:'',//会所名字
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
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
    this.staffPage()
    var newDateTime = Date.parse(new Date())
    let data={
     eventType:'PAGE_VIEW',
     pageUrl:'pages/nurseryTeam/nurseryTeam',
     module:'staff',
     eventTime:newDateTime,
     pageTitle:'护理团队'
    }
    point.basePoint(data)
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
  nurseryTeamDetails(e){
    let staffId=e.currentTarget.dataset.staffid
    wx.navigateTo({
      url: '/pages/nurseryTeamDetails/nurseryTeamDetails?staffId='+staffId,
    })
  },
  staffPage(){//查询护理团队列表
		let left=this
		let data={
			pageSize:100,
      pageNum:1,
      auditStatus:1
		}
		axios.get(api.staffPage,data).then(res => {
				if(res.data.code==200){
				  left.setData({
						staffPageList:res.data.rows,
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
