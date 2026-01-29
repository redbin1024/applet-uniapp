const axios = require('../../utils/request.js').default;
const api = require('../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    pageSize:10,
    pageNum:1,
    types:'',
    myPageList:[],
    title:'',
    customerTagId:'',
    bgColor:''
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
   let title=options.name+'('+options.num+')'
   this.setData({
    title:title,
    customerTagId:options.id
   })
   this.getList()
  },
  onPageScroll:function(e) {
    if(e.scrollTop>0){
      this.setData({
        bgColor:'#ffffff',
      })
    }else if(e.scrollTop<2){
      this.setData({
        bgColor:'',
      })
    }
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
  getList(){
   let left=this
   let data={
     pageSize:left.data.pageSize,
     pageNum:left.data.pageNum,
   }
   if(left.data.customerTagId){
     data.customerTagId=left.data.customerTagId
   }
  //  if(left.data.timeCycle){
  // data.timeCycle=left.data.timeCycle
  //  }
  //  if(left.data.userId){
  //   data.followerId=left.data.userId
  //   }
  //   if(left.data.intentLeve!='全部'){
  //    data.intentLeve=left.data.intentLeve
  //   }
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
           this.setData({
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
  popUpShow(e){//查看客户备注
    const customerId = e.currentTarget.dataset.customerid
    wx.navigateTo({
      url: '/sub-pages/guest-capital-sub/newGuestCapital/clientDetails/clientDetails?customerId='+customerId,
    })
  },
})