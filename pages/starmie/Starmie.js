// pages/starmie/Starmie.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
    list:[
      {
        name:'环境很好',
        title:"98人提到",
        img:'../../images/icon/Group 48097911@3x.png'
      },
      {
        name:'环境很好',
        title:"98人提到",
        img:'../../images/icon/Group 48097911@3x.png'
      },
      {
        name:'环境很好',
        title:"98人提到",
        img:'../../images/icon/Group 48097911@3x.png'
      },
      {
        name:'环境很好',
        title:"98人提到",
        img:'../../images/icon/Group 48097911@3x.png'
      },
      {
        name:'环境很好',
        title:"98人提到",
        img:'../../images/icon/Group 48097911@3x.png'
      }
    ],
    currentIndex:0,
    tabList: [
      {
       name:'全部'
      },
      {
       name:'视频/图片(142)'
      },
     
    ],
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
  titleClick(e){
    let index=e.currentTarget.dataset.index
    this.setData({
      currentIndex:index
    })
  }
})