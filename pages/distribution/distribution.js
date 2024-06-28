// pages/distribution/distribution.js
const axios = require('../../utils/request.js').default;
const api = require('../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    mobileNannyList:[]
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
   this.mobileNannyPage()//分页查询移动月嫂列表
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
  postpartum(){
    wx.navigateTo({
      url: '/pages/irregularityDetails/irregularityDetails',
    })
  },
  consult(e){
    let nurseId=e.currentTarget.dataset.nurseid
    wx.navigateTo({
      url: '/pages/healthDetails/healthDetails?nurseId='+nurseId,
    })
  },
  mobileNannyPage(){//分页查询移动月嫂列表
    let left=this
    let data={
      pageSize:1000,
      pageNum:1
    }
		axios.get(api.mobileNannyPage,data).then(res => {
				if(res.data.code==200){
				  left.setData({
						mobileNannyList:res.data.rows,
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
