// pages/management/index/index.js
import  wxCharts from '../../../wxcharts.js'//引入
Page({

  /**
   * 页面的初始数据
   */
  data: {
    conunt:40,
    currentIndex:0,
    tabList:[
      {
        name:'全部',
        sum:19
      },
      {
        name:'已入住',
        sum:7,
      },
      {
        name:'未入住',
        sum:12,
      }
    ],
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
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
          name: this.data.sum+'/'+this.data.conunt+'天',
          color: '#7cb5ec',
          fontSize: 15
      },
      series: [{
          name: '成交量1',
          data: this.data.sum,
          stroke: false,
          color: '#0BBD71',
      }, {
          name: '成交量2',
          data:this.data.conunt,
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
      //用户点击tab时调用
      titleClick: function (e) {
        console.log(e.currentTarget.dataset.index);
          this.setData({
            //拿到当前索引并动态改变
            currentIndex: e.currentTarget.dataset.index,
          })
      },
      next(){
        wx.navigateTo({
          url: '/pages/management/suiteDetails/suiteDetails',
        })
      }
})