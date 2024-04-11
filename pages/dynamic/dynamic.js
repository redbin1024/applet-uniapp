// pages/dynamic/dynamic.js
const axios = require('../../utils/request.js');
const api = require('../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    communityHistory:[],
    imgList:[
      {
        img:'http://47.106.72.143:9000/tools/files/1750417822270951425/download'
      },
      {
        img:'http://47.106.72.143:9000/tools/files/1750417822270951425/download'
      },
      {
        img:'http://47.106.72.143:9000/tools/files/1750417822270951425/download'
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
    this.communityHistory()//查询宝妈社区我的动态列表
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
  communityHistory(){//查询宝妈社区我的动态列表
    let left=this
    let data={
      pageSize:1000,
      pageNum:1,
    }
    axios.get(api.communityHistory,data).then(res => {
        if(res.data.code==200){
          left.setData({
            communityHistory:res.data.data.rows,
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