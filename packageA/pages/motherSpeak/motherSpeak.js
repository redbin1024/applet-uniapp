 // pages/motherSpeak/motherSpeak.js
const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
const point = require('../../../utils/basePoint.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    typeTab:'ALL',
    nodeList:[],
    newTabIndex:0,
    menu:'',
    navBarHeight:'',
    navStatusBarHeight:'',
    bgColor:'',
    activeHead:false,
	  types:'',
    pageSize:10,
    pageNum:1,
    featuredList:[],
    questionList:[
      {
        questionText:'一大早，大家就开始忙碌起来，挑选一大早，大家就开始忙碌起来，挑选'
      }
    ],
    tabLists:[
      {
        name:'宝妈动态',
        index:2
      },
      {
        name:'热门话题',
        index:1
      },
    ],
    tagIndex:-1,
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
        img:'http://cdn.xiaodingdang1.com/1/120240125/328f8e35-a207-4845-b987-71ca8fd2c79c.png'
      },
      {
        img:'http://cdn.xiaodingdang1.com/1/120240125/328f8e35-a207-4845-b987-71ca8fd2c79c.png'
      },
      {
        img:'http://cdn.xiaodingdang1.com/1/120240125/328f8e35-a207-4845-b987-71ca8fd2c79c.png'
      },
      {
        img:'http://cdn.xiaodingdang1.com/1/120240125/328f8e35-a207-4845-b987-71ca8fd2c79c.png'
      }
    ]
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    wx.setNavigationBarColor({
      frontColor: '#ffffff',
      backgroundColor: '#fff',
      animation: {
        duration: 400,
        timingFunc: 'easeIn'
      }
    })
    if(this.data.tabIndex==2){
      // this.hotList()
      // this.communityRecord()
      this.arriveUserList()
      this.customerPage()
      this.featuredList()
      this.featuredNodList()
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
        console.log(this.data.menu);
        console.log(this.data.navBarHeight);
        console.log(this.data.navStatusBarHeight);
 
      }, fail(err) {
        console.log(err);
      }
    })
    if(this.data.tabIndex==2){
      // this.hotList()
      // this.communityRecord()
      // this.arriveUserList()
      // this.customerPage()
      // this.featuredList()
    }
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
	if(this.data.types==1&&this.data.tabIndex==2){
	  this.setData({
		  pageNum: this.data.pageNum + 1,
	  })
	  this.customerPage()
	}
	if(this.data.types==1&&this.data.tabIndex==1){
		this.setData({
			pageNum: this.data.pageNum + 1,
		})
		this.communityRecord()
	  }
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
  tabLeft(){
    this.setData({
      tabIndex:1
    })
    this.hotList()
    this.communityRecord()
  },
  tabRight(){
    this.setData({
      tabIndex:2
    })
    this.arriveUserList()
  },
  communityRecord(){//查询宝妈社区动态列表
    wx.showLoading({
      title: '加载中',
      })
    let left=this
    let data={
      pageSize:left.data.pageSize,
      pageNum:left.data.pageNum,
      orderType:1
    }
		axios.get(api.communityRecord,data).then(res => {
				if(res.data.code==200){
		  let data=res.data.data.rows
		  let types =data.length == 10 ? 1 : 2;
		  let dtnow;
		  if (left.data.pageNum == 1) {
			dtnow = []
		  } else {
			dtnow = left.data.communityRecord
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
			communityRecord:dtnow.concat(data),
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
            userId:res.data.data?res.data.data[0].userId:''
          })
          // left.dayList()
        //   left.getCustomerServiceStep()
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
    userId:userId
   })
   wx.switchTab({
    url: '/packageA/pages/momCommunity/momCommunity'
  })
  //  wx.navigateTo({
  //   url: '/packageA/pages/momCommunity/momCommunity?userId='+userId,
  // })
  //  this.dayList()
  // this.getCustomerServiceStep()
  //  this.feedPostUserPage()
  },
  dayList(){//查询客户入住天数列表
    let left=this
    let data={
      userId:left.data.userId
    }
		axios.get(api.customerAllTasks,data).then(res => {
				if(res.data.code==200){
          let data=res.data.data
          let listTab=[
            {
              taskName:'全部',
              feedPostId:''
            }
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
    let feedPostId=e.currentTarget.dataset.feedpostid
    let taskName=e.currentTarget.dataset.taskname
    this.setData({
      dayIndex:current,
      date:date,
      tagIndex:-1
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
            let data=[]
            data.push(res.data.data)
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
          left.customerPage()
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
          left.customerPage()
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
    let left=this
    let data={
      userId:left.data.userId,
    }
		axios.get(api.getCustomerServiceStep,data).then(res => {
				if(res.data.code==200){
          let data=res.data.data
          let listTab=[
            {
              dayName:'全部',
              feedPostId:''
            }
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
  titleClick(e){
    let index = e.currentTarget.dataset.index
    this.setData({
	  tabIndex:index,
	  pageNum:1,
	  types:''
    })
     if(index==1){
      this.hotList()
      this.communityRecord()
     }
     if(index==2){
      this.arriveUserList()
      this.customerPage()
     }
  },
  momDetails(e){
    let postId = e.currentTarget.dataset.postid
    wx.navigateTo({
      url: '/pages/newMomDetails/newMomDetails?postId='+postId,
    })
  },
  momCommunity(e){
	  console.log(e);
	  let userId=e.currentTarget.dataset.userid
    wx.navigateTo({
      url: '/packageA/pages/momCommunity/momCommunity?userId'+userId,
    })
  },
  packUp(e){//收起全文 动态
    let index=e.currentTarget.dataset.index
    this.setData({
      [`userPageList[${index}].packUpShow`]:!this.data.userPageList[index].packUpShow,
      [`userPageList[${index}].moreBtns`]:!this.data.userPageList[index].moreBtns
    })
  },
  packUps(e){//收起全文 话题
    let index=e.currentTarget.dataset.index
    this.setData({
      [`communityRecord[${index}].packUpShow`]:!this.data.communityRecord[index].packUpShow,
      [`communityRecord[${index}].moreBtns`]:!this.data.communityRecord[index].moreBtns
    })
  },
  customerPage(){
    wx.showLoading({
      title: '加载中',
      })
    let left=this
		let data={
      pageSize:left.data.pageSize,
      pageNum:left.data.pageNum,
      type:left.data.typeTab
    }
    // if(left.data.date){
    //   data.date=left.data.date
    // }
    // if(left.data.taskNodeId){
    //   data.taskNodeId=left.data.taskNodeId
    // }
		axios.get(api.customerPage,data).then(res => {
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
           var timearr = item.createTime.replace(" ", ":").replace(/\:/g, "-").split("-");
           item.createTimes=timearr[1]+'/'+timearr[2]+' '+timearr[3]+':'+timearr[4]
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
  },
  featuredList(){
    let left=this
    axios.get(api.featuredList).then(res => {
      if(res.data.code==200){
        let data=res.data.data
        left.setData({
          featuredList:data,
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
  next(){
    wx.navigateBack({
      delta: 1
    });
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
  newTab(e){
    let index=e.currentTarget.dataset.index
    let type=e.currentTarget.dataset.type
    this.setData({
      newTabIndex:index,
      typeTab:type,
      pageNum:1
    })
    this.customerPage()
  },
  headTab(e){
    let index=e.currentTarget.dataset.index
    this.setData({
      tabIndex:index,
      pageNum:1,
      types:''
      })
       if(index==1){
        this.hotList()
        this.communityRecord()
       }
       if(index==2){
        this.arriveUserList()
        this.customerPage()
       }
  },
  featuredNodList(){//查询精选节点列表
    let left=this
    let data={
      limit:5,
    }
		axios.get(api.featuredNodList,data).then(res => {
				if(res.data.code==200){
				  left.setData({
						nodeList:res.data.data,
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
