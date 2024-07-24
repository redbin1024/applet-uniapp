// pages/topicDetails/topicDetails.js
const axios = require('../../utils/request.js').default;
const api = require('../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    bgColor:'',
    color:'#ffffff',
    topicId:'',
    communityRecord:[],
    topicInfo:'',
    currentIndex:1,
    tabList:[
      {
        name:'推荐'
      },
      {
        name:'最新'
      }
    ],
    imgList:[
      {
        img:'http://47.106.72.143:9000/tools/files/1750417822270951425/download'
      },
      {
        img:'http://47.106.72.143:9000/tools/files/1750417822270951425/download'
      },
      {
        img:'http://47.106.72.143:9000/tools/files/1750417822270951425/download'
      },
      {
        img:'http://47.106.72.143:9000/tools/files/1750417822270951425/download'
      }
    ]
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.topicInfo(options.topicId)//查询话题详情
    this.setData({
      topicId:options.topicId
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
    this.topicInfo(this.data.topicId)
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
  comment(e){
    let postId=e.currentTarget.dataset.postid
    wx.navigateTo({
      url: '/pages/commentDetails/commentDetails?postId='+postId,
    })
  },
    //用户点击tab时调用
    titleClick: function (e) {
      console.log(e.currentTarget.dataset.index);
        this.setData({
          //拿到当前索引并动态改变
          currentIndex: e.currentTarget.dataset.index,
        })
        this.communityRecord(this.data.topicInfo.topicId)
    },
    next(){
      wx.navigateBack({
        delta: 1
      });
    },
    topicInfo(topicId){//查询话题详情
      let left=this
      let data={
        topicId:topicId
      }
      axios.get(api.topicInfo,data).then(res => {
          if(res.data.code==200){
            left.setData({
              topicInfo:res.data.data,
            })
            left.communityRecord(res.data.data.topicId)
          }else{
            wx.showToast({
              title:  res.data.msg,
              icon: 'none',
              duration: 2000//持续的时间
            })
          }
      })
    },
    communityRecord(topicId){//查询宝妈社区动态列表
      let left=this
      let data={
        pageSize:1000,
        pageNum:1,
        topicId:topicId,
        orderType:left.data.currentIndex==1?2:1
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
    dynamic(){
      wx.navigateTo({
        url: '/packageA/pages/participateProject/participateProject?topicInfo='+JSON.stringify(this.data.topicInfo)+'&topicId='+this.data.topicId ,
      })
    },
    topicBookmark(e){//话题收藏&订阅
      let topicId=e.currentTarget.dataset.topicid
      let left=this
      let data={
        topicId:topicId,
      }
      axios.put(api.topicBookmark,data).then(res => {
          if(res.data.code==200){
            left.topicInfo(left.data.topicId)
          }else{
            wx.showToast({
              title:  res.data.msg,
              icon: 'none',
              duration: 2000//持续的时间
            })
          }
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
            left.communityRecord(left.data.topicInfo.topicId)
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
    like(e){//点赞
      let left=this
      let data={
        postId:e.currentTarget.dataset.postid
      }
      axios.put(api.saveLike,data).then(res => {
          if(res.data.code==200){
            left.topicInfo(left.data.topicId)//查询话题详情
          }else{
            wx.showToast({
              title:  res.data.msg,
              icon: 'none',
              duration: 2000//持续的时间
            })
          }
      })
    },
    onPageScroll:function(e) {
      if(e.scrollTop>0){
        this.setData({
          bgColor:'linear-gradient(to right,#FFFFFF,#FFFFFF)',
          color:'black'
        })
      }else if(e.scrollTop<2){
        this.setData({
          bgColor:'',
          color:'#ffffff'
        })
      }
    },
})
