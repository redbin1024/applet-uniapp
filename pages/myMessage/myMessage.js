// pages/myMessage/myMessage.js
const axios = require('../../utils/request.js').default;
const api = require('../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    communityLikeList:[],//查询宝妈社区动态我的消息点赞通知
    communityCommentList:[],//查询宝妈社区动态我的消息评论通知
    currentIndex:0,
    tabList:[
      {
        name:'评论'
      },
      {
        name:'点赞'
      }
    ],
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
   if(this.data.currentIndex==0){
    this.communityComment()
   }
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
      //用户点击tab时调用
      titleClick: function (e) {
        console.log(e.currentTarget.dataset.index);
          this.setData({
            //拿到当前索引并动态改变
            currentIndex: e.currentTarget.dataset.index,
          })
          if(e.currentTarget.dataset.index==0){
             this.communityComment()//查询宝妈社区动态我的消息评论通知
          }
          if(e.currentTarget.dataset.index==1){
            this.communityLike()//查询宝妈社区动态我的消息点赞通知
         }
      },
      communityLike(){//查询宝妈社区动态我的消息点赞通知
        let left=this
        let data={
          pageSize:1,
          pageNum:1000,
          type:1
        }
        axios.get(api.communityLike,data).then(res => {
            if(res.data.code==200){
              left.setData({
                communityLikeList:res.data.data,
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
      communityComment(){//查询宝妈社区动态我的消息评论通知
        let left=this
        let data={
          pageSize:1,
          pageNum:1000,
          type:2
        }
        axios.get(api.communityComment,data).then(res => {
            if(res.data.code==200){
              left.setData({
                communityCommentList:res.data.data,
              })
            }else{
              wx.showToast({
                title:  res.data.msg,
                icon: 'none',
                duration: 2000//持续的时间
              })
            }
        })
      }
})
