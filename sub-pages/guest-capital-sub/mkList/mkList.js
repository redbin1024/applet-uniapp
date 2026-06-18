// sub-pages/guest-capital-sub/mkList/mkList.js
const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    pageSize:10,
    pageNum:1,
    types:'',
    myPageList:[],
    newMonth:'',
      year:'',
      source:'',
      followerId:'',
      toLoad:false,
      followerList: [{ name: '全部', userId: '' }],
      followerIndex: 0,
      followerName: '全部',
      intentList: ['全部', '高意向', '中意向', '低意向'],
      intentIndex: 0,
      intentName: '全部',
      intentLeve: '',
      customerType: 0,
      keyword: ''
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.setData({
      newMonth:options.newMonth,
      year:options.year,
      source:options.source,
      followerId:options.followerId || '',
      customerType: options.customerType !== undefined ? Number(options.customerType) : 0
    })
    this.getFollowers()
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
      customerType:left.data.customerType
    }
    if (left.data.newMonth == -3) {
      data.queryPeriod = 2;
    }
    if (left.data.newMonth == -1) {
      data.queryPeriod = 0;
    }
    if (left.data.newMonth == -2) {
      data.queryPeriod = 1;
    }
    if(left.data.source){
      data.source=left.data.source
    }
    if(left.data.followerId){
      data.followerId=left.data.followerId
    }
    if (left.data.intentLeve && left.data.intentLeve !== '全部') {
      data.intentLeve = left.data.intentLeve;
    }
    if (left.data.keyword) {
      data.keyword = left.data.keyword;
    }
    if (left.data.newMonth != -2 && left.data.newMonth != -1&& left.data.newMonth != -3) {
      data.queryPeriod = 1;
      if(left.data.year==1){
        data.month = 12;
      data.year=left.data.year-1
      }else{
        data.month = left.data.newMonth-1;
        data.year=left.data.year
      }
    }
//     if(left.data.timeCycle){
// data.timeCycle=left.data.timeCycle
//     }
//     if(left.data.userId){
//      data.userId=left.data.userId
//      }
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
      url: '/sub-pages/guest-capital-sub/clientDetails/clientDetails?customerId='+customerId,
    })
  },
  getFollowers() {
    axios.get(api.salesOptions).then(res => {
      if (res.data.code == 200) {
        const list = res.data.data || [];
        const followerList = [{ name: '全部', userId: '' }, ...list];
        let followerIndex = 0;
        let followerName = '全部';
        if (this.data.followerId) {
          const idx = followerList.findIndex(item => item.userId == this.data.followerId);
          if (idx !== -1) {
            followerIndex = idx;
            followerName = followerList[idx].name;
          }
        }
        this.setData({
          followerList,
          followerIndex,
          followerName
        });
      }
    });
  },
  bindFollowerChange(e) {
    const idx = e.detail.value;
    const follower = this.data.followerList[idx];
    this.setData({
      followerIndex: idx,
      followerName: follower.name,
      followerId: follower.userId,
      pageNum: 1
    });
    this.getList();
  },
  bindIntentChange(e) {
    const idx = e.detail.value;
    const intent = this.data.intentList[idx];
    this.setData({
      intentIndex: idx,
      intentName: intent,
      intentLeve: intent,
      pageNum: 1
    });
    this.getList();
  },
  onSearchInput(e) {
    this.setData({
      keyword: e.detail.value
    });
  },
  onSearchConfirm() {
    this.setData({
      pageNum: 1
    });
    this.getList();
  },
  onClearSearch() {
    this.setData({
      keyword: '',
      pageNum: 1
    });
    this.getList();
  },
})