// pages/newLogin/employeeRegister/employeeRegister.js
const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    wzColor:"#ffffff",
    tenantId:'',
    merchantDetail:''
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
  next(){
    if(this.data.merchantDetail.companyName&&this.data.tenantId){
      wx.navigateTo({
        url: '/pages/newLogin/employeeRegisters/employeeRegisters?tenantId='+this.data.tenantId,
      })
    }else{
      wx.showToast({
        title: '请输入企业编号查出对应的企业名称',
        icon: 'none',
        duration: 2000//持续的时间
      })
    }

  },
  bindInput(e){
     this.getmerchantDetail(e.detail.value)
    this.setData({
      tenantId:e.detail.value
    })
  },
  getmerchantDetail(tenantId){//通过tenantId获取商户详细信息
    let left=this
    let data={
      tenantId:tenantId
    }
    axios.get(api.merchantDetail,data).then(res => {
      if(res.data.code==200){
        let data=res.data.data
            left.setData({
              merchantDetail:data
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
  cancel(){//取消
      wx.navigateBack({
        delta: 1  // 返回的页面数，如果 delta 大于现有页面数，则返回到首页。
      });
  },
})