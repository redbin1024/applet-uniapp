// sub-pages/boss-terminal-sub/bossTerminal/listDetails/listDetails.js
const axios = require('../../../../utils/request.js').default;
const api = require('../../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    customerId:'',
    detailList:'',
    followedLogList:[],
    logList:[],
    pageSize:10,
    pageNum:1,
    types:'',
    bgColor:'',
    currentIndex:0,
    tabList:[
      {
        name:'操作日志'
      },
      {
        name:'跟进记录'
      }
    ],
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.setData({
      customerId:options.customerId
    })
    this.customerDetail(options.customerId)
    this.operationLogs()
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
      if(this.data.currentIndex==0){
        this.operationLogs()
      }else if(this.data.currentIndex==1){
         this.followedLogs()
      }
      }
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
          this.setData({
            pageSize:10,
            pageNum:1,
            types:'',
          })
          if(index==0){
            this.operationLogs()
          }else if(index==1){
             this.followedLogs()
          }
      },
      operationLogs(){
        //分页查询操作记录列表
          wx.showLoading({
            title: '加载中',
            })
          let left=this
          let data={
            pageSize:left.data.pageSize,
            pageNum:left.data.pageNum,
            customerId:left.data.customerId
          }
          axios.get(api.operationLogs,data).then(res => {
            if(res.data.code==200){
              let data=res.data.rows
              let types =data.length == 10 ? 1 : 2;
              let dtnow;
              if (left.data.pageNum == 1) {
              dtnow = []
              } else {
              dtnow = left.data.logList
              }
               data.forEach(item => {
                 item.check=false
               });
                  left.setData({
                    logList:dtnow.concat(data),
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
      followedLogs(){
        //分页查询跟进记录列表
          wx.showLoading({
            title: '加载中',
            })
          let left=this
          let data={
            pageSize:left.data.pageSize,
            pageNum:left.data.pageNum,
            customerId:left.data.customerId
          }
          axios.get(api.followedLogs,data).then(res => {
            if(res.data.code==200){
              let data=res.data.rows
              let types =data.length == 10 ? 1 : 2;
              let dtnow;
              if (left.data.pageNum == 1) {
              dtnow = []
              } else {
              dtnow = left.data.followedLogList
              }
               data.forEach(item => {
                 item.check=false
               });
                  left.setData({
                    followedLogList:dtnow.concat(data),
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
      customerDetail(customerId){//查询客户详情
        wx.showLoading({
          title: '加载中',
          })
        let left=this
        let data={
          customerId:customerId
        }
        axios.get(api.customerDetail,data).then(res => {
          if(res.data.code==200){
                left.setData({
                  detailList:res.data.data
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
      }
})