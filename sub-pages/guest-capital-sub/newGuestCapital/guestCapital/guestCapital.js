// sub-pages/guest-capital-sub/newGuestCapital/guestCapital/guestCapital.js
const axios = require('../../../../utils/request.js').default;
const api = require('../../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    rool:false,
    principal:'',
    choicename:'本月',
    month:-1,
    year:'',
    choiceIndex:-1,
    queryPeriod:0,
    cluEpullDownShow:false,
    leadStats:'',
    intentLeve:'高意向',
    userId:'',
    nickname:'负责人',
    userPage:[],
    timeCycle:'month',
    itemData:'',
    pageSize:10,
    pageNum:1,
    types:'',
    myPageList:[],
    getMyReminders:[],
    pullDownShow:false,
    pullDownShows:false,
    downList:[{
      name:'本月',
      timeCycle:'month'
    },
    {
      name:'历史',
      timeCycle:''
    },
  ],
  cloeList:[],
    popUpShow:false,
    bgColor:'',
    currentIndex:0,
    tabList:[
      {
        name:'高意向'
      },
      {
        name:'中意向'
      },
      {
        name:'低意向'
      },
      {
        name:'全部'
      },
    ],
    windowHeight:'',
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.getList()
    this.getMyReminders()
    this.getuserPage()
    this.getleadStats()
    // 初始化日期选项，推移六个月的日期
    const dateOptions = [
      {
        month:-1,
        name:'本月',
      },
    ];
    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setMonth((date.getMonth()+1) -6, 1);
      const year = date.getFullYear();
      const month = (date.getMonth() +i).toString().padStart(2, '0');
      let time=`${year}-${month}`
      let times={
        name:time,
        year:year,
        month:month
      }
      dateOptions.push(times);
    }
    dateOptions.push( {
      month:-2,
      name:'历史',
    },);
    this.setData({ cloeList:dateOptions });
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
  onPageScroll:function(e) {
    if(e.scrollTop>0){
      this.setData({
        bgColor:'#ffffff'
      })
    }else if(e.scrollTop<2){
      this.setData({
        bgColor:''
      })
    }
  },
     //用户点击tab时调用
     titleClick: function (e) {
      let index= e.currentTarget.dataset.index
      let intentLeve= e.currentTarget.dataset.intentleve
        this.setData({
          //拿到当前索引并动态改变
          currentIndex:index,
          intentLeve:intentLeve
        })
        this.getList()
    },
    inform(){//消息通知
      wx.navigateTo({
        url: '/sub-pages/guest-capital-sub/newGuestCapital/inform/inform',
      })
    },
    popUpShow(e){//查看客户备注
      const item = e.currentTarget.dataset.item
      const customerId = e.currentTarget.dataset.customerid
      wx.navigateTo({
        url: '/sub-pages/guest-capital-sub/newGuestCapital/clientDetails/clientDetails?customerId='+customerId,
      })
      // this.setData({
      //   popUpShow:!this.data.popUpShow,
      //   itemData:item
      // })
    },
    pullDown(){
      this.setData({
        pullDownShow:!this.data.pullDownShow,
        timeCycle:'month',
        windowHeight:'',
        rool:!this.data.rool
      })
    },
    pullDown1(){
      this.setData({
        pullDownShow:!this.data.pullDownShow,
        timeCycle:'month',
        windowHeight: wx.getSystemInfoSync().windowHeight,
        rool:!this.data.rool
      })
    },
    pullDowns(){
      this.setData({
        pullDownShows:!this.data.pullDownShows,
        nickname:'负责人',
        userId:'',
        windowHeight: '',
        rool:!this.data.rool
      })
    },
    pullDowns1(){
      this.setData({
        pullDownShows:!this.data.pullDownShows,
        nickname:'负责人',
        userId:'',
        windowHeight: wx.getSystemInfoSync().windowHeight,
        rool:!this.data.rool
      })
    },
    confirm(){//确定
    this.getList()
    this.setData({
      pullDownShow:!this.data.pullDownShow,
      choiceIndex:-1,
      windowHeight:'',
      rool:!this.data.rool
    })
    },
    confirms(){
      this.getList()
      this.setData({
        pullDownShows:!this.data.pullDownShows,
        choiceIndex:-1,
        windowHeight:'',
        rool:!this.data.rool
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
       data.userId=left.data.userId
       }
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
    getMyReminders(){
      let left=this
      axios.get(api.notification).then(res => {
        if(res.data.code==200){
                left.setData({
                  getMyReminders:res.data.data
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
    getuserPage(){//分页查询销售员列表
      let left=this
      axios.get(api.salesOptions).then(res => {
        if(res.data.code==200){
                left.setData({
                  userPage:res.data.data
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
    getleadStats(){//客户线索统计
      let left=this
      let data={
      }
      if(left.data.month==-1){
        data.queryPeriod=0
      }
      if(left.data.month==-2){
        data.queryPeriod=1
      }
      if(left.data.month!=-2&&left.data.month!=-1){
        data.queryPeriod=1
        data.month=left.data.month
        data.year=left.data.year
      }
      axios.get(api.leadStats,data).then(res => {
        if(res.data.code==200){
                left.setData({
                  leadStats:res.data.data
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
    choice(e){//下拉框选择
      const timeCycle = e.currentTarget.dataset.timecycle
      const index = e.currentTarget.dataset.index
      this.setData({
        timeCycle:timeCycle,
        choiceIndex:index
      })
    },
    choices(e){//负责人下拉框选择
      const userId = e.currentTarget.dataset.userid
      const index = e.currentTarget.dataset.index
      let nickname=e.currentTarget.dataset.name
      this.setData({
        userId:userId,
        choiceIndex:index,
        nickname:nickname
      })
    },
    cluEpullDown(){
      this.setData({
        cluEpullDownShow:!this.data.cluEpullDownShow,
        choicename:'本月',
        windowHeight:'',
        rool:!this.data.rool
      })
    },
    cluEpullDown1(){
      this.setData({
        cluEpullDownShow:!this.data.cluEpullDownShow,
        choicename:'本月',
        windowHeight: wx.getSystemInfoSync().windowHeight,
        rool:!this.data.rool
      })
    },
    cluEconfirm(){
      this.getleadStats()
      this.setData({
        cluEpullDownShow:!this.data.cluEpullDownShow,
        choiceIndex:-1,
        windowHeight:'',
        rool:!this.data.rool
      })
    },
    cluEchoice(e){
      const queryPeriod = e.currentTarget.dataset.index
      const choicename = e.currentTarget.dataset.choicename
      const month = e.currentTarget.dataset.month
      const year = e.currentTarget.dataset.year
      this.setData({
        queryPeriod:queryPeriod,
        choiceIndex:queryPeriod,
        choicename:choicename,
        month:month,
        year:year

      })
    },
    bindPickerChange(e){
      console.log(e);
    },
    mkList(){//毛客列表
       wx.navigateTo({
         url: '/sub-pages/guest-capital-sub/newGuestCapital/mkList/mkList',
       })
    },
    effective(){//有效
  wx.navigateTo({
    url: '/sub-pages/guest-capital-sub/newGuestCapital/effective/effective',
  })
    },
    transaction(){//成交
wx.navigateTo({
  url: '/sub-pages/guest-capital-sub/newGuestCapital/transaction/transaction',
})
    },
  getLastSixMonthsDate() {
      const now = new Date(); // 当前时间
      const sixMonthsAgo = new Date(now.setMonth(now.getMonth() - 6)); // 当前时间减去六个月
      return sixMonthsAgo; // 返回六个月前的日期
    }
})