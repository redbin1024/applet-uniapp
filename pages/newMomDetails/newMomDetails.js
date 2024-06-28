// pages/newMomDetails/newMomDetails.js
const axios = require('../../utils/request.js').default;
const api = require('../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    userPageList:''
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
     this.feedPostUserPage(options.postId)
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

  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {

  },
  feedPostUserPage(postId){//查询指定用户朋友圈列表
    let left=this
		let data={
      postId:postId,
    }
		axios.get(api.feedPostInfo,data).then(res => {
				if(res.data.code==200){
          let data=res.data.data
          if(data.content.length>115){
            data.packUpShow=false
            data.moreBtns=true
            data.moreBtn=true
          }else{
            data.packUpShow=false
          data.moreBtns=false
          data.moreBtn=false
          }
				  left.setData({
						userPageList:data,
					})
				}else{
					wx.showToast({
						title:  res.data.msg,
						icon: 'none',
						duration: 2000//持续的时间
					})
				}
		})
  } ,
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
  favoriteCount(e){//收藏
    let postId=e.currentTarget.dataset.postid
    let left=this
		let data={
      postId:postId,
		}
		axios.get(api.feedPostFavorite,data).then(res => {
				if(res.data.code==200){
          left.feedPostUserPage(postId)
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
          left.feedPostUserPage(postId)
				}else{
					wx.showToast({
						title:  res.data.msg,
						icon: 'none',
						duration: 2000//持续的时间
					})
				}
		})
  },
  packUp(){//收起全文
    this.setData({
      'userPageList.packUpShow':!this.data.userPageList.packUpShow,
      'userPageList.moreBtns':!this.data.userPageList.moreBtns
    })
  },
})
