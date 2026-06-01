const axios = require('../../../../utils/request.js').default;
const api = require('../../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
	topList:'',
    nurseList:[],
    showBtn:false,
    customerId:"",
    tabIndex:0,
    name:'',
    momName:"",
    endDate:'',
    // 新增customMenu相关状态
    showCustomMenu: false,
    selectedCustomer: {}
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
	this.getNurseList()
	this.getCareTopInfo()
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
  getNurseList(){//查询宝妈护理列表
    let left=this
    let data={
      momName:left.data.momName
    }
          axios.get(api.getNurseList,data).then(res => {
              if(res.data.code==200){
                left.setData({
                  nurseList:res.data.data,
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
  bindInput(e){
    let value=e.detail.value
    this.setData({
          momName:value
    })
    this.getNurseList()
  },
  babyList(e){//宝宝
    let babyType=e.currentTarget.dataset.type
    wx.navigateTo({
      url: '/sub-pages/nurse-sub/nurse/baby/babyList/index?customerId='+this.data.customerId+'&babyType='+babyType+'&sourceType=2',
    })
  },
  bamaList(e){//宝妈
    let babyType=e.currentTarget.dataset.type
    if (babyType==7) {
      wx.navigateTo({
        url: '/sub-pages/nurse-sub/nurse/dataLogging/index?customerId='+this.data.customerId+'&sourceType=2',
      })
    }else if(babyType==8){
      wx.navigateTo({
        url: '/sub-pages/nurse-sub/nurse/bama/bamaList/index?customerId='+this.data.customerId+'&babyType='+babyType+'&sourceType=2',
      })
    }else if(babyType==9){
      wx.navigateTo({
        url: '/sub-pages/nurse-sub/nurse/bama/bamaRecord/index?customerId='+this.data.customerId+'&babyType='+babyType+'&sourceType=2',
      })
    }
   
  },
  addClick(e){
    let item=e.currentTarget.dataset.item
    wx.navigateTo({
      url: '/sub-pages/nurse-sub/nurse/baby/babyMessage/index?customerId='+item.customerId+'&customerName='+item.customerName, 
    })
  },
  next(e){
    let customerId=e.currentTarget.dataset.id
    let name=e.currentTarget.dataset.name
    let endDate=e.currentTarget.dataset.end
    this.setData({
      showBtn:!this.data.showBtn,
      customerId:customerId,
      name:name,
      endDate:endDate,
      // 显示customMenu并传递客户信息
      showCustomMenu: true,
      selectedCustomer: {
        customerId: customerId,
        customerName: name,
        endDate: endDate
      }
    })
  },
  showFalse(){
    this.setData({
      showBtn:!this.data.showBtn,
    })
  },
  bama(){
    this.setData({
      tabIndex:1
    })
  },
  baby(){
    this.setData({
      tabIndex:0
    })
  },
  getBack(){
    wx.navigateBack({
      delta: 1  // 返回的页面数，如果 delta 大于现有页面数，则返回到首页。
    });
  },
  // 隐藏customMenu
  hideCustomMenu(){
    this.setData({
      showCustomMenu: false,
      selectedCustomer: {}
    })
  },
  getCareTopInfo(){//护理端-获取头部统计信息
    let left=this
          axios.get(api.getCareTopInfo).then(res => {
              if(res.data.code==200){
                left.setData({
                  topList:res.data.data,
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