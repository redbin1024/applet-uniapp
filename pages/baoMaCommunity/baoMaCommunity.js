// pages/baoMaCommunity/baoMaCommunity.js
const axios = require('../../utils/request.js').default;
const api = require('../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    unfoldShow:true,
    bgColor:'',
    userIndex:0,
    arriveUserList:[],
    userId:'',
    tabindex:-1,
    dayList:[],
    dayIndex:0,
    userPageList:[],
    types:'',
    pageSize:10,
    pageNum:1,
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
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
  onPageScroll:function(e) {
    if(e.scrollTop>0){
      this.setData({
        bgColor:'#ffffff'
      })
    }else if(e.scrollTop<2){
      this.setData({
        bgColor:''
      })
    }
  },
  arriveUserList(){//查询已到店入住客户列表
    let left=this
		axios.get(api.arriveUserList).then(res => {
				if(res.data.code==200){
				  left.setData({
            arriveUserList:res.data.data,
            userId:res.data.data.length>0?res.data.data[0].userId:''
          })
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
    this.feedPostUserPage(userId) 
    this.getCustomerServiceStep(userId)
   },
   all(){
    this.setData({
      tabindex:-1,
      taskNodeId:'',
      pageNum:1
    })
    this.feedPostUserPage(this.data.userId)
  },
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
           if(item.content.length>65){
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
   packUp(e){//收起全文
    let index=e.currentTarget.dataset.index
    this.setData({
      [`userPageList[${index}].packUpShow`]:!this.data.userPageList[index].packUpShow,
      [`userPageList[${index}].moreBtns`]:!this.data.userPageList[index].moreBtns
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
  momDetails(e){
	  let postId=e.currentTarget.dataset.postid
    wx.navigateTo({
      url: '/pages/newMomDetails/newMomDetails?postId='+postId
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
  previewImage: function (e) {  
    console.log(e);
    var current=e.currentTarget.dataset.src;
    var url=e.currentTarget.dataset.url;
    wx.previewImage({
      current: current, // 当前显示图片的http链接
      urls:url// 需要预览的图片http链接列表
  })
  
  },
  unfold(){
    this.setData({
      unfoldShow:!this.data.unfoldShow
    })
  },
  unfold1(){
    this.setData({
      unfoldShow:!this.data.unfoldShow
    })
  },
})