// pages/postpartum/postpartum.js
const axios = require('../../utils/request.js').default;
const api = require('../../config/api.js');
const point = require('../../utils/basePoint.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    aaaa:'',
    suiteList:[],
    pageList:[],
    SessionFrom:''
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
 this.setData({
   aaaa:options.jobInfoId,
    SessionFrom:wx.getStorageSync('tenantId')+','+wx.getStorageSync('userInfo').nickname+','+'产后康复'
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
    this.suiteRrecommendation()
    this.postpartumRecoveryPage()
    var newDateTime = Date.parse(new Date())
    let data={
     eventType:'PAGE_VIEW',
     pageUrl:'pages/postpartum/postpartum',
     module:'recovery',
     eventTime:newDateTime,
     pageTitle:'产后康复'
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
    return {
      title:'分享',
      path: '/pages/postpartum/postpartum?jobInfoId=111111'
    };
  },
  postpartumNext(e){
    let projectId=e.currentTarget.dataset.projectid
    wx.navigateTo({
      url: '/pages/postpartumDetails/postpartumDetails?projectId='+projectId,
    })
  },
  postpartumRecoveryPage(){//查询优惠套餐列表
    let left=this
    let data={
      pageSize:1000,
      pageNum:1
    }
    axios.get(api.postpartumRecoveryPage,data).then(res => {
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
    axios.get(api.recoveryRecommendation).then(res => {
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
})
