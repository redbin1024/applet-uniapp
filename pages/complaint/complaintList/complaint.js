// pages/complaint/complaintList/complaint.js
const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    ifType:'',
    pageSize:10,
    pageNum:1,
    types:'',
    myPageList:[],
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.setData({
      ifType:options.type
    })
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
  next(){
    wx.navigateTo({
      url: '/pages/complaint/feedback/feedback?dispose=1',
    })
  },
  dispose(){
    //去处理
    wx.navigateTo({
      url: '/pages/complaint/feedback/feedback?dispose=2',
    })
  },
  getList(){
    let left=this
    let data={
      pageSize:left.data.pageSize,
      pageNum:left.data.pageNum,
    }
    if(left.data.timeCycle){
data.timeCycle=left.data.timeCycle
    }
    if(left.data.userId){
     data.followerId=left.data.userId
     }
     console.log(left.data.intentLeve);
     if(left.data.intentLeve!='全部'){
      data.intentLeve=left.data.intentLeve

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