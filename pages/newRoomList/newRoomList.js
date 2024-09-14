// pages/room/roomList.js
const axios = require('../../utils/request.js').default;
const api = require('../../config/api.js');
const point = require('../../utils/basePoint.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    suiteList:[],
    packageList:[],
    pageList:[],
    currentIndex:1,
    tabList:[
      {
        name:'单间'
      },
      {
        name:'套房'
      }
    ],
    SessionFrom:''
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
   this.setData({
    currentIndex:options?options.currentIndex:1,
    SessionFrom:wx.getStorageSync('tenantId')+','+wx.getStorageSync('userInfo').nickname+','+'月子套房'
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
    if(this.data.currentIndex==1){
      this.suitePage()
      this.suiteRrecommendation()
    }else if(this.data.currentIndex==2){
      this.packagePage()
      this.packagerRecommendation()
    }
    var newDateTime = Date.parse(new Date())
    let data={
     eventType:'PAGE_VIEW',
     pageUrl:'pages/roomList/roomList',
     module:'room',
     pageTitle:'月子套房列表',
     eventTime:newDateTime
    }
    point.basePoint(data)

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

    var newDateTime = Date.parse(new Date())
    let data={
      eventId:wx.getStorageSync('eventId'),
      leaveTime:newDateTime
    }
    point.reportEnd(data)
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
        let index= e.currentTarget.dataset.index
          this.setData({
            //拿到当前索引并动态改变
            currentIndex:index,
          })
          if(index==1){
             this.suitePage()
             this.suiteRrecommendation()
          }
          if(index==2){
            this.packagePage()
            this.packagerRecommendation()
         }
      },
      roomNext(e){//套房详情
        let index=this.data.currentIndex
          let suiteId=e.currentTarget.dataset.suiteid
          wx.navigateTo({
            url: '/pages/roomDetails/roomDetails?suiteId='+suiteId,
          })
      },
      packageNext(e){//套餐详情
        let packageId=e.currentTarget.dataset.packageid
        wx.navigateTo({
          url: '/pages/newPackageDetails/newPackageDetails?packageId='+packageId,
        })
      },
      suitePage(){//查询月子套房列表
        let left=this
        let data={
          pageSize:100, 
          pageNum:1,
          onlineStatus:true
        }
        axios.get(api.suitePage,data).then(res => {
            if(res.data.code==200){
              left.setData({
                pageList:res.data.data.rows,
              })
              wx.showToast({
                title:  res.data.msg,
                icon: 'none',
                duration: 2000//持续的时间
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

      packagePage(){//查询优惠套餐列表
        let left=this
        let data={
          pageSize:1000,
          pageNum:1
        }
        axios.get(api.packagePage,data).then(res => {
            if(res.data.code==200){
              left.setData({
                pageList:res.data.rows,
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
      suiteRrecommendation(){//查询套房热门推荐列表
        let left=this
        axios.get(api.suiteRrecommendation).then(res => {
            if(res.data.code==200){
              let data=res.data.data
              data.forEach((item)=>{
                let price1=item.price.slice(0,1)
                let price2=item.price.slice(2,10)
                item.prices=price1+'*'+price2
              })
              left.setData({
                suiteList:data,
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
      packagerRecommendation(){//查询优惠套餐热门推荐列表
        let left=this
        axios.get(api.packagerRecommendation).then(res => {
            if(res.data.code==200){
              let data=res.data.data
              data.forEach((item)=>{
                let packagePrice1=item.packagePrice.slice(0,1)
                let packagePrice2=item.packagePrice.slice(2,10)
                item.packagePrices=packagePrice1+'*'+packagePrice2
              })
              left.setData({
                packageList:data,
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
