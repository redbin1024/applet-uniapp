 // pages/motherSpeak/motherSpeak.js
 const axios = require('../../../utils/request.js');
 const api = require('../../../config/api.js');
 const point = require('../../../utils/basePoint.js');
 Page({
 
   /**
    * 页面的初始数据
    */
   data: {
    startDate:'',
    endDate:'',    
    tabLists:[
       {
         name:'宝妈动态',
         index:2
       },
       {
        name:'热门话题',
        index:1
      }
     ],
    moreBtns:false,
    packUp:false,
    moreBtn:false,
     tagIndex:0,
     taskNodeId:'',
     userList:[
     ],
     roomFeedbackList:[],
     clubName:'',
     userPageList:[],
     date:'',
     userId:'',
     dayIndex:0,
     userIndex:0,
     hotList:[],
     communityRecord:[],
     arriveUserList:[],
     dayList:[],
     tabIndex:2,
     tabList:[
       {
         name:'第1天'
       },
       {
        name:'第2天'
      },
      {
        name:'第3天'
      },
      {
        name:'第4天'
      },
      {
        name:'第5天'
      },
      {
        name:'第6天'
      },
      {
        name:'第7天'
      },
      {
        name:'第8天'
      },
      {
        name:'第9天'
      }
     ],
     imgList:[
       {
         img:'https://aiermuying.oss-cn-shenzhen.aliyuncs.com/1/120240125/328f8e35-a207-4845-b987-71ca8fd2c79c.png'
       },
       {
         img:'https://aiermuying.oss-cn-shenzhen.aliyuncs.com/1/120240125/328f8e35-a207-4845-b987-71ca8fd2c79c.png'
       },
       {
         img:'https://aiermuying.oss-cn-shenzhen.aliyuncs.com/1/120240125/328f8e35-a207-4845-b987-71ca8fd2c79c.png'
       },
       {
         img:'https://aiermuying.oss-cn-shenzhen.aliyuncs.com/1/120240125/328f8e35-a207-4845-b987-71ca8fd2c79c.png'
       }
     ]
   },
 
   /**
    * 生命周期函数--监听页面加载
    */
   onLoad(options) {
     if(this.data.tabIndex==2){
       // this.hotList()
       // this.communityRecord()
       this.arriveUserList()
     }
     this.setData({
       clubName:wx.getStorageSync('clubName')
     })
     var newDateTime = Date.parse(new Date())
     let data={
      eventType:'PAGE_VIEW',
      pageUrl:'pages/maternitySuite/maternitySuite',
      module:'community',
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
    //  if(this.data.tabIndex==2){
    //    // this.hotList()
    //    // this.communityRecord()
    //    this.arriveUserList()
    //  }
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
   topic(){//话题
     wx.navigateTo({
       url: '/pages/topic/topic',
     })
   },
   comment(e){//评论详情
     let postId=e.currentTarget.dataset.postid
     wx.navigateTo({
       url: '/pages/commentDetails/commentDetails?postId='+postId,
     })
   },
   community(){
     wx.navigateTo({
       url: '/pages/community/community',
     })
   },
  //  tabLeft(){
  //    this.setData({
  //      tabIndex:1
  //    })
  //    this.hotList()
  //    this.communityRecord()
  //  },
  //  tabRight(){
  //    this.setData({
  //      tabIndex:2
  //    })
  //    this.arriveUserList()
  //  },
   titleClick(e){
       let index=e.currentTarget.dataset.index
       if(index==1){
        this.hotList()
        this.communityRecord()
       }
       if(index==2){
        this.hotList()
        this.arriveUserList()
       }
       this.setData({
        tabIndex:index
      })
   },
   communityRecord(){//查询宝妈社区动态列表
     let left=this
     let data={
       pageSize:1000,
       pageNum:1,
       orderType:1
     }
     axios.get(api.communityRecord,data).then(res => {
         if(res.data.code==200){
           left.setData({
             communityRecord:res.data.data.rows,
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
   hotList(){//热门话题列表
     let left=this
     let data={
       limit:2,
     }
     axios.get(api.hotList,data).then(res => {
         if(res.data.code==200){
           left.setData({
             hotList:res.data.data,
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
   arriveUserList(){//查询已到店入住客户列表
     let left=this
     axios.get(api.arriveUserList).then(res => {
         if(res.data.code==200){
           left.setData({
             arriveUserList:res.data.data,
             userId:res.data.data.length>0?res.data.data[0].userId:''
           })
           // left.dayList()
           left.getCustomerServiceStep()
         }else{
           wx.showToast({
             title:  res.data.msg,
             icon: 'none',
             duration: 2000//持续的时间
           })
         }
     })
   },
   user(e){
    let userId=e.currentTarget.dataset.userid
    let index=e.currentTarget.dataset.index
    this,this.setData({
     userIndex:index,
     userId:userId,
     taskNodeId:'',
     tagIndex:-1,
     dayIndex:0
    })
   //  this.dayList()
   this.getCustomerServiceStep()
    // this.feedPostUserPage()
   },
   dayList(){//查询客户入住天数列表
     let left=this
     let data={
       userId:left.data.userId,
     }
     axios.get(api.customerAllTasks,data).then(res => {
         if(res.data.code==200){
           let data=res.data.data
           let listTab=[
            //  {
            //    taskName:'全部',
            //    feedPostId:''
            //  }
           ]
           data.forEach(item => {
             listTab.push(item)
           });
           left.setData({
             dayList:listTab,
             // date:res.data.data[0].date
           })
           left.feedPostUserPage()
    left.roomFeedbackList()
         }else{
           wx.showToast({
             title:  res.data.msg,
             icon: 'none',
             duration: 2000//持续的时间
           })
         }
     })
   },
   swichTag(e){
     let current=e.currentTarget.dataset.current
     let taskNodeId=e.currentTarget.dataset.tasknodeid
     this.setData({
       tagIndex:current,
       taskNodeId:taskNodeId
     })
     this.feedPostUserPage()
   },
   swichNav(e){
     let current=e.currentTarget.dataset.current
     let date=e.currentTarget.dataset.date  
     let endDate=e.currentTarget.dataset.enddate  
     let startDate=e.currentTarget.dataset.startdate  
     let feedPostId=e.currentTarget.dataset.feedpostid
     let taskName=e.currentTarget.dataset.taskname
     this.setData({
       dayIndex:current,
       date:date,
       tagIndex:-1,
       taskNodeId:'',
       endDate:endDate,
       startDate:startDate
     })
     if (taskName=='全部') {
       this.setData({
         taskNodeId:''
       })
      this.feedPostUserPage()
       return
     }
     // this.feedPostInfo(feedPostId)
     this.feedPostUserPage()
   },
   feedPostInfo(feedPostId){//查询动态详情查询动态详情
     let left=this
     let data={
     }
     if(feedPostId){
       data.postId=feedPostId
     }
     axios.get(api.feedPostInfo,data).then(res => {
         if(res.data.code==200){
           if(res.data.data){
           let data=res.data.data
       
             left.setData({
               userPageList:data,
             })
           }else{
             left.setData({
               userPageList:[],
             })
           }
         }else{
           wx.showToast({
             title:  res.data.msg,
             icon: 'none',
             duration: 2000//持续的时间
           })
         }
     })
   } ,
   feedPostUserPage(){//查询指定用户朋友圈列表
    wx.showLoading({
      title: '加载中',
      })
     let left=this
     let data={
       pageSize:1000,
       pageNum:1,
       userId:left.data.userId
     }
    //  if(left.data.date){
    //   data.date=left.data.date
    //  }else{
    //   data.date=left.data.dayList.length>0?left.data.dayList[0].date:''
    //  }
    if(left.data.endDate&&left.data.startDate){
      data.endDate=left.data.endDate
      data.startDate=left.data.startDate
     }else{
      data.endDate=left.data.dayList.length>0?left.data.dayList[0].endDate:''
      data.startDate=left.data.dayList.length>0?left.data.dayList[0].startDate:''
     }
     if(left.data.taskNodeId){
       data.taskNodeId=left.data.taskNodeId
     }
     axios.get(api.customerServiceStep,data).then(res => {
         if(res.data.code==200){
           let data=res.data.rows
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
             userPageList:data,
           })
           wx.hideLoading()
          //  left.getTextHeight()
         }else{
           wx.showToast({
             title:  res.data.msg,
             icon: 'none',
             duration: 2000//持续的时间
           })
         }
     })
   } ,
   roomFeedbackList(){//查询指定用户评价列表
     let left=this
     let data={
       pageSize:1000,
       pageNum:1,
       userId:left.data.userId,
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
   topicDetails(e){
     let topicId=e.currentTarget.dataset.topicid
     wx.navigateTo({
       url: '/pages/topicDetails/topicDetails?topicId='+topicId,
     })
   },
   communityBookmark(e){//社区动态收藏
     let postId=e.currentTarget.dataset.postid
     let left=this
     let data={
       postId:postId,
     }
     axios.put(api.communityBookmark,data).then(res => {
         if(res.data.code==200){
           left.communityRecord()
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
           left.feedPostUserPage()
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
           left.feedPostUserPage()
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
     axios.put(api.saveLike,data).then(res => {
         if(res.data.code==200){
           // wx.showToast({
           // 	title:  '点赞成功',
           // 	icon: 'none',
           // 	duration: 2000//持续的时间
           // })
           left.communityRecord()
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
   getCustomerServiceStep(){//获取用户服务过程天数以及对应的节点
    wx.showLoading({
      title: '加载中',
      })
     let left=this
     let data={
       userId:left.data.userId,
       group:'week'
     }
     axios.get(api.getCustomerServiceStep,data).then(res => {
         if(res.data.code==200){
           let data=res.data.data
           let listTab=[
            //  {
            //    dayName:'全部',
            //    feedPostId:''
            //  }
           ]
           data.forEach(item => {
             listTab.push(item)
           });
           left.setData({
             dayList:listTab,
             taskNodeId:listTab[0].stepList.length>0?listTab[0].stepList[0].taskNodeId:'',
             date:listTab.length>0?listTab[0].date:'',
             // date:res.data.data[0].date
             endDate:listTab.length>0?listTab[0].endDate:'',
             startDate:listTab.length>0?listTab[0].startDate:'',
           })
           left.feedPostUserPage()
           left.roomFeedbackList()
           wx.hideLoading()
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
     return
   },
   getTextHeight() {
      let left=this
    let userPageList=left.data.userPageList
      const query = wx.createSelectorQuery();
query.selectAll('.mother2').boundingClientRect(function(rects) {
  for (let i = 0; i < rects.length; i++) {
    if (rects[i].height >123) {
      left.setData({
        [`userPageList[${i}].packUpShow`]:false,
        [`userPageList[${i}].moreBtn`]:true,
        [`userPageList[${i}].moreBtns`]:true,
      })
  }else{
    left.setData({
      [`userPageList[${i}].packUpShow`]:false,
      [`userPageList[${i}].moreBtn`]:false,
      [`userPageList[${i}].moreBtns`]:false,
    })
  }
  }
  // rects.forEach(function(rect) {
  //   console.log(rect.height);
       
  //  userPageList.forEach(item=>{

  //   })
  // });
  // console.log(userPageList);
  // left.setData({
  //   userPageList:userPageList
  // })
}).exec();
  },
  packUp(e){//收起全文
    let index=e.currentTarget.dataset.index
    this.setData({
      [`userPageList[${index}].packUpShow`]:!this.data.userPageList[index].packUpShow,
      [`userPageList[${index}].moreBtns`]:!this.data.userPageList[index].moreBtns
    })
  }
 })