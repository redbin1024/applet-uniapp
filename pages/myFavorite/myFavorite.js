// pages/myFavorite/myFavorite.js
const axios = require('../../utils/request.js').default;
const api = require('../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    pageViewList:[],//分页查询我收藏页面&界面列表
    favoritePageList:[],//查询当前用户收藏的朋友圈动态
    pageTopicList:[],//分页查询我收藏的话题列表
    pagePostList:[],//分页查询我收藏宝妈社区动态列表
    showFacility:false,
    Interface:[1,2,3],
    currentIndex:0,
    tabList:[
      {
        name:'界面'
      },
      {
        name:'动态'
      },
      {
        name:'话题'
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
      },
    
    ]
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    if(this.data.currentIndex==0){
      this.pageView()//分页查询我收藏页面&界面列表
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
  logFacility(){
    this.setData({
      showFacility:!this.data.showFacility
    })
  },
    //用户点击tab时调用
    titleClick: function (e) {
      console.log(e.currentTarget.dataset.index);
        this.setData({
          //拿到当前索引并动态改变
          currentIndex: e.currentTarget.dataset.index,
        })
        if(e.currentTarget.dataset.index==0){
          this.pageView()//分页查询我收藏页面&界面列表
        }
        if(e.currentTarget.dataset.index==1){
          this.favoritePage()//查询当前用户收藏的朋友圈动态
        }
        if(e.currentTarget.dataset.index==2){
          this.pageTopic()//分页查询我收藏的话题列表
          this.pagePost()//分页查询我收藏宝妈社区动态列表
        }
    },
    pageView(){//分页查询我收藏页面&界面列表
      let left=this
      let data={
        pageSize:1000,
        pageNum:1
      }
      axios.get(api.pageView,data).then(res => {
          if(res.data.code==200){
            left.setData({
              pageViewList:res.data.rows,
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
    favoritePage(){//查询当前用户收藏的朋友圈动态
      let left=this
      let data={
        pageSize:1000,
        pageNum:1
      }
      axios.get(api.favoritePage,data).then(res => {
          if(res.data.code==200){
            left.setData({
              // favoritePageList:res.data.rows,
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
    pageTopic(){//分页查询我收藏的话题列表
      let left=this
      let data={
        pageSize:1000,
        pageNum:1
      }
      axios.get(api.pageTopic,data).then(res => {
          if(res.data.code==200){
            left.setData({
              pageTopicList:res.data.rows,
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
    pagePost(){//分页查询我收藏宝妈社区动态列表
      let left=this
      let data={
        pageSize:1000,
        pageNum:1
      }
      axios.get(api.pagePost,data).then(res => {
          if(res.data.code==200){
            left.setData({
              pagePostList:res.data.rows,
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
