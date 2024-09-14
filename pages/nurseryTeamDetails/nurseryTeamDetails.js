// pages/nurseryTeamDetails/nurseryTeamDetails.js
const axios = require('../../utils/request.js').default;
const api = require('../../config/api.js');
const point = require('../../utils/basePoint.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    types:'',
    pageSize:10,
    pageNum:1,
    userId:'',
    staffInfoList:'',
    clubName:'',
    userPageList:[],
    SessionFrom:''
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.staffInfo(options.staffId)//查询护理团队详情
    this.setData({
      clubName:wx.getStorageSync('clubName'),
      SessionFrom:wx.getStorageSync('tenantId')+','+wx.getStorageSync('userInfo').nickname+','+'月子膳食'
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
    if(this.data.types==1){
      this.setData({
        pageNum: this.data.pageNum + 1,
      })
      this.feedPostUserPage(this.data.userId)
    }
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
      pageSize:left.data.pageSize,
      pageNum:left.data.pageNum,
    }
    if (userId) {
      data.userId=userId
    }
		axios.get(api.feedPostUserPage,data).then(res => {
				if(res.data.code==200){
          let data=res.data.rows
          let types =data.length == 10 ? 1 : 2;
          let dtnow;
          if (left.data.pageNum == 1) {
          dtnow = []
          } else {
          dtnow = left.data.userPageList
          }
          data.forEach(item=>{
            if(item.content.length>120){
              item.packUpShow=false
              item.moreBtns=true
              item.moreBtn=true
            }else{
              item.packUpShow=false
            item.moreBtns=false
            item.moreBtn=false
            }
            var timearr = item.createTime.replace(" ", ":").replace(/\:/g, "-").split("-");
            item.createTimes=timearr[1]+'/'+timearr[2]+' '+timearr[3]+':'+timearr[4]
          })
				  left.setData({
            userPageList:dtnow.concat(data),
            types:types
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
  },
  preview(event) {
    let src = event.currentTarget.dataset.src
    let index = event.currentTarget.dataset.index
    let maparr=[]
    maparr.push({
      type:'video',
      url:src
    })
    // 既有视频又有图片用这个
    wx.previewMedia({
      sources: maparr, 
      // 官方文档 : 素材展示列表 是个数组对象 一个url链接 一个type 判断这是视频还是图片
      // 接收image 和 video 所以处理数据时 最好给个type 指定 image 或者 video
      current: index
      // 当前显示的资源序号
    })
  },
  previewImage: function (e) {  
    console.log(e);
    var current=e.currentTarget.dataset.src;
    var url=e.currentTarget.dataset.url;
    wx.previewImage({
      current: current, // 当前显示图片的http链接
      urls:url// 需要预览的图片http链接列表
  })
  
  },
  packUp(e){//收起全文
    let index=e.currentTarget.dataset.index
    this.setData({
      [`userPageList[${index}].packUpShow`]:!this.data.userPageList[index].packUpShow,
      [`userPageList[${index}].moreBtns`]:!this.data.userPageList[index].moreBtns
    })
  }
})
