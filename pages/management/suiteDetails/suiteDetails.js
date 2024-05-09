import  wxCharts from '../../../wxcharts.js'//引入
const axios = require('../../../utils/request.js');
const api = require('../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    roomData:[],    
    sum:14,
    conunt:28,
    listData:''
  },

 /**
   * 生命周期函数--监听页面加载
   */ 
  onLoad(options) {
    this.getList(options.roomId)
    this.feedPostRoomPage(options.roomId)
   
  },
  getCharts(){
    new wxCharts({
      animation: true,
      canvasId: 'ringCanvas',
      type: 'ring',
      extra: {
          ringWidth: 25,
          pie: {
              offsetAngle: -45
          }
      },
      title: {
          name: this.data.listData.moveIntoDays+'/'+this.data.listData.totalDaysBooked+'天',
          color: '#7cb5ec',
          fontSize: 15
      },
      series: [{
          name: '成交量1',
          data: this.data.listData.moveIntoDays,
          stroke: false,
          color: '#0BBD71',
      }, {
          name: '成交量2',
           data:this.data.listData.totalDaysBooked,
           stroke: false,
           color: '#EBEBEB',
      }],
      disablePieStroke: true,
      width: 170,
      height: 170,
      dataLabel: false,
      legend: false,
      padding: 0
  });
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
  getList(roomId){//详情
    let left=this
    let data={
      roomId:roomId
    }
   axios.get(api.roomInfo,data).then(res => {
     if(res.data.code==200){
       wx.showToast({
         title: res.data.msg,
         icon: 'none',
         duration: 2000//持续的时间
       })
       left.setData({
         listData:res.data.data
       })
       left.getCharts()
     }else{
       wx.showToast({
         title: res.data.msg,
         icon: 'none',
         duration: 2000//持续的时间
       })
     }
 })
 },
 feedPostRoomPage(roomId){//套房动态
  let left=this
  let data={
    pageSize:1000,
    pageNum:1,
    roomId:roomId
  }
 axios.get(api.feedPostRoomPage,data).then(res => {
   if(res.data.code==200){
     wx.showToast({
       title: res.data.msg,
       icon: 'none',
       duration: 2000//持续的时间
     })
     left.setData({
       roomData:res.data.rows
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