// sub-pages/guest-capital-sub/newGuestCapital/signContract/signContract.js
const axios = require('../../../../utils/request.js').default;
const api = require('../../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
     newMonth:'',
            year:'',
    myPageList:[],
    pageSize:10,
    pageNum:1,
    types:'',
    tabIndex:-1,
    tabList:[
      {
        name:'全部',
        index:-1
      },
      {
        name:'已交定金',
        index:0
      },
      {
        name:'已交合同金',
        index:1
      },
    ],
    followerId:'',
    source:'',
    toLoad:false
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
     this.setData({
            newMonth:options.newMonth,
            year:options.year,
      followerId:options.followerId,
      source:options.source
          })
    this.getList()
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
      this.getList()
      }
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {

  },
  tab(e){
    let index=e.currentTarget.dataset.index
    this.setData({
      tabIndex:index,
      pageNum:1,
      myPageList:[]
    })
    this.getList()
  },
  log(e){//查看
    let id=e.currentTarget.dataset.id
    wx.navigateTo({
      // url: '/sub-pages/guest-capital-sub/newGuestCapital/messageNotification/messageNotification?id='+id,
      url: '/sub-pages/packageA-sub/signDetails/index?id='+id,
    })
  },
  phoneCall(e){
    let tel=e.currentTarget.dataset.tel
     wx.makePhoneCall({
       phoneNumber:tel,
       success: function () {
       console.log("成功拨打电话")
       },
       })
   },
   getList(){
    let left=this
    var newDate = new Date()
    var year = newDate.getFullYear()
    var  mont =newDate.getMonth()+1
    var day=newDate.getDate();
    var  monthDate=year+'-'+mont
    var  contractSignDate=year+'-'+mont+'-'+day
    let newMonth=left.data.newMonth
    let newMonths=left.data.year +'-'+ newMonth
left.setData({
  toLoad:true
})
    let data={
      pageSize:left.data.pageSize,
      pageNum:left.data.pageNum,
    }
    if(left.data.followerId){
      data.userId=left.data.followerId
    }
    if(left.data.source){
      data.source=left.data.source
    }
    if(left.data.tabIndex!=-1){
      data.actualPaymentType=left.data.tabIndex
    }
    if (left.data.newMonth == -3) {//今日
            data.contractSignDate=contractSignDate
          }
          if (left.data.newMonth == -1) {//本月
            data.monthDate=monthDate;
          }
          if (left.data.newMonth != -1&& left.data.newMonth != -3&& left.data.newMonth != -2) {
              data.monthDate=newMonths
          }
    axios.get(api.contractPage,data).then(res => {
      if(res.data.code==200){
        let data=res.data.rows
        let types =data.length == 10 ? 1 : 2;
        let dtnow;
        if (left.data.pageNum == 1) {
        dtnow = []
        } else {
        dtnow = left.data.myPageList
        }
            left.setData({
              myPageList:dtnow.concat(data),
        types:types,
        toLoad:false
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