// pages/management/customer/customer.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
    navList: ['收藏', '点赞', '评论',"转发"],
    nav_type: 0,
    wzColor:'',
    bgColor:'',
    list:[
      {
        date:'2024-02-11',
        coment:[
          {
            name:'浏览了《产康姐姐太细心》的动态',
            title:'14:21 浏览3分钟'
          },
          {
            name:'浏览了《产康姐姐太细心》的动态',
            title:'14:21 浏览3分钟'
          }
        ]
      },
      {
        date:'2024-02-11',
        coment:[
          {
            name:'浏览了《产康姐姐太细心》的动态',
            title:'14:21 浏览3分钟'
          },
        ]
      }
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
  onPageScroll:function(e) {
    if(e.scrollTop>0){
      this.setData({
        bgColor:'#ffffff',
        wzColor:'black'
      })
    }else if(e.scrollTop<2){
      this.setData({
        bgColor:'',
        wzColor:''
      })
    }
  },
  changeType: function (e) {
    let {
      index
    } = e.currentTarget.dataset;
    if (this.data.nav_type=== index || index === undefined) {
      return false;
    } else {
      this.setData({
        nav_type: index
      })
    }
 
  },
})