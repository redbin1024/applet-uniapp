// pages/newLogin/addEmployee/addEmployee.js
const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    bgColor:'',
    employeeDetail:'',
    currentDetail:''
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.employeeDetail(options.employeeId)
    this.getcurrentDetail()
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
  employeeDetail(employeeId){//查询员工详情
    let left=this
    let data={
      employeeId:employeeId
    }
    axios.get(api.employeeDetail,data).then(res => {
      if(res.data.code==200){
        let data=res.data.data
            left.setData({
              employeeDetail:data,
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
  getcurrentDetail(){//获取当前商户详情
    let left=this
    axios.get(api.currentDetail).then(res => {
      if(res.data.code==200){
        let data=res.data.data
            left.setData({
              currentDetail:data,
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
})