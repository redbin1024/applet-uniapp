// pages/management/index/index.js
import  wxCharts from '../../../wxcharts.js'//引入
const axios = require('../../../utils/request.js');
const api = require('../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    statusNumber:'',
    occupancy:'',
    selected: 0,//默认选中首页
    color: "#777777",
    selectedColor: "#3F6FFF",
    backgroundColor: "#ffffff",
    listData:[],
    list: [
      {
        pagePath: "/pages/management/index/index",
        iconPath: "https://aiermuying.oss-cn-shenzhen.aliyuncs.com/Frame%20722%403x%20%289%29.png",
        selectedIconPath: "https://aiermuying.oss-cn-shenzhen.aliyuncs.com/Frame%20722%403x%20%286%29.png",
        text: "首页"
      },
      {
        pagePath: "/pages/management/backlog/backlog",
        iconPath: "https://aiermuying.oss-cn-shenzhen.aliyuncs.com/%E6%B8%85%E5%8D%95_%E4%BF%A1%E6%81%AF_%E8%AE%BE%E5%A4%87%E5%9F%BA%E7%A1%80%E4%BF%A1%E6%81%AF_%E5%B7%A5%E5%8D%95%E4%BF%A1%E6%81%AF%201%403x%20%281%29.png ",
        selectedIconPath: "https://aiermuying.oss-cn-shenzhen.aliyuncs.com/%E6%B8%85%E5%8D%95_%E4%BF%A1%E6%81%AF_%E8%AE%BE%E5%A4%87%E5%9F%BA%E7%A1%80%E4%BF%A1%E6%81%AF_%E5%B7%A5%E5%8D%95%E4%BF%A1%E6%81%AF%201%403x.png",
        text: "待办事项"
      },
      {
        pagePath: "/pages/management/dynamic/dynamic",
        iconPath: "https://aiermuying.oss-cn-shenzhen.aliyuncs.com/Frame%20722%403x%20%2810%29.png ",
        selectedIconPath: "https://aiermuying.oss-cn-shenzhen.aliyuncs.com/Frame%20722%403x%20%287%29.png",
        text: "动态"
      },
      {
        pagePath: "/pages/management/my/my",
        iconPath: "https://aiermuying.oss-cn-shenzhen.aliyuncs.com/Frame%20722%403x%20%2811%29.png",
        selectedIconPath: "https://aiermuying.oss-cn-shenzhen.aliyuncs.com/Frame%20722%403x%20%288%29.png ",
        text: "我的"
      },

    ],
    conunt:40,
    occupancyStatus:0,
    tabList:[
      {
        name:'全部',
        sum:19,
        occupancyStatus:''
      },
      {
        name:'已入住',
        sum:7,
        occupancyStatus:2
      },
      {
        name:'未入住',
        sum:12,
        occupancyStatus:0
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
    this.getList()
    this.statusNumber()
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
        let occupancyStatus=e.currentTarget.dataset.occupancystatus
          this.setData({
            //拿到当前索引并动态改变
            occupancyStatus: e.currentTarget.dataset.index,
            occupancy:occupancyStatus
          })
          this.getList()
      },
      next(e){
        let roomId=e.currentTarget.dataset.roomid
        wx.navigateTo({
          url: '/pages/management/suiteDetails/suiteDetails?roomId='+roomId,
        })
      },
      nav(e) {
        const data = e.currentTarget.dataset
        const url = data.path
        if (url){
          wx.redirectTo({
            url:url,
          })
         
        }
      },
      getList(){//列表
        let left=this
        let data={
          pageSize:1000,
          pageNum:1,
        }
        if(left.data.occupancyStatus!=''){
          data.occupancyStatus=left.data.occupancy
        }
       axios.get(api.roomList,data).then(res => {
         if(res.data.code==200){
           wx.showToast({
             title: res.data.msg,
             icon: 'none',
             duration: 2000//持续的时间
           })
           left.setData({
             listData:res.data.data
           })
         }else{
           wx.showToast({
             title: res.data.msg,
             icon: 'none',
             duration: 2000//持续的时间
           })
         }
     })
     },
     statusNumber(){//查询房间入住状态数量
      let left=this
     axios.get(api.statusNumber).then(res => {
       if(res.data.code==200){
         wx.showToast({
           title: res.data.msg,
           icon: 'none',
           duration: 2000//持续的时间
         })
         left.setData({
          statusNumber:res.data.data
         })
       }else{
         wx.showToast({
           title: res.data.msg,
           icon: 'none',
           duration: 2000//持续的时间
         })
       }
   })
   },
})