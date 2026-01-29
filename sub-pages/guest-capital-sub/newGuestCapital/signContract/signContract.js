// sub-pages/guest-capital-sub/newGuestCapital/signContract/signContract.js
const axios = require('../../../../utils/request.js').default;
const api = require('../../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    toLoad:false,
    checkinStatus:'',
    dateType:'',
    keyword:'',
    statusIndex:-1,
    dateIndex:-1,
    chargeIndex:-1,
    setMealIndex:-1,
    date1:'',
    date2:'',
    statusList:[
      {
        name:'已入住',
        type:1
      },
      {
        name:'未入住',
        type:0
      },
    ],
    dateList:[
      {
      name:'一个月内',
      dateType:1
      },
      {
        name:'三个月内',
        dateType:2
        },
        {
          name:'半年内',
          dateType:3
          },
          {
            name:'一年内',
            dateType:4
            }
     ],
    showIndex:null,//打开弹窗的对应下标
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
    tabIndex:0,
    tabList:[
     
      {
        name:'已交定金',
        index:0
      },
      {
        name:'已交合同金',
        index:1
      },
      {
        name:'全部',
        index:-1
      },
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
    this.getList()
    this.getpackageList()
    this.getsalesOptions()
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
      // url: '/sub-pages/guest-capital-sub/newGuestCapital/messageNotification/messageNotification?id='+id,
      url: '/sub-pages/packageA-sub/signDetails/index?id='+id,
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
    // wx.showLoading({
    //   title: '加载中',
    //   })
    let left=this
     left.setData({
              toLoad:true
            })
    let data={
      pageSize:left.data.pageSize,
      pageNum:left.data.pageNum,
    }
    if(left.data.keyword){
      data.keyword=left.data.keyword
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
    console.log(left.data.checkinStatus);
    if(left.data.checkinStatus){
      data.checkinStatus=left.data.checkinStatus
    }
    if(left.data.dateType){
      if (left.data.date1||left.data.date2) {
        data.dateType=5
      }else{
        data.dateType=left.data.dateType
      }
    }
    if(left.data.date1){
      data.startDate=left.data.date1
    }
    if(left.data.date2){
      data.endDate=left.data.date2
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
        types:types,
        toLoad:false,
            })
            // wx.hideLoading()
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
      statusIndex:-1,
      dateIndex:-1,
      chargeIndex:-1,
      setMealIndex:-1,
      date1:'',
      date2:'',
      checkinStatus:'',
      dateType:'',
      userId:'',
      packageId:'',
    })
    this.getList()
    // wx.setPageStyle({
    //   style: {
    //     overflow: 'auto'
    //   }
    // })
  },
  closePopup1(){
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
  chargeTab(e){//负责人
    var index = e.currentTarget.dataset.index;
    var userId = e.currentTarget.dataset.userid
    this.setData({
      chargeIndex:index,
      userId:userId
    })
  },
  setMealTab(e){//套餐
    var index = e.currentTarget.dataset.index;
    var packageId = e.currentTarget.dataset.packageid
    this.setData({
      setMealIndex:index,
      packageId:packageId
    })
  },
  dateTab(e){//签约时间
    var index = e.currentTarget.dataset.index;
    var dateType = e.currentTarget.dataset.datetype
    this.setData({
      dateIndex:index,
      dateType:dateType
    })
  },
  statusTab(e){//入住状态
    var index = e.currentTarget.dataset.index;
    var checkinStatus = e.currentTarget.dataset.type;
    this.setData({
      statusIndex:index,
      checkinStatus:checkinStatus
    })
  },
  bindDateChange1(e){//选择开始日期
    this.setData({
      date1: e.detail.value
    })
  },
  bindDateChange2(e){//选择结束日期
    this.setData({
      date2: e.detail.value
    })
  },
  bindInput1(e){
    this.setData({
      keyword:e.detail.value
    })
  },
  headInputBtn(){//搜索
    this.getList()
  },
  verify(){//确认
    this.getList()
    this.setData({
      showIndex:null
    })
    wx.setPageStyle({
      style: {
        overflow: 'auto'
      }
    })
  },
  cancel(e){//取消
    let left=this
    let item=e.currentTarget.dataset.item
    wx.showModal({
      title: '提示',
      content: '确定取消该订单吗?',
      success: function (res) {
        if (res.confirm) {
          left.getCancel(item)
          // 用户点击确定后的逻辑处理
        } else if (res.cancel) {
          // 用户点击取消后的逻辑处理
        }
      },
      fail: function (err) {
        console.error('弹窗失败', err);
        // 弹窗失败的错误处理
      }
    });
    
  },
  getCancel(item){//取消订单
    let left=this
    let data={
      id:item.id,
      // customerId:item.customerId,
      // tel:item.tel
    }
    axios.get(api.cancelOrder,data).then(res => {
      if(res.data.code==200){
        wx.showToast({
          title: '取消成功',
          icon: 'none',
          duration: 2000//持续的时间
        })
        left.getList()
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