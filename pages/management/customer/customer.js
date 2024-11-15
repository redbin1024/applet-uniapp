// pages/management/customer/customer.js
const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    item:'',
    collectList:[],//收藏
    likeList:[],//点赞
    commentList:[],//评论
    userId:'',
    navList: ['收藏', '点赞', '评论'],
    nav_type: 0,
    wzColor:'',
    bgColor:'',
    list:[
      {
        date:'2024-02-11',
        coment:[
          {
            name:'浏览了《产康姐姐太细心》的动态',
            title:'14:21 浏览3分钟'
          },
          {
            name:'浏览了《产康姐姐太细心》的动态',
            title:'14:21 浏览3分钟'
          }
        ]
      },
      {
        date:'2024-02-11',
        coment:[
          {
            name:'浏览了《产康姐姐太细心》的动态',
            title:'14:21 浏览3分钟'
          },
        ]
      }
    ]
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
   this.setData({
     userId:options.userId,
     item:JSON.parse(options.item)
   })
   this.collect()//收藏
  //  this.forward()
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
  onPageScroll:function(e) {
    if(e.scrollTop>0){
      this.setData({
        bgColor:'#ffffff',
        wzColor:'black'
      })
    }else if(e.scrollTop<2){
      this.setData({
        bgColor:'',
        wzColor:''
      })
    }
  },
  changeType: function (e) {
    let {
      index
    } = e.currentTarget.dataset;
    if (this.data.nav_type=== index || index === undefined) {
      return false;
    } else {
      this.setData({
        nav_type: index
      })
      if(index==0){
        this.collect()//收藏
      }
      if(index==1){
        this.like()//点赞
      }
      if(index==2){
        this.comment()//评论
      }
    }

 
  },
  collect(){//收藏
    let left=this
    let data={
      userId:left.data.userId
    }
   axios.get(api.collect,data).then(res => {
     if(res.data.code==200){
       left.setData({
        dataList:res.data.data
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
 like(){//点赞
  let left=this
  let data={
    userId:left.data.userId
  }
 axios.get(api.like,data).then(res => {
   if(res.data.code==200){
     left.setData({
      dataList:res.data.data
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
comment(){//评论
  let left=this
  let data={
    userId:left.data.userId
  }
 axios.get(api.comment,data).then(res => {
   if(res.data.code==200){
     left.setData({
      dataList:res.data.data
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
forward(){//评论
  let left=this
  let data={
    userId:left.data.userId
  }
 axios.get(api.forward,data).then(res => {
   if(res.data.code==200){
     left.setData({
      forwardList:res.data.data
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
})