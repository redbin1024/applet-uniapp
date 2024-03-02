// pages/myFavorite/myFavorite.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
    showFacility:false,
    Interface:[1,2,3],
    currentIndex:2,
    tabList:[
      {
        name:'界面'
      },
      {
        name:'动态'
      },
      {
        name:'话题'
      }
    ],
    imgList:[
      {
        img:'http://47.106.72.143:9000/tools/files/1750417822270951425/download'
      },
      {
        img:'http://47.106.72.143:9000/tools/files/1750417822270951425/download'
      },
      {
        img:'http://47.106.72.143:9000/tools/files/1750417822270951425/download'
      },
      {
        img:'http://47.106.72.143:9000/tools/files/1750417822270951425/download'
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
  logFacility(){
    this.setData({
      showFacility:!this.data.showFacility
    })
  },
    //用户点击tab时调用
    titleClick: function (e) {
      console.log(e.currentTarget.dataset.index);
        this.setData({
          //拿到当前索引并动态改变
          currentIndex: e.currentTarget.dataset.index,
        })
    },
})