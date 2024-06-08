 // pages/motherSpeak/motherSpeak.js
 const axios = require('../../../utils/request.js');
 const api = require('../../../config/api.js');
 const point = require('../../../utils/basePoint.js');
 Page({
 
   /**
    * 页面的初始数据
    */
   data: {
	types:'',
    pageSize:10,
    pageNum:1,
    tabindex:0,
    listTab:[],
     userPageList:[],
     roomFeedbackList:[],
     userId:'',
     taskNodeId:''
   },
 
   /**
    * 生命周期函数--监听页面加载
    */
   onLoad(options) {
     var newDateTime = Date.parse(new Date())
     let data={
      eventType:'PAGE_VIEW',
      pageUrl:'pages/maternitySuite/maternitySuite',
      module:'community',
      eventTime:newDateTime
     }
     point.basePoint(data)
     this.getCustomerServiceNode(options.userId)
     this.feedPostUserPage(options.userId) 
     this.roomFeedbackList(options.userId)
     this.setData({
      userId:options.userId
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

   feedPostUserPage(userId){//查询指定用户朋友圈列表
    wx.showLoading({
      title: '加载中',
      })
     let left=this
     let data={
       pageSize:left.data.pageSize,
       pageNum:left.data.pageNum,
       userId:userId
     }
     if(left.data.date){
       data.date=left.data.date
     }
     if(left.data.taskNodeId){
       data.taskNodeId=left.data.taskNodeId
     }
     axios.get(api.customerServiceStep,data).then(res => {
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
           if(item.content.length>115){
             item.packUpShow=false
             item.moreBtns=true
             item.moreBtn=true
           }else{
           item.packUpShow=false
           item.moreBtns=false
           item.moreBtn=false
           }
         })
       
		   left.setData({
			userPageList:dtnow.concat(data),
			types:types
          })
           wx.hideLoading()
         }else{
           wx.showToast({
             title:  res.data.msg,
             icon: 'none',
             duration: 2000//持续的时间
           })
         }
     })
   } ,
   roomFeedbackList(userId){//查询指定用户评价列表
     let left=this
     let data={
       pageSize:1000,
       pageNum:1,
       userId:userId
     }
     axios.get(api.roomFeedbackList,data).then(res => {
         if(res.data.code==200){
           left.setData({
             roomFeedbackList:res.data.data.rows,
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

   likesCount(e){//点赞
     let postId=e.currentTarget.dataset.postid
     let left=this
     let data={
       postId:postId,
     }
     axios.get(api.feedPostLikes,data).then(res => {
         if(res.data.code==200){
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
   favoriteCount(e){//收藏
     let postId=e.currentTarget.dataset.postid
     let left=this
     let data={
       postId:postId,
     }
     axios.get(api.feedPostFavorite,data).then(res => {
         if(res.data.code==200){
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
   previewImage: function (e) {  
     console.log(e);
     var current=e.currentTarget.dataset.src;
     var url=e.currentTarget.dataset.url;
     wx.previewImage({
       current: current, // 当前显示图片的http链接
       urls:url// 需要预览的图片http链接列表
   })
   
   },
   preview(event) {
     let src = event.currentTarget.dataset.src
     let maparr=[]
     maparr.push({
       type:'video',
       url:src
     })
     let index = event.currentTarget.dataset.index
     // 既有视频又有图片用这个
     console.log(maparr);
     wx.previewMedia({
       sources: maparr, 
       // 官方文档 : 素材展示列表 是个数组对象 一个url链接 一个type 判断这是视频还是图片
       // 接收image 和 video 所以处理数据时 最好给个type 指定 image 或者 video
       current: index
       // 当前显示的资源序号
     })
   },
   next(){
    wx.navigateBack({
      delta: 1
    });
  }, 
  momDetails(e){
	  let postId=e.currentTarget.dataset.postid
    wx.navigateTo({
      url: '/pages/newMomDetails/newMomDetails?postId='+postId
    })
  },
  getCustomerServiceNode(userId){
    let left=this
     let data={
      userId:userId,
     }
     axios.get(api.getCustomerServiceNode,data).then(res => {
         if(res.data.code==200){
           let listTab=[
             {
              nodeName:'全部',
              taskNodeId:''
             }
           ]
           res.data.data.forEach(item=>{
            listTab.push({
              taskNodeId:item.taskNodeId,
              nodeName:item.nodeName
            })
           })
           left.setData({
            listTab:listTab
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
  tab(e){
    let index = e.currentTarget.dataset.index
    let taskNodeId = e.currentTarget.dataset.tasknodeid
    this.setData({
      tabindex:index,
      taskNodeId:taskNodeId
    })
    this.feedPostUserPage(this.data.userId)
  },
  packUp(e){//收起全文
    let index=e.currentTarget.dataset.index
    this.setData({
      [`userPageList[${index}].packUpShow`]:!this.data.userPageList[index].packUpShow,
      [`userPageList[${index}].moreBtns`]:!this.data.userPageList[index].moreBtns
    })
  },
 })