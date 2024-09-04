// pages/newGuestCapital/guestCapital/guestCapital.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
    pullDownShow:true,
    downList:[{
      name:'本月'
    },
    {
      name:'本周'
    },
    {
      name:'当天'
    },
  ],
    popUpShow:false,
    bgColor:'',
    currentIndex:0,
    tabList:[
      {
        name:'高意向'
      },
      {
        name:'中意向'
      },
      {
        name:'低意向'
      }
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
  onPageScroll:function(e) {
    if(e.scrollTop>0){
      this.setData({
        bgColor:'#ffffff'
      })
    }else if(e.scrollTop<2){
      this.setData({
        bgColor:''
      })
    }
  },
     //用户点击tab时调用
     titleClick: function (e) {
      let index= e.currentTarget.dataset.index
        this.setData({
          //拿到当前索引并动态改变
          currentIndex:index,
        })
    },
    inform(){//消息通知
      wx.navigateTo({
        url: '/pages/newGuestCapital/inform/inform',
      })
    },
    popUpShow(){//查看客户备注
      this.setData({
        popUpShow:!this.data.popUpShow
      })
    },
    pullDown(){
      this.setData({
        pullDownShow:!this.data.pullDownShow
      })
    }
})