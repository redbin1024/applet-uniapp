// packageA/pages/salesSection/index.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
    timeTabIndex:1,
    timeTabList:[
      {
        month:-3,
        name:'今日', 
      },
      {
        month:-1,
        name:'本月',
      },
    ],
    tagList:[
      {
        name:'预算低',
        num:'1234'
      },
      {
        name:'预算低预算低',
        num:'1234'
      },
      {
        name:'预算低预算',
        num:'1234'
      },
      {
        name:'预算低预',
        num:'1234'
      },
      {
        name:'预算低预',
        num:'1234'
      },
      {
        name:'预算低预',
        num:'1234'
      },
      {
        name:'预算低预',
        num:'1234'
      },
      {
        name:'预算低预',
        num:'1234'
      }
    ],
    showTag:false,
    intentionTab:[
      {
        name:'高意向',
        num:'1234',
        color:'#3F6FFF'
      },
      {
        name:'中意向',
        num:'1234',
        color:'#F84343'
      },
      {
        name:'低意向',
        num:'123',
        color:'#34D1BF'
      },
      {
        name:'全部',
        num:'34',
        color:'#696D6E'
      }
    ],
    status:1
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
  timeTab(e){
    let index=e.currentTarget.dataset.index
    let month=e.currentTarget.dataset.month
    this.setData({
      timeTabIndex:index,
      newMonth:month,
      choicename:'历史'
    })
    this.getnewLeadStats()
  },
  unfold(){
    this.setData({
      showTag:!this.data.showTag
    })
  }
})