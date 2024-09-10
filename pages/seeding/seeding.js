// pages/seeding/seeding.js
const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    myPageList:[],
    types:'',
    pageSize:10,
    pageNum:1,
    listData:[1,2,3,4,5],
		indicatorDots: true,
		autoplay: true,
		interval: 4000,
    duration: 1000,
    backgroundArr:[
      {
        url:'http://cdn.xiaodingdang1.com/2024/09/09/bd018b6868044d9fa8996b0bd7415512.png'
      },
      {
        url:'http://cdn.xiaodingdang1.com/2024/09/09/20c1b528b5eb46ad9edbc719897b7ce2.png'
      },
      {
        url:'http://cdn.xiaodingdang1.com/2024/09/09/64ba7e832eee438bb73d88849380b097.png'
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
    if(this.data.types==1){
      this.setData({
        pageNum: this.data.pageNum + 1,
      })
      this.getList()
      }
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {

  },
  getList(){
    wx.showLoading({
      title: '加载中',
      })
    let left=this
    let data={
      pageSize:left.data.pageSize,
      pageNum:left.data.pageNum,
      userId:left.data.userId
    }
    axios.get(api.feedPostUserPage,data).then(res => {
      if(res.data.code==200){
        let data=res.data.data
        let types =data.length == 10 ? 1 : 2;
        let dtnow;
        if (left.data.pageNum == 1) {
        dtnow = []
        } else {
        dtnow = left.data.myPageList
        }
            left.setData({
              myPageList:dtnow.concat(data),
        types:types
            })
            wx.hideLoading()
          }else{
            wx.showToast({
              title:  res.data.msg,
              icon: 'none',
              duration: 2000//持续的时间
            })
          }
    })
  },
})