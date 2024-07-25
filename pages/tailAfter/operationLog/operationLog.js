// pages/tailAfter/operationLog/operationLog.js
const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    customerId:'',
    operationLogsList:[],
    pageNum:1,
    types:''
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.setData({
      customerId:options.customerId
    })
this.operationLogs(options.customerId)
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
      this.operationLogs()
      }
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {

  },
  operationLogs(){//分页查询操作记录列表
    let left=this
    let data={
      pageSize:10,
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
			dtnow = left.data.operationLogsList
		  }
				  left.setData({
            operationLogsList:dtnow.concat(data),
			types:types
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