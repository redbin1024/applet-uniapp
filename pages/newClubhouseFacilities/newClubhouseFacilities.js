// pages/newClubhouseFacilities/newClubhouseFacilities.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
    current: 0,
    category:'接待大厅',//菜品类别
    currentIndex:0,
    tabList:[
      {
        name:'接待大厅'
      },
      {
        name:'产康室'
      },
      {
        name:'瑜伽房'
      },
      {
       name:'阳光休闲室'
     },
     {
      name:'阳光休闲室1'
    },
    {
      name:'阳光休闲室2'
    },
    {
      name:'阳光休闲室3'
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
      //用户点击tab时调用
      titleClick: function (e) {
        this.setData({
          //拿到当前索引并动态改变
          currentIndex: e.currentTarget.dataset.index,
          category:e.currentTarget.dataset.name
        })
    },
      //监听轮播图的下标
      monitorCurrent: function (e) {
        // console.log(e.detail.current)
        let current = e.detail.current;
        this.setData({
          current: current
        })
      },
})