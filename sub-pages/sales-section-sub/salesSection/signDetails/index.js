// sub-pages/guest-capital-sub/messageNotification/messageNotification.js
const axios = require('../../../../utils/request.js').default;
const api = require('../../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    bgColor:"",
    wzColor:'#ffffff',
    contractDetail:'',
	showBtn:false,
	justsee:0,
    customerContractId:'',
    materialConsumeList:[]
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
   this.getcontractDetail(options.id)
   if(options.justsee){
	   this.setData({
		justsee:options.justsee
	   })
   }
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
        bgColor:'#ffffff',
        wzColor:'black'
      })
    }else if(e.scrollTop<2){
      this.setData({
        bgColor:'',
        wzColor:'#ffffff'
      })
    }
  },
  phoneCall(){
     wx.makePhoneCall({
       phoneNumber:this.data.contractDetail.tel,
       success: function () {
       console.log("成功拨打电话")
       },
       })
   },
   getcontractDetail(id){
    let left=this
    let data={
      customerContractId:id
    }
    axios.get(api.contractDetail,data).then(res => {
      if(res.data.code==200){
              left.setData({
                contractDetail:res.data.data,
                showBtn:res.data.data.actualPaymentType!=3,
                customerContractId:id
              })
              left.getContractMaterialConsume(id)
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
  getContractMaterialConsume(contractId){
    let left=this
    axios.get(api.materialStatsContract + '/' + contractId).then(res => {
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
      console.error('[ContractDetail] 获取合同物料消耗失败:', err)
    })
  },
  cancel(e){//取消
    let left=this
    let id=e.currentTarget.dataset.id
    wx.showModal({
      title: '提示',
      content: '确定取消该订单吗?',
      success: function (res) {
        if (res.confirm) {
          left.getCancel(id)
          // 用户点击确定后的逻辑处理
        } else if (res.cancel) {
          // 用户点击取消后的逻辑处理
        }
      },
      fail: function (err) {
        console.error('弹窗失败', err);
        // 弹窗失败 the error handling
      }
    });
    
  },
  getCancel(id){//取消订单
    let left=this
    let data={
      id:id,
    }
    axios.get(api.cancelOrder,data).then(res => {
      if(res.data.code==200){
        wx.showToast({
          title: '取消成功',
          icon: 'none',
          duration: 2000//持续的时间
        })
        // left.getcontractDetail(id)
        setTimeout(()=>{
          wx.navigateBack({
            delta: 1  // 返回的页面数，如果 delta 大于现有页面数，则返回到首页。
          });
        },2000)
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