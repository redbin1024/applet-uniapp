// pages/serverSide/historicalDynamics/historicalDynamics.js
const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    feedPostHistory:[]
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
    this.feedPostHistory()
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
  feedPostRemove(e){
    let postId=e.currentTarget.dataset.postid
    let left=this
    wx.showModal({
      title: '提示',
      content: '确定删除该动态吗?',
      success: function (res) {
        if (res.confirm) { //这里是点击了确定以后
          console.log('用户点击确定')
          let data={
            postId:postId
          }
          axios.get(api.feedPostRemove,data).then(res => {
            if(res.data.code==200){
              wx.showToast({
                title: res.data.msg,
                icon: 'none',
                duration: 2000//持续的时间
              })
              left.feedPostHistory()
            }else{
              wx.showToast({
                title: res.data.msg,
                icon: 'none',
                duration: 2000//持续的时间
              })
            }
        })
        } else { //这里是点击了取消以后
          console.log('用户点击取消')
        }
      }
    })
 
  },
  feedPostHistory(){//获取登录用户信息
    let left=this
    let data={
      pageSize:1000,
      pageNum:1
    }
    axios.get(api.feedPostHistory,data).then(res => {
      if(res.data.code==200){
        wx.showToast({
          title: res.data.msg,
          icon: 'none',
          duration: 2000//持续的时间
        })
        left.setData({
          feedPostHistory:res.data.data.data
        })
      }else{
        wx.showToast({
          title: res.data.msg,
          icon: 'none',
          duration: 2000//持续的时间
        })
      }
  })
  }
})
