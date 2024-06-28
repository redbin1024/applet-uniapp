// pages/signIn/signIn.js
const axios = require('../../utils/request.js').default;
const api = require('../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    checkinInfoList:'',
    signinShow:false,
    recordsInfoList:'',
    getShow:false,
    tabIndex:0,
      tabList:[
        {
          text:'1月1日',
          check:true
        },
        {
          text:'1月2日',
          check:true
        },
        {
          text:'1月3日',
          check:true
        },
        {
          text:'1月4日',
          check:true
        },
        {
          text:'1月5日'
        },
        {
          text:'1月6日'
        },
        
      ]
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {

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
      this.recordsInfo()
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
  },
  next(){
    wx.navigateBack({
      delta: 1
    });
  },
  recordsInfo(){//获取当前登录用户签到信息
    let left=this
		axios.get(api.recordsInfo).then(res => {
				if(res.data.code==200){
				  left.setData({
						recordsInfoList:res.data.data,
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
  checkinSignIn(){//签到
    let left=this
		axios.post(api.checkinSignIn).then(res => {
				if(res.data.code==200){
           left.setData({
            signinShow:true
           })
          left.recordsInfo()
				}else{
					wx.showToast({
						title:  res.data.msg,
						icon: 'none', 
						duration: 2000//持续的时间
					})
				}
		})
  },
  lsee(){
    this.setData({
      signinShow:false
     })
  },
  preview(){
    let left=this
    if(left.data.recordsInfoList.checkInRecords[6].isGifts){
      let data={
        giftId:left.data.recordsInfoList.checkInRecords[6].giftsId
      }
      axios.get(api.checkinInfo,data).then(res => {
				if(res.data.code==200){
    left.setData({
      checkinInfoList:res.data.data,
      getShow:!left.data.getShow,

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

  },
  closegetShow(){
    this.setData({
      getShow:!this.data.getShow,
    })
  }
})
