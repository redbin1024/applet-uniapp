 // pages/motherSpeak/motherSpeak.js
 const axios = require('../../../utils/request.js').default;
 const api = require('../../../config/api.js');
 const config = require('../../../utils/appConfig');
 const point = require('../../../utils/basePoint.js');
 const AUTH = require('../../../utils/auth.js')
 Page({
 
   /**
    * 页面的初始数据
    */
   data: {
    toLoadShows:true,
    isLoading:false,
    notLogShow:false,
    bgColor:'',
    menu:'',
    navBarHeight:'',
    navStatusBarHeight:'',
    feedbackType:'', 
    pageSizes:2,
    pageNums:1,
    toLoadShow:false,
    userIndex:0,
    startDate:'',
    endDate:'', 
    dayList:[],
    dayIndex:0,
	  types:'',
    pageSize:10,
    pageNum:1,
    tabindex:-1,
    listTab:[],
     userPageList:[],
     roomFeedbackList:[],
     userId:'',
     taskNodeId:'',
     arriveUserList:[]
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
    //  this.getCustomerServiceNode(options.userId)
    // this.roomFeedbackList(options.userId) 
    // this.getCustomerServiceStep(options.userId)
     
    //  this.setData({
    //   userId:options.userId
	//  })
    this.arriveUserList()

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
    const hasBindPhone = wx.getStorageSync('hasBindPhone')
		if (!hasBindPhone) {
			this.setData({
				notLogShow:!this.data.notLogShow
			})
		}else{
			this.setData({
				notLogShow:!hasBindPhone
			})
		}
	// AUTH.checkBindPhone().then(() => { });
         // 获取手机系统信息
         wx.getSystemInfo({
          success: res => {
            // 手机系统状态栏高度
            wx.setStorageSync('statusBarHeight', res.statusBarHeight)
            const platform = res.platform
            const menu =  wx.getMenuButtonBoundingClientRect()
            //menu为胶囊，判断是否能读到胶囊位置，读不到则用具体一般数值表示
            if (menu) {
              this.setData({
                menu:menu,
                navBarHeight:menu.height+(menu.top-res.statusBarHeight) *2,
                navStatusBarHeight:res.statusBarHeight+ menu.height+(menu.top-res.statusBarHeight) *2 
              })
              // wx.setStorageSync('menu', menu)
              // // 导航栏高度
              // wx.setStorageSync('navBarHeight', menu.height+(menu.top-res.statusBarHeight) *2 )
              // // 状态栏加导航栏
              // wx.setStorageSync('navStatusBarHeight', res.statusBarHeight+ menu.height+(menu.top-res.statusBarHeight) *2 )
            }else{
              this.setData({
                menu:null,
                navBarHeight:platform === 'android' ? 48 : 44,
                navStatusBarHeight:res.statusBarHeight+ (platform === 'android' ? 48 : 44)
              })
              // wx.setStorageSync('menu', null)
              // // 导航栏高度
              // wx.setStorageSync('navBarHeight', platform === 'android' ? 48 : 44)
              //  // 状态栏加导航栏
              //  wx.setStorageSync('navStatusBarHeight', res.statusBarHeight+ (platform === 'android' ? 48 : 44) )
            }
     
          }, fail(err) {
            console.log(err);
          }
        })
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
	// if(this.data.feedbackType==1){
	// 	this.setData({
	// 		pageNums: this.data.pageNums + 1,
  //   })
  //   console.log(this.data.pageNums);
	// 	this.roomFeedbackList(this.data.userId)
	//   }
   },
   toLoads(){
    if(this.data.feedbackType==1){
      this.setData({
        pageNums: this.data.pageNums + 1,
      })
      console.log(this.data.pageNums);
      this.roomFeedbackList(this.data.userId)
      }
   },
   toLoad(){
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
    // wx.showLoading({
    //   title: '加载中',
    //   })
    this.setData({
      isLoading:true
    })
     let left=this
     let data={
       pageSize:left.data.pageSize,
       pageNum:left.data.pageNum,
       userId:userId
     }
    //  if(left.data.date){
    //    data.date=left.data.date
    //  }
    if(left.data.endDate&&left.data.startDate){
      data.endDate=left.data.endDate
      data.startDate=left.data.startDate
     }else{
      data.endDate=left.data.dayList.length>0&&left.data.dayList[0].endDate?left.data.dayList[0].endDate:''
      data.startDate=left.data.dayList.length>0&&left.data.dayList[0].startDate?left.data.dayList[0].startDate:''
     }
     if(left.data.taskNodeId){
       data.taskNodeId=left.data.taskNodeId
     }
     axios.get(api.customerServiceStep,data).then(res => {
         if(res.data.code==200){
      let data=res.data.rows
      if (data!=null) {
		  let types =data!=null?data.length == 10 ? 1 : 2:'';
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
           var timearr = item.createTime.replace(" ", ":").replace(/\:/g, "-").split("-");
           item.createTimes=timearr[1]+'/'+timearr[2]+' '+timearr[3]+':'+timearr[4]
         })
    let dtnows=dtnow.concat(data)
		   left.setData({
			userPageList:dtnows,
			types:types
          })
          if(dtnows.length==res.data.total){
            left.setData({
              toLoadShow:false
            })
          }
          if(dtnows.length<res.data.total){
            left.setData({
              toLoadShow:true
            })
          }
           left.setData({
            isLoading:false
           })
          }else{
            left.setData({
              isLoading:false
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
   roomFeedbackList(userId){//查询指户定用评列价表
     let left=this
     let data={
       pageSize:left.data.pageSizes,
       pageNum:left.data.pageNums,
       userId:userId
     }
     axios.get(api.roomFeedbackList,data).then(res => {
         if(res.data.code==200){
          let data=res.data.data.rows
          if(data!=null){
          let types =data.length == 2 ? 1 : 2;
          let dtnow;
          if (left.data.pageNums == 1) {
          dtnow = []
          } else {
          dtnow = left.data.roomFeedbackList
          }
          let dtnows=dtnow.concat(data)
           left.setData({
             roomFeedbackList:dtnows,
             feedbackType:types
           })
           if(data.length==0){
            left.setData({
              toLoadShows:false
            })
          }
        }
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
  // getCustomerServiceNode(userId){
  //   let left=this
  //    let data={
  //     userId:userId,
  //    }
  //    axios.get(api.getCustomerServiceNode,data).then(res => {
  //        if(res.data.code==200){
  //          console.log(res.data.data);
  //          let listTab=[
  //            {
  //             nodeName:'全部',
  //             taskNodeId:''
  //            }
  //          ]
  //          res.data.data.forEach(item=>{
  //           listTab.push({
  //             taskNodeId:item.taskNodeId,
  //             nodeName:item.nodeName
  //           })
  //          })
  //          left.setData({
  //           listTab:listTab
  //          })
  //          console.log(listTab);
  //        }else{
  //          wx.showToast({
  //            title:  res.data.msg,
  //            icon: 'none',
  //            duration: 2000//持续的时间
  //          })
  //        }
  //    })
  // },
  tab(e){
    let index = e.currentTarget.dataset.index
    let taskNodeId = e.currentTarget.dataset.tasknodeid
    this.setData({
      tabindex:index,
      taskNodeId:taskNodeId,
      pageNum:1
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
  arriveUserList(){//查询已到店入住客户列表
    let left=this
		axios.get(api.arriveUserList).then(res => {
				if(res.data.code==200){
				  left.setData({
            arriveUserList:res.data.data,
            userId:res.data.data.length>0?res.data.data[0].userId:''
          })
          left.roomFeedbackList(res.data.data.length>0?res.data.data[0].userId:null) 
          left.feedPostUserPage(res.data.data.length>0?res.data.data[0].userId:null)
          left.getCustomerServiceStep(res.data.data.length>0?res.data.data[0].userId:null)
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
     dayIndex:0,
     tabindex:-1,
     taskNodeId:'',
     pageNum:1,
     pageNums:1
    })
    // this.getCustomerServiceNode(userId)
    // this.feedPostUserPage(userId)
    this.feedPostUserPage(userId) 
    this.getCustomerServiceStep(userId)
    this.roomFeedbackList(userId)
   },
   getCustomerServiceStep(userId){//获取用户服务过程天数以及对应的节点
    let left=this
    let data={
      userId:userId,
      group:'week'
    }
		axios.get(api.getCustomerServiceStep,data).then(res => {
				if(res.data.code==200){
          let data=res.data.data
				  left.setData({
            dayList:data,
            endDate:data.length>0?data[0].endDate:'',
            startDate:data.length>0?data[0].startDate:'', 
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
  swichNav(e){
    let current=e.currentTarget.dataset.current
    let endDate=e.currentTarget.dataset.enddate   
    let startDate=e.currentTarget.dataset.startdate  
    let taskName=e.currentTarget.dataset.taskname
    this.setData({
      dayIndex:current,
      tabindex:-1,
      taskNodeId:'',
      endDate:endDate,
      startDate:startDate,
      pageNum:1
    })
    this.feedPostUserPage(this.data.userId)
  },
  all(){
    this.setData({
      tabindex:-1,
      taskNodeId:'',
      pageNum:1
    })
    this.feedPostUserPage(this.data.userId)
  },
  onPageScroll:function(e) {
    if(e.scrollTop>0){
      this.setData({
        bgColor:'#fff'
      })
    }else if(e.scrollTop<2){
      this.setData({
        bgColor:''
      })
    }
  },

 })
