// pages/tailAfter/followUp/followUp.js
const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    notes:'',
    customerId:''
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
   this.setData({
    customerId:options.customerId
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
  getMonthAndDay(){
    // 获取当前时间
const now = new Date();
// 格式化时间为YYYY-MM-DD HH:mm:ss
const year = now.getFullYear();
const month = (now.getMonth() + 1).toString().padStart(2, '0');
const day = now.getDate().toString().padStart(2, '0');
const hours = now.getHours().toString().padStart(2, '0');
const minutes = now.getMinutes().toString().padStart(2, '0');
const seconds = now.getSeconds().toString().padStart(2, '0');
const formattedTime = `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  return formattedTime
  },
  cofig(){
    let left=this
    if(left.data.notes==''){
      wx.showToast({
        title: "请选择跟进",
        icon: 'none',
        duration: 2000//持续的时间
      })
      return
    }
    this.customerFollowUp()
  },
  customerFollowUp(){//跟进客户
    wx.showLoading({
      title: '加载中',
      })
    let left=this
		let data={
			customerId:left.data.customerId,
      followUpDate:left.getMonthAndDay(),
      notes:left.data.notes
    }
		axios.post(api.customerFollowUp,data).then(res => {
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
      notes:value

    })
  }
})