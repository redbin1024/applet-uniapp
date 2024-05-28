// pages/commentDetails/commentDetails.js
const axios = require('../../utils/request.js');
const api = require('../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    replyCommentId:'',
      replyType:'',
    replyPostId:'',
    replyShow:false,
    postId:'',
    commentShow:1,
    listComment:[], 
    communityInfo:'',
    content:'',//文本类容
    bottomHeight:0 ,//定义comment容器与page容器下边界之间的距离
    tabList:[
      {
        name:'热度最高'
      },
      {
        name:'最新评论'
      }
    ],
    tabIndex:0
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
     this.communityInfo(options.postId)//查询宝妈社区动态详情
     this.listComment(options.postId)//查询宝妈社区动态评论列表
     this.setData({
      postId:options.postId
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
  tab(e){
    let index=e.currentTarget.dataset.index
    this.setData({
      tabIndex:index
    })
    this.listComment(this.data.postId)
  },
  // 获取焦点 唤起软键盘
  bindfocus(e){
    console.log(e, '键盘弹起')
    console.log(e)
    this.setData({
      bottomHeight:e.detail.height //将键盘的高度设置为comment容器与page容器下边界之间的距离。
    })
   
    },
    // 输入内容
    bindinput(e){
      this.setData({
        content:e.detail.value
      })
    },
    // 失去焦点 
    bindblur(e){
      console.log(e, '收起键盘')
      this.setData({
        bottomHeight:0
      })
    },
    //
    sendOut(){
        let left=this
        if(left.data.content==''){
          wx.showToast({
            title: '请填写回复内容',
            icon: 'none',
            duration: 3000//持续的时间
          })
           return
         }
        let data={
          postId:left.data.replyPostId,
          content:left.data.content
        }
        if(left.data.replyType==2){
           data.parentCommentId=left.data.replyCommentId
        }
        axios.put(api.saveComment,data).then(res => {
            if(res.data.code==200){
             left.communityInfo(left.data.postId)//查询宝妈社区动态详情
             left.listComment(left.data.postId)
             left.setData({
              replyShow:!left.data.replyShow,
              content:''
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
    communityInfo(postId){//查询宝妈社区动态详情
      let left=this
      let data={
        postId:postId,
      }
      axios.get(api.communityInfo,data).then(res => {
          if(res.data.code==200){
            left.setData({
              communityInfo:res.data.data,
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
    listComment(postId){//查询宝妈社区动态评论列表
      let left=this
      let data={
        postId:postId,
        orderType:left.data.tabIndex==0?2:1
      }
      axios.get(api.listComment,data).then(res => {
          if(res.data.code==200){
            let item=res.data.data
            item.forEach(e => {
              e.commentShow=1
            });
            left.setData({
              listComment:item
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
    examine(e){//查看剩余评论
      let index=e.currentTarget.dataset.index
      this.setData({
        ['listComment['+index+'].commentShow']:2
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
           left.communityInfo(left.data.postId)//查询宝妈社区动态详情
          }else{
            wx.showToast({
              title:  res.data.msg,
              icon: 'none',
              duration: 2000//持续的时间
            })
          }
      })
    },
    reply(e){//回复
      let postId=e.currentTarget.dataset.postid
      let replyType=e.currentTarget.dataset.type
      let commentId=e.currentTarget.dataset.commentid
    this.setData({
      replyShow:!this.data.replyShow,
      replyPostId:postId,
      replyCommentId:commentId,
      replyType:replyType
    })
    },
    commentLike(e){//宝妈社区动态评论点赞
      let commentId=e.currentTarget.dataset.commentid
      let left=this
      let data={
        commentId:commentId,
      }
      axios.put(api.commentLike,data).then(res => {
          if(res.data.code==200){
            left.listComment(left.data.postId)
          }else{
            wx.showToast({
              title: res.data.msg,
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

})