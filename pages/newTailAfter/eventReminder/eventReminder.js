// pages/tailAfter/remind/remind.js
const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    time:'',
    date:'',
    remark:'',
    customerId:'',
    myReminders:[]
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
      this.setData({
        customerId:options.customerId
      })
      this.getMyReminders()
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
  bindTimeChange: function(e) {
    this.setData({
      time: e.detail.value
    })
  },
  bindDateChange: function(e) {
    this.setData({
      date: e.detail.value
    })
  },
  cofig(){
    let left=this
    if(left.data.date==''){
      wx.showToast({
        title: "请选择月份",
        icon: 'none',
        duration: 2000//持续的时间
      })
      return
    }
    if(left.data.time==''){
      wx.showToast({
        title: "请时间月份",
        icon: 'none',
        duration: 2000//持续的时间
      })
      return
    }
    this.createReminder()
  },
  getMonthAndDay(dateString) {
    const date = new Date(dateString);
    const month = date.getMonth() + 1; // getMonth() 返回的月份是从 0 开始的
    const day = date.getDate();
    // 使用两位数字符串表示月份和日期
    const monthStr = month.toString().padStart(2, '0');
    const dayStr = day.toString().padStart(2, '0');
    return `${monthStr}-${dayStr}`;
  },
  createReminder(){//创建提醒事项
    wx.showLoading({
      title: '加载中',
      })
    let left=this
		let data={
			customerId:left.data.customerId,
      date:left.getMonthAndDay(left.data.date),
      time:left.data.time+':00',
    }
    if(left.data.description){
      data.description=left.data.description
    }
		axios.post(api.createReminder,data).then(res => {
			if(res.data.code==200){
        wx.showToast({
          title:  "创建成功",
          icon: 'none',
          duration: 2000//持续的时间
        })
        setTimeout(()=>{
          wx.navigateBack({
            delta: 1
          })
        },2000)
          wx.hideLoading()
				}else{
					wx.showToast({
						title:  res.data.msg,
						icon: 'none',
						duration: 2000//持续的时间
					})
				}
		})
  },
  bindinput(e){
    let value=e.detail.value
    this.setData({
      description:value
    })
  },
  getMyReminders(){//获取我的提醒事项
    let left=this
   axios.get(api.getMyReminders).then(res => {
     if(res.data.code==200){
       left.setData({
        myReminders:res.data.data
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