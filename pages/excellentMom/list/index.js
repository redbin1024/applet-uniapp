const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    pageSize: 10,
    pageNum: 1,
    types:'',
    listData:[],
    hasData:false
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
    this.getList()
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
  add(){
    wx.navigateTo({
      url: '/pages/excellentMom/add/index',
    })
  },
  getList() {
    wx.showLoading({
      title: "加载中",
    });
    let left=this
    const param = {
        pageSize:left.data.pageSize,
        pageNum:left.data.pageNum,
    };
    axios.get(api.diaryMomPage, param)
      .then((res) => {
        if (res.data.code == 200) {
          wx.hideLoading();
          let data=res.data.rows
          let types =data.length == 10 ? 1 : 2;
          let dtnow;
          if (left.data.pageNum == 1) {
          dtnow = []
          } else {
          dtnow = left.data.listData
          }
          let dataList=dtnow.concat(data)
              left.setData({
                hasData: dataList.length==0, // 根据数据是否为空更新hasData
                listData:dataList,
                 types:types,
              })
        }
      });
  },
})