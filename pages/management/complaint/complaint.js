// pages/management/complaint/complaint.js
const axios = require('../../../utils/request.js');
const api = require('../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    replyContent:'',
    roomTodoInfo:'',
    evaluateIndex:-1,
    currentTab:-1,
    quotation:{
      show:false
    },
    list:[
      {
        img:'https://aiermuying.oss-cn-shenzhen.aliyuncs.com/happy%403x%20%282%29.png',
        img1:'https://aiermuying.oss-cn-shenzhen.aliyuncs.com/happy%403x%20%281%29.png',
        title:'满意',
        index:2
      },
      {
        img:'https://aiermuying.oss-cn-shenzhen.aliyuncs.com/Group%2048098032%403x%20%281%29.png',
        img1:'https://aiermuying.oss-cn-shenzhen.aliyuncs.com/Group%2048098032%403x.png',
        title:'一般',
        index:3
      },
      {
        img:'https://aiermuying.oss-cn-shenzhen.aliyuncs.com/Sad%403x%20%282%29.png',
        img1:'https://aiermuying.oss-cn-shenzhen.aliyuncs.com/Sad%403x%20%281%29.png',
        title:'不满意',
        index:4
      },
    ],
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
this.roomTodoInfo(options.feedbackId)//查询房间待办详情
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
  titleClick(e){
    this.setData({
      //拿到当前索引并动态改变
      currentTab: e.currentTarget.dataset.index,
    })
  },
  dialogOff(){
    this.setData({
      'quotation.show':!this.data.quotation.show
    })
  },
  useful(){
    wx.showActionSheet({
      itemList: ['A', 'B', 'C'],
      success: function (res) {
        if (!res.cancel) {
          console.log(res)//这里是点击了那个按钮的下标
        }
 
      }
 
    })
  },
  dialogOff(){
    this.setData({
      'quotation.show':false
    })
  },
  evaluate(e){
    let index=e.currentTarget.dataset.index
    this.setData({
      evaluateIndex:index
    })
  },
  roomTodoInfo(feedbackId){//查询房间待办详情
    let left=this
    let data={
      feedbackId:feedbackId
    }
   axios.get(api.roomTodoInfo,data).then(res => {
     if(res.data.code==200){
       wx.showToast({
         title: res.data.msg,
         icon: 'none',
         duration: 2000//持续的时间
       })
       left.setData({
        roomTodoInfo:res.data.data
       })
     }else{
       wx.showToast({
         title: res.data.msg,
         icon: 'none',
         duration: 2000//持续的时间
       })
     }
 })
 },
 dispose(){
   this.setData({
     'quotation.show':!this.data.quotation.show
   })
 },
 roomReply(){//回复投诉
  let left=this
  let data={
    feedbackId:left.data.roomTodoInfo.feedbackId,
    replyContent:left.data.replyContent
  }
 axios.post(api.roomReply,data).then(res => {
   if(res.data.code==200){
     wx.showToast({
       title: res.data.msg,
       icon: 'none',
       duration: 2000//持续的时间
     })
     left.roomTodoInfo(left.data.roomTodoInfo.feedbackId)
     left.setData({
      'quotation.show':!this.data.quotation.show
    })
   }else{
     wx.showToast({
       title: res.data.msg,
       icon: 'none',
       duration: 2000//持续的时间
     })
   }
})
},
cancel(){//否
  this.setData({
    'quotation.show':!this.data.quotation.show
  })
},
send(){//发送
   if(this.data.replyContent==''){
    wx.showToast({
      title: '请填写发送消息',
      icon: 'none',
      duration: 2000//持续的时间
    })
    return
   }
   this.roomReply()
},
searchInput(e){//输入框获取值
  this.setData({
    replyContent: e.detail.value
  })
},
})