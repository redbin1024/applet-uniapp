// pages/pregnancyAssistant/pregnancyAssistant.js
const axios = require('../../utils/request.js').default;
const api = require('../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    gestationWeek:'',
    forList:42,
   tabIndex:1,
   tabList:[{
     text:'定期体检'
   },
  {
  text:'注意饮食'
  }],
  pregnancyTracker:''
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
    this.gestationWeeks()//获取当前用户预产期信息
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
  pregnancyTracker(gestationWeek){//获取孕期助手周数据
    let left=this
    let data={
      gestationWeek:gestationWeek
    }
		axios.get(api.pregnancyTracker,data).then(res => {
				if(res.data.code==200){
				  left.setData({
						pregnancyTracker:res.data.data,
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
  gestationWeeks(){//获取当前用户预产期信息
    let left=this
		axios.get(api.gestationWeeks).then(res => {
				if(res.data.code==200){
				  left.setData({
            gestationWeeks:res.data.data,
            gestationWeek:res.data.data.gestationWeek 
          })
      left.pregnancyTracker(res.data.data.gestationWeek)//获取孕期助手周数据
				}else{
					wx.showToast({
						title:  res.data.msg,
						icon: 'none',
						duration: 2000//持续的时间
					})
				}
		})
  },
  tab(e){
    let index=e.currentTarget.dataset.index
    this.setData({
      tabIndex:index
    })
  },
  clickTab(e){
    let index=e.currentTarget.dataset.index
    this.setData({
      gestationWeek:index+1
    })
    this.pregnancyTracker(index+1)
  },
  next(){
    wx.navigateBack({
      delta: 1
    });
  },
})
