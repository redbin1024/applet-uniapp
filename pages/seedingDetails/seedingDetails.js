// pages/seeding/seeding.js
const axios = require('../../utils/request.js').default;
const api = require('../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    backgroundArr:[],
    feedPostInfo:'',
    myPageList:[],
    types:'',
    pageSize:10,
    pageNum:1,
    listData:[1,2,3,4,5],
		indicatorDots: true,
		autoplay: true,
		interval: 4000,
    duration: 1000,
    userId:'',
    bgColor:''
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.setData({
      userId:options.userId
    })
   this.getList()
   this.getfeedPostInfo(options.postId)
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
      this.getList()
      }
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

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {

  },
  getList(){
    wx.showLoading({
      title: '加载中',
      })
    let left=this
    let data={
      pageSize:left.data.pageSize,
      pageNum:left.data.pageNum,
      // userId:left.data.userId
      type:'USER'
    }
    axios.get(api.customerPage,data).then(res => {
      if(res.data.code==200){
        let data=res.data.rows
        let types =data.length == 10 ? 1 : 2;
        let dtnow;
        if (left.data.pageNum == 1) {
        dtnow = []
        } else {
        dtnow = left.data.myPageList
        }
            left.setData({
              myPageList:dtnow.concat(data),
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
  getfeedPostInfo(postId){
    // wx.showLoading({
    //   title: '加载中',
    //   })
    let left=this
    let data={
      postId:postId,
    }
    axios.get(api.feedPostInfo,data).then(res => {
      if(res.data.code==200){
        let data=res.data.data
        let list=[]
        if (data&&data.videos!=null) {
					data.videos.forEach(item => {
						let data = {
							type: 'video',
							url: item,
						}
						list.push(data)
					})
				}
				if (data) {
					data.contentPhotos.forEach(item => {
						let data = {
							type: 'image',
							url: item,
						}
						list.push(data)
					})
        }
        var timearr = data.createTime.replace(" ", ":").replace(/\:/g, "-").split("-");
        data.createTimes=timearr[1]+'/'+timearr[2]+' '+timearr[3]+':'+timearr[4]
        console.log(res.data.data);
            left.setData({
              backgroundArr:list,
              feedPostInfo:data,
              titleName:data.nickname+'动态'
            })
            // wx.hideLoading()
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
		let maparr = this.data.backgroundArr
		let index = event.currentTarget.dataset.index
		// 既有视频又有图片用这个
		wx.previewMedia({
			sources: maparr,
			// 官方文档 : 素材展示列表 是个数组对象 一个url链接 一个type 判断这是视频还是图片
			// 接收image 和 video 所以处理数据时 最好给个type 指定 image 或者 video
			current: index
			// 当前显示的资源序号
		})
  },
  likesCount(e){//点赞
    let postId=e.currentTarget.dataset.postid
    let type=e.currentTarget.dataset.type
    let left=this
    let data={
      postId:postId,
    }
    axios.get(api.feedPostLikes,data).then(res => {
        if(res.data.code==200){
          if (type==2) {
            left.getList()
          }else if (type==1) {
            left.getfeedPostInfo(postId)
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
  favoriteCount(e){//收藏
    let postId=e.currentTarget.dataset.postid
    let left=this
    let data={
      postId:postId,
    }
    axios.get(api.feedPostFavorite,data).then(res => {
        if(res.data.code==200){
          left.getfeedPostInfo(postId)
        }else{
          wx.showToast({
            title:  res.data.msg,
            icon: 'none',
            duration: 2000//持续的时间
          })
        }
    })
  },
  next(e){
    let postId=e.currentTarget.dataset.postid
    let userId=e.currentTarget.dataset.userid
    wx.navigateTo({
      url: '/pages/seedingDetails/seedingDetails?postId='+postId+'&userId='+userId,
    })
  }
})