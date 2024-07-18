// pages/management/dataAnalysis/dataAnalysis.js
const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    pageNum:1,
    types:'',
    userStatsList:[],
    module:'room'
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
      this.userStatsList()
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
      this.userStatsList()
      }
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {

  },
  userStatsList(){//查询微信访问用户列表
    let left=this
    let data={
      pageSize:10,
      pageNum:left.data.pageNum
    }
    if(left.data.ifType!=1){
      data.orderBy=left.data.ifType==2?'view_time':'view_num'
      data.module=left.data.module
    }
          axios.get(left.data.ifType==1?api.lastList:api.mList,data).then(res => {
              if(res.data.code==200){
                let data=res.data.rows
                let types =data.length == 10 ? 1 : 2;
                let dtnow;
                if (left.data.pageNum == 1) {
                dtnow = []
                } else {
                dtnow = left.data.userStatsList
                }
                    left.setData({
                      userStatsList:dtnow.concat(data),
                types:types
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
  phoneCall(e){
    let tel=e.currentTarget.dataset.tel 
    wx.makePhoneCall({
      phoneNumber:tel,
      success: function () {
      console.log("成功拨打电话")
      },
      })
  },
})
