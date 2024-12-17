const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    customerDetail:'',
    steps:[
			{text:'2024年2月5日',desc:'这是一条跟进记录这是一条跟进记录这是一条跟进记录这是一条跟进记录'},
			{text:'2024年2月5日',desc:'这是一条跟进记录这是一条跟进记录这是一条跟进记录这是一条跟进记录'},
			{text:'2024年2月5日',desc:'这是一条跟进记录这是一条跟进记录这是一条跟进记录这是一条跟进记录'},
			{text:'2024年2月5日',desc:'这是一条跟进记录这是一条跟进记录这是一条跟进记录这是一条跟进记录'}
		],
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
    tabIndex:1,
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
          let steps=[]
             data.followUpLogs.forEach(item=>{
              steps.push({
                text:item.updateTime,
                desc:item.notes
              })
             })
             left.setData({
              customerDetail:data,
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
    }
})