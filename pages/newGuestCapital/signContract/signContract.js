// pages/newGuestCapital/signContract/signContract.js
const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    isScroll:true,
    showIndex:4,//打开弹窗的对应下标
    height:'',//屏幕高度
    userId:'',
    packageId:'',
    selectedIndex: -1, // 默认选中第一个对象
    chargeList:[],
    setMealIndex: -1, // 默认选中第一个对象
    setMealList:[
    ],
    signDate:'签约时间',
    arrayList:[1,2,34,5],
    myPageList:[],
    pageSize:10,
    pageNum:1,
    types:'',
    tabIndex:-1,
    tabList:[
      {
        name:'全部',
        index:-1
      },
      {
        name:'已交定金',
        index:0
      },
      {
        name:'已交合同金',
        index:1
      },
    ]
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.getList()
    this.getpackageList()
    this.getsalesOptions()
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
  tab(e){
    let index=e.currentTarget.dataset.index
    this.setData({
      tabIndex:index,
      pageNum:1,
      myPageList:[]
    })
    this.getList()
  },
  log(e){//查看
    let id=e.currentTarget.dataset.id
    wx.navigateTo({
      url: '/pages/newGuestCapital/messageNotification/messageNotification?id='+id,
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
   getList(){
    wx.showLoading({
      title: '加载中',
      })
    let left=this
    let data={
      pageSize:left.data.pageSize,
      pageNum:left.data.pageNum,
    }
    if(left.data.tabIndex!=-1){
      data.actualPaymentType=left.data.tabIndex
    }
    if(left.data.packageId){
      data.packageId=left.data.packageId
    }
    if(left.data.userId){
      data.userId=left.data.userId
    }
    if(left.data.signDate!='签约时间'){
      data.contractSignDate=left.data.signDate
    }
    axios.get(api.contractPage,data).then(res => {
      if(res.data.code==200){
        let data=res.data.rows
        let types =data.length == 10 ? 1 : 2;
        let dtnow;
        if (left.data.pageNum == 1) {
        dtnow = []
        } else {
        dtnow = left.data.myPageList
        }
            left.setData({
              myPageList:dtnow.concat(data),
        types:types
            })
            wx.hideLoading()
          }else{
            wx.showToast({
              title:  res.data.msg,
              icon: 'none',
              duration: 2000//持续的时间
            })
          }
    })
  },
  bindDateChange: function(e) {//签约时间
    this.setData({
      signDate: e.detail.value
    })
    this.getList()
  },
  bindPickerChange(e) {//负责人
    let value=e.detail.value
    this.setData({
      selectedIndex:value ,
      userId:this.data.chargeList[value].userId
  })
  this.getList()
  },
  bindPickerChanges(e) {//套餐
    let value=e.detail.value
    this.setData({
      setMealIndex:value,
      packageId:this.data.setMealList[value].packageId
  })
  this.getList()
  },
  getpackageList(){//套餐列表
    let left=this
    axios.get(api.packageList).then(res => {
      if(res.data.code==200){
        let data=res.data.data
            left.setData({
              setMealList:data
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
  getsalesOptions(){//查询普通销售员工列表
    let left=this
    axios.get(api.salesOptions).then(res => {
      if(res.data.code==200){
        let data=res.data.data
            left.setData({
              chargeList:data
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
  openPopup(e){// 打开弹窗
    var index = e.currentTarget.dataset.index;
    this.setData({
      showIndex:index,
      isScroll:!this.data.isScroll
    })
    wx.setPageStyle({
      style: {
        overflow: 'hidden'
      }
    })
  },
  //关闭弹窗
  closePopup(){
    this.setData({
      showIndex:null
    })
    wx.setPageStyle({
      style: {
        overflow: 'auto'
      }
    })
  },
  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {
    var that = this;
    // 动态获取屏幕高度
    wx.getSystemInfo({
      success: (result) => {
        that.setData({
          height: result.windowHeight
        });
      },
    })
  },
 
})