// pages/management/my/my.js
const axios = require('../../../../utils/request.js').default;
const api = require('../../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    bgColor:'',
    userList:'',
    workResult:'',
    myReminders:[],
    myStats:'',
    userName:''
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.getmyStats()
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
    // this.getWorkResult()
    this.userInfo()
    this.getMyReminders()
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
  getWorkResult(){//获取个人工作成果
    let left=this
   axios.get(api.getWorkResult).then(res => {
     if(res.data.code==200){
       left.setData({
        workResult:res.data.data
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
 getMyReminders(){//获取我的提醒事项
  let left=this
 axios.get(api.getMyReminders).then(res => {
   if(res.data.code==200){
     left.setData({
      myReminders:res.data.data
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
 userInfo(){//获取登录用户信息
  let left=this
  axios.get(api.userInfo).then(res => {
    if(res.data.code==200){
      // wx.showToast({
      //   title: res.data.msg,
      //   icon: 'none',
      //   duration: 2000//持续的时间
      // })
      left.setData({
        userList:res.data.data
      })
      let data=res.data.data.rolePermission
      let userName=data.includes('SALES_MANAGER')?'管理者':data.includes('SALES')?'普通销售':data.includes('BOSS')?'老板':''
      this.setData({
        userName:userName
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
myMessage(){
  wx.navigateTo({
    url: '/pages/tailAfter/remindList/remindList',
  })
},
 capital(){//签约管理
      wx.navigateTo({
        url: '/sub-pages/guest-capital-sub/newGuestCapital/signContract/signContract',
      })
    },
  myClient(){//消息通知
        wx.navigateTo({
          url: '/sub-pages/guest-capital-sub/newGuestCapital/inform/inform',
        })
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
    getmyStats(){//我的客户统计
      let left=this
     axios.get(api.myStats).then(res => {
       if(res.data.code==200){
         left.setData({
          myStats:res.data.data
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
