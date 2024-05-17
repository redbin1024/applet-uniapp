// pages/management/index/index.js
const axios = require('../../../utils/request.js');
const api = require('../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    roomStatus:'',
    listData:[],
    status:-1,
    selected: 1,//默认选中首页
    color: "#777777",
    selectedColor: "#3F6FFF",
    backgroundColor: "#ffffff",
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
        pagePath: "/pages/management/dataAnalysis/dataAnalysis",
        iconPath: "http://aiermuying.oss-cn-shenzhen.aliyuncs.com/2024/05/17/46f41ef093484c1e9547d6cf618ade59png",
        selectedIconPath: "http://aiermuying.oss-cn-shenzhen.aliyuncs.com/2024/05/17/742bf57a4d70465b8a31d565f8ca180bpng",
        text: "数据分析"
      },
      {
        pagePath: "/pages/management/my/my",
        iconPath: "https://aiermuying.oss-cn-shenzhen.aliyuncs.com/Frame%20722%403x%20%2811%29.png",
        selectedIconPath: "https://aiermuying.oss-cn-shenzhen.aliyuncs.com/Frame%20722%403x%20%288%29.png ",
        text: "我的"
      },

    ],
    currentTab:0,
    tabList:[
      {
        name:'全部',
        sum:19,
        status:-1
      },
      
      {
        name:'待处理',
        sum:72,
        status:0
      },
      {
        name:'处理中',
        sum:12,
        status:1
      },
      {
        name:'已处理',
        status:2
      },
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
   this.getList()
   this.roomStatus()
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
            currentTab: e.currentTarget.dataset.index,
            status:e.currentTarget.dataset.status
          })
          this.getList()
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
        if(left.data.status!=-1){
          data.status=left.data.status
        }
       axios.get(api.roomTodo,data).then(res => {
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
     roomStatus(){//获取房间待办状态数量统计
      let left=this
     axios.get(api.roomStatus).then(res => {
       if(res.data.code==200){
         wx.showToast({
           title: res.data.msg,
           icon: 'none',
           duration: 2000//持续的时间
         })
         left.setData({
          roomStatus:res.data.data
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
   next(e){
     let feedbackId=e.currentTarget.dataset.feedbackid
     wx.navigateTo({
       url: '/pages/management/complaint/complaint?feedbackId='+feedbackId,
     })
   }
})