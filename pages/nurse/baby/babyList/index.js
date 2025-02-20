const axios = require('../../../../utils/request.js').default;
const api = require('../../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    pageSize: 10,
    pageNum: 1,
    types:'',
    list:[]
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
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
    // if(this.data.types==1){
    //   this.setData({
    //     pageNum: this.data.pageNum + 1,
    //   })
    //   this.getList()
    //   }
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {

  },
  add(){
    wx.navigateTo({
      url: '/pages/nurse/baby/babyAdd/index',
    })
  },
  getList(){
    let left=this
    let param = {
      babyId:'1856625934851948545',
    };
    axios
      .get(api.babyCareList, param)
      .then((res) => {
        if (res.data.code == 200) {
          left.setData({
                  list:res.data.data
                })
          // let data=res.data.rows
          // let types =data.length == 10 ? 1 : 2;
          // let dtnow;
          // if (left.data.pageNum == 1) {
          // dtnow = []
          // } else {
          // dtnow = left.data.list
          // }
          //     left.setData({
          //       list:dtnow.concat(data),
          //        types:types,
          //     })
        }
      });
  }
})