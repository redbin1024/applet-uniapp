// pages/complaint/feedback/feedback.js
const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    dispose:'',
    complaintDetail:'',
    feedbackContent:'',
    complaintId:''
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
   this.setData({
    dispose:options.dispose,
    complaintId:options.complaintId
   })
   this.getComplaintDetail(options.complaintId)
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
  getComplaintDetail(complaintId){
    let left=this
    let data={
      complaintId:complaintId
    }
    axios.get(api.comptaskNodelaintDetail,data).then(res => {
      if(res.data.code==200){
            left.setData({
              complaintDetail:res.data.data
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
  back(){//返回
    wx.navigateBack({
      delta: 1  // 返回的页面数，如果 delta 大于现有页面数，则返回到首页。
    });
  },
  add(){
    //提交
    if(this.data.feedbackContent==''){
      wx.showToast({
        title:  '请填写处理结果',
        icon: 'none',
        duration: 2000//持续的时间
      })
      return
    }
    this.getcomplaintHandle()
  },
  searchInput(e){
    console.log(e);
    this.setData({
      feedbackContent:e.detail.value
    })
  },
  getcomplaintHandle(){//处理投诉
    let left=this
    let data={
      feedbackContent:left.data.feedbackContent,
      complaintId:left.data.complaintId
    }
    axios.post(api.complaintHandle,data).then(res => {
      if(res.data.code==200){
        wx.showToast({
          title:  '处理成功',
          icon: 'none',
          duration: 2000//持续的时间
        })
        setTimeout(()=>{
          wx.navigateBack({
            delta: 1  // 返回的页面数，如果 delta 大于现有页面数，则返回到首页。
          });
        },2000)
          }else{
            wx.showToast({
              title:  res.data.msg,
              icon: 'none',
              duration: 2000//持续的时间
            })
          }
    })
  },
  preview(e){
    let url=e.currentTarget.dataset.url
    let contentPhotos=e.currentTarget.dataset.contentphotos
    wx.previewImage({
      current: url, // 当前显示图片的http链接
      urls: contentPhotos // 需要预览的图片http链接列表
    })
  }
})