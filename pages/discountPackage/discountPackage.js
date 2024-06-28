// pages/discountPackage/discountPackage.js
const axios = require('../../utils/request.js').default;
const api = require('../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    packagePageList:[],
    currentIndex: 0,
    tabList:[
      {
        name:'全部',
        img:''
      },
      {
        name:'套房类型',
        img:'http://47.106.72.143:9000/tools/files/1746799380825444354/download'
      },
      {
        name:'房间类型',
        img:'http://47.106.72.143:9000/tools/files/1746799380825444354/download'
      },
      {
        name:'房间面积',
        img:'http://47.106.72.143:9000/tools/files/1746799380825444354/download'
      }
    ]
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
    this.packagePage()//查询优惠套餐列表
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
    //用户点击tab时调用
    titleClick: function (e) {
      console.log(e.currentTarget.dataset.index);
        this.setData({
          //拿到当前索引并动态改变
          currentIndex: e.currentTarget.dataset.index,
        })
    },
    comboDetails(e){
      let packageId=e.currentTarget.dataset.packageid
    wx.navigateTo({
      url: '/pages/overflowSuiteDetails/overflowSuiteDetails?packageId='+packageId,
    })
    },
    packagePage(){//查询优惠套餐列表
      let left=this
      let data={
        pageSize:1000,
        pageNum:1,
        auditStatus:1,
        onlineStatus:1,
      }
      axios.get(api.packagePage,data).then(res => {
          if(res.data.code==200){
            left.setData({
              packagePageList:res.data.rows,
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
