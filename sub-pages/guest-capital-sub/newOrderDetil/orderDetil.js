// sub-pages/guest-capital-sub/newOrderDetil/orderDetil.js
const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
const App = getApp();
Page({

  /**
   * 页面的初始数据
   */
  data: {
    customerId:'',
    orderDetailList:'',
    roomId:'',
    materialConsumeList:[]
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.setData({
      customerId:options.customerId
    })
    this.getOrderDetail(options.customerId)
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
  getOrderDetail(customerId){
    let left=this
    let data={
      customerId:customerId
    }
    axios.get(api.getOrderDetail,data).then(res => {
      if(res.data.code==200){
        let item=res.data.data
        if (item) {
          if (item.entryTime) {
            item.entryTimeShow = item.entryTime.substring(0, 10);
          } else if (item.createTime) {
            item.entryTimeShow = item.createTime.substring(0, 10);
          } else {
            item.entryTimeShow = '';
          }
        }
        left.setData({
          orderDetailList:item,
          roomId:item.roomId || ''
        })
        if (item.roomId) {
          left.getRoomMaterialConsume(item.roomId)
        }
      }else{
        wx.showToast({
          title:  res.data.msg,
          icon: 'none',
          duration: 2000//持续的时间
        })
      }
    })
  },
  getRoomMaterialConsume(roomId){
    let left=this
    axios.get(api.materialStatsRoom + '/' + roomId).then(res => {
      if(res.data.code==200){
        let list = res.data.data || []
        list = list.map(item => ({
          ...item,
          totalAmount: parseFloat(item.totalAmount || 0).toFixed(2)
        }))
        left.setData({
          materialConsumeList:list
        })
      }
    }).catch(err => {
      console.error('[newOrderDetail] 获取物料消耗失败:', err)
    })
  },
  next(){
        wx.navigateTo({
          url: '/sub-pages/guest-capital-sub/orderDetil/orderDetil?customerId=' +this.data.customerId,
        })
    
  }
})