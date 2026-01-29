// pages/newTailAfter/index/index.js
const axios = require('../../../../utils/request.js').default;
const api = require('../../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    bgColor:'',
    pageSize:10,
    pageNum:1,
    types:'',
    myPageList:[],
    getMyReminders:[]
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
      this.getList()
      this.getMyReminders()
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
    myClient(){//我的客户
        wx.navigateTo({
          url: '/sub-pages/boss-terminal-sub/bossTerminal/roomManagement/roomManagement',
        })
      },
      capital(){//客资跟踪
        wx.navigateTo({
          url: '/sub-pages/boss-terminal-sub/bossTerminal/list/list',
        })
      },
    
  getList(){
    wx.showLoading({
      title: '加载中',
      })
		let left=this
		let data={
			pageSize:left.data.pageSize,
			pageNum:left.data.pageNum
    }
    axios.get(api.allPage,data).then(res => {
			if(res.data.code==200){
        let data=res.data.rows
        let types =data.length == 10 ? 1 : 2;
        let dtnow;
        if (left.data.pageNum == 1) {
        dtnow = []
        } else {
        dtnow = left.data.myPageList
        }
         data.forEach(item => {
           item.check=false
         });
            left.setData({
              myPageList:dtnow.concat(data),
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
  getMyReminders(){
    let left=this
    axios.get(api.getMyReminders).then(res => {
			if(res.data.code==200){
              left.setData({
                getMyReminders:res.data.data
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
  followUp(e){//写跟进
    let customerId=e.currentTarget.dataset.id
    wx.navigateTo({
      url: '/pages/newTailAfter/followUp/followUp?customerId='+customerId,
    })
  },
  eventReminder(e){//事项提醒
    let customerId=e.currentTarget.dataset.id
    wx.navigateTo({
      url: '/pages/newTailAfter/eventReminder/eventReminder?customerId='+customerId,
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
  details(e){
    let customerId=e.currentTarget.dataset.id
    wx.navigateTo({
      url: '/sub-pages/boss-terminal-sub/bossTerminal/listDetails/listDetails?customerId='+customerId,
    })
  },
})