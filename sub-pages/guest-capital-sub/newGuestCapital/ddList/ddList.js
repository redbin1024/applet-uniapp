// sub-pages/guest-capital-sub/newGuestCapital/mkList/mkList.js
const axios = require('../../../../utils/request.js').default;
const api = require('../../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    selName:'',
     newMonth:'',
            year:'',
    pageSize:10,
    pageNum:1,
    types:'',
    myPageList:[],
    choiceIndex1:-1,
    choiceIndex2:-1,
    userId:'',
    nickname:'负责人',
    userPage:[],
    timeCycle:'',
    downList:[{
      name:'本月',
      timeCycle:'month'
    },
    {
      name:'历史',
      timeCycle:''
    },
  ],
  source:'',
  followerId:'',
  toLoad:false
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
     this.setData({
            newMonth:options.newMonth,
            year:options.year,
      source:options.source,
      followerId:options.followerId
          })
    this.getList()
    this.getuserPage()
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
    left.setData({
      toLoad:true
    })
    let data={
      pageSize:left.data.pageSize,
      pageNum:left.data.pageNum,
      customerType:3
    }
    if(left.data.source){
      data.source=left.data.source
    }
    if(left.data.followerId){
      data.followerId=left.data.followerId
    }
//     if(left.data.timeCycle){
// data.timeCycle=left.data.timeCycle
//     }
    if(left.data.userId){
     data.userId=left.data.userId
     }
     if (left.data.newMonth == -3) {
            data.queryPeriod = 2;
          }
          if (left.data.newMonth == -1) {
            data.queryPeriod = 0;
          }
          if (left.data.newMonth == -2) {
            data.queryPeriod = 1;
          }
          if (left.data.newMonth != -2 && left.data.newMonth != -1&& left.data.newMonth != -3) {
            data.queryPeriod = 1;
            if(left.data.year==1){
              data.month = 12;
            data.year=left.data.year-1
            }else{
              data.month = left.data.newMonth-1;
              data.year=left.data.year
            }
          }
//      if(left.data.intentLeve!='全部'){
//       data.intentLeve=left.data.intentLeve

//      }
    axios.get(api.customerTrackPage,data).then(res => {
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
  bindPickerChange4: function(e) {
    let value=e.detail.value
    let userPage=this.data.userPage
    const userId = userPage[value].userId
    const index = e.currentTarget.dataset.index
    let nickname=userPage[value].name
    this.setData({
      userId:userId,
      choiceIndex1:index,
      nickname:nickname
    })
    this.getList()
  },
  getuserPage(){//分页查询销售员列表
    let left=this
    axios.get(api.salesOptions).then(res => {
      if(res.data.code==200){
              left.setData({
                userPage:res.data.data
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
  bindPickerChange5: function(e) {
    let value=e.detail.value
    let downList=this.data.downList
    const timeCycle = downList[value].timeCycle
    const selName = downList[value].name
    const index =value
    this.setData({
      timeCycle:timeCycle,
      choiceIndex2:index,
      selName:selName,
       newMonth:'',
            year:'',
    })
    this.getList()
  },
})