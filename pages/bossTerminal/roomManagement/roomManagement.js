// pages/newTailAfter/roomManagement/roomManagement.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
   tabList:[
     {
       name:'排房'
     },
     {
      name:'房态'
    }
   ],
   tabIndex:0,
   dayList:[
     {
      dayName:'一月份'
     },
     {
      dayName:'二月份'
    },
    {
      dayName:'三月份'
    },
    {
      dayName:'四月份'
    },{
      dayName:'五月份'
    }
    ,{
      dayName:'六月份'
    }
    ,{
      dayName:'七月份'
    }
    ,{
      dayName:'八月份'
    }
    ,{
      dayName:'九月份'
    }
   ],
   dayIndex:-1,
   dateList:[
     {
       name:'08.04'
     },
     {
      name:'08.05'
    },
    {
      name:'08.06'
    },
    {
      name:'08.07'
    },
    {
      name:'08.08'
    },
    {
      name:'08.09'
    },
    {
      name:'08.10'
    },
    {
      name:'08.11'
    },
    {
      name:'08.12'
    },
    {
      name:'08.13'
    }, {
      name:'08.14'
    }
   ],
   titleList:[
     {
      name:'房间号'
     },
     {
      name:'8001'
     },
     {
      name:'8002'
     },
     {
      name:'8003'
     },
     {
      name:'8004'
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
  tab(e){
    console.log(e);
    let index=e.currentTarget.dataset.index
    this.setData({
      tabIndex:index
    })
  },
  swichNav(e){
    let current=e.currentTarget.dataset.current
    this.setData({
      dayIndex:current,
    })
  },
})