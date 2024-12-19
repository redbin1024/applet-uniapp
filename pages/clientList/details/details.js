const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    OrderDetail:'',
    customerDetail:'',
    steps:[],
    tabs: [
      {
        name:'详情信息',
      },
      {
        name:'跟进记录',
      },
      {
        name:'订单详情',
      }
    ],
    tabIndex:0,
    intentionTab:['高意向','中意向','低意向'],
    statusList:[
      {
        name:'未到店',
        check:false
      },
      {
        name:'到店',
        check:true
      },
      
    ],
    numList:['一次到店','二次到店','三次到店','四次到店','五次到店']
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.getCustomerDetail(options.customerId)//查询客户详情
    this.getFollowedLogs(options.customerId)//分页查询跟进记录列表
    this.getOrderDetail(options.customerId)//获取订单详情-销售端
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
     // 处理点击tab
     onTabClick(e) {
      let id = e.currentTarget.id;
      this.setData({
        tabIndex: id,
      })
    },
    getCustomerDetail(customerId){//查询客户详情
      let left=this
      let data={
        customerId:customerId
      }
      axios.get(api.customerDetail,data).then(res => {
        if(res.data.code==200){
          let data=res.data.data
             left.setData({
              customerDetail:data,
             })
            }else{
              wx.showToast({
                title:  res.data.msg,
                icon: 'none',
                duration: 2000//持续的时间
              })
            }
      })
    },
    getFollowedLogs(customerId){//分页查询跟进记录列表
      let left=this
      let data={
        pageSize:100,
        pageNum:1,
        customerId:customerId
      }
      axios.get(api.followedLogs,data).then(res => {
        if(res.data.code==200){
          let data=res.data.rows
          let steps=[]
             data.forEach(item=>{
              steps.push({
                text:item.updateTime,
                desc:item.notes
              })
             })
             left.setData({
              followedLogs:data,
              steps:steps
             })
            }else{
              wx.showToast({
                title:  res.data.msg,
                icon: 'none',
                duration: 2000//持续的时间
              })
            }
      })
    },
    getOrderDetail(customerId){//获取订单详情-销售端
      let left=this
      let data={
        customerId:customerId
      }
      axios.get(api.getOrderDetail,data).then(res => {
        if(res.data.code==200){
          let data=res.data.data
             left.setData({
              OrderDetail:data,
             })
            }else{
              // wx.showToast({
              //   title:  res.data.msg,
              //   icon: 'none',
              //   duration: 2000//持续的时间
              // })
            }
      })
    },
})