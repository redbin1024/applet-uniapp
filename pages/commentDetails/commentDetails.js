// pages/commentDetails/commentDetails.js
const axios = require('../../utils/request.js');
const api = require('../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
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
      let {content}=this.data //使用解构 
      //调用发送接口
      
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
              title: res.msg,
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
              title: res.msg,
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
              title: res.msg,
              icon: 'none',
              duration: 2000//持续的时间
            })
          }
      })
    }
})