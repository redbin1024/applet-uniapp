// pages/newGuestCapital/room/room.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
    popUpShow:false,
    listData:[
      {
        name:'qqqq',
        xh:'1002',
        type:1
      },
      {
        name:'qqqq',
        xh:'1002',
        type:1
      },
      {
        name:'qqqq',
        xh:'1002',
        type:3
      },
      {
        name:'qqqq',
        xh:'1002',
        type:4
      },
      {
        name:'qqqq',
        xh:'1002',
        type:2
      },
      {
        name:'qqqq',
        xh:'1002',
        type:2
      },
    ],
    tabList:[
      {
        name:'入住查询'
      },
      {
       name:'房态管理'
     }
    ],
    tabIndex:0,
    date1:'请选择开始时间',
    date2:'请选择结束时间'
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
  tab(e){
    console.log(e);
    let index=e.currentTarget.dataset.index
    this.setData({
      tabIndex:index
    })
  },
  bindDateChange: function(e) {
    this.setData({
      date1: e.detail.value
    })
  },
  bindDateChanges: function(e) {
    this.setData({
      date2: e.detail.value
    })
  },
  room(){//信息
    this.setData({
      popUpShow:!this.data.popUpShow
    })
  }
})