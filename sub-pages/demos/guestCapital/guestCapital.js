// sub-pages/guest-capital-sub/newGuestCapital/guestCapital/guestCapital.js
const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
import * as echarts from "../components/ec-canvas/echarts";
let chart = null; //echarts实例
let scrolling = false
Page({

  /**
   * 页面的初始数据
   */
  data: {
    toLoad:false,
    newMonth:-1,
    timeTabIndex:1,
    timeTabList:[
      {
        month:-3,
        name:'今日',
      },
      {
        month:-1,
        name:'本月',
      },
      // {
      //   month:-2,
      //   name:'历史',
      // },
    ],
    wzColor:"#ffffff", 
    tagGroupShow:true,
    tagGroup:[],
    myStats:'',
    titleList:[],
    dispatched:[],
    arrived:[],
    completed:[],
    transactionAmount:[],
    titleLists:[],
    transactionAmounts:[],
    dispatcheds:[],
    arriveds:[],
    completeds:[],
    indexSel:0,
    indexSel1:0,
    indexSel2:0,
    array:['全部','近一周','近一月','仅一季'],
    ec: {
      lazyLoad: true //开启懒加载
    },
    ec1: {
      lazyLoad: true //开启懒加载
    },
    rool:false,
    principal:'',
    choicename:'历史',
    month:-1,
    year:'',
    choicename1:'本月',
    month1:-1,
    year1:'',
    choicename2:'本月',
    month2:-1,
    year2:'',
    choiceIndex:-1,
    choiceIndex1:-1,
    choiceIndex2:-1,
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
  cloeList1:[],
    popUpShow:false,
    bgColor:'',
    currentIndex:0,
    tabList:[
      {
        name:'高意向',
        activeColor: '#3F6FFF'
      },
      {
        name:'中意向',
        activeColor: '#FF6C11'
      },
      {
        name:'低意向',
        activeColor: '#0BBD71'
      },
      {
        name:'全部',
        activeColor: '#aaaaaa'
      },
    ],
    windowHeight:'',
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.getDateSixMonthsBefore()
    this.echartsComponnet = this.selectComponent('#mychart-dom-bar');
    this.echartsComponnets = this.selectComponent('#mychart-dom-bars');
    this.getCustomerSourceStats()
    this.getCustomerSalesStats()
    this.getList()
    this.getMyReminders()
    this.getuserPage()
    // this.getleadStats()
    this.getnewLeadStats()
    this.getmyStats()
    this.tagGroup()
    // 初始化日期选项，推移六个月的日期
    // const dateOptions1 = [
    //   // {
    //   //   month:-1,
    //   //   name:'本月',
    //   // },
    //   // {
    //   //   month:-3,
    //   //   name:'当天',
    //   // },
    // ];
    // const dateOptions = [
    //   {
    //     month:-1,
    //     name:'本月',
    //   },
    // ];
    // for (let i = 6; i >= 1; i--) {
    //   const date = new Date();
    //   date.setMonth((date.getMonth()) -6, 1);
    //   console.log(date);
    //   const year = date.getFullYear();
    //   const month = (date.getMonth() +i).toString().padStart(2, '0');
    //   let time=`${year}-${month}`
    //   console.log(time);
    //   console.log(year);
    //   console.log(month);
    //   let times={
    //     name:time,
    //     year:year,
    //     month:month
    //   }
    //   dateOptions.push(times);
    //   dateOptions1.push(times)
    // }
    // dateOptions.push( {
    //   month:-2,
    //   name:'历史',
    // },);
    // dateOptions1.push( {
    //   month:-2,
    //   name:'历史',
    // },);
    // this.setData({ cloeList:dateOptions ,
    //   cloeList1:dateOptions1 });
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
    if (scrolling) return; // 如果正在执行，则返回，不再执行
    scrolling = true; // 设置正在执行标志
    // 执行你需要的操作
    // 100ms后重置执行标志，允许下一次执行
    setTimeout(() => {
      scrolling = false;
          if(e.scrollTop>0){
      this.setData({
        bgColor:'#ffffff',
        wzColor:'black'
      })
    }else if(e.scrollTop<2){
      this.setData({
        bgColor:'',
        wzColor:''
      })
    }
    }, 300);
  },
     //用户点击tab时调用
     titleClick(e) {
      let index= e.currentTarget.dataset.index
      let intentLeve= e.currentTarget.dataset.intentleve
        this.setData({
          //拿到当前索引并动态改变
          pageNum:1,
          currentIndex:index,
          intentLeve:intentLeve,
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
       //底部触发
    // wx.showLoading({
    //   title: '加载中...',
    // })
      let left=this
      left.setData({
        toLoad:true
      })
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
          // wx.hideLoading()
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
              console.log(this.data.myPageList);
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
      if(left.data.month==-3){
        data.queryPeriod=2
      }
      if(left.data.month!=-2&&left.data.month!=-1&&left.data.month!=-3){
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
        choicename:'历史',
        windowHeight:'',
        rool:!this.data.rool
      })
    },
    cluEpullDown1(){
      this.setData({
        cluEpullDownShow:!this.data.cluEpullDownShow,
        choicename:'历史',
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
    bindPickerChange3: function(e) {
      let value=e.detail.value
      let cloeList=this.data.cloeList1
      let queryPeriod=value
      const choicename =cloeList[value].name
    const month = cloeList[value].month
    const year = cloeList[value].year
    this.setData({
      indexSel: e.detail.value,
      queryPeriod:queryPeriod,
      choiceIndex:queryPeriod,
      choicename:choicename,
      newMonth:month,
      year:year,
      timeTabIndex:-1
    })
    // this.getleadStats()
    this.getnewLeadStats()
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
    bindPickerChange5: function(e) {
      let value=e.detail.value
      let downList=this.data.downList
      const timeCycle = downList[value].timeCycle
      const index =value
      this.setData({
        timeCycle:timeCycle,
        choiceIndex2:index
      })
      this.getList()
      this.getmyStats()
    },
    // cluEchoice(e){
    //   const queryPeriod = e.currentTarget.dataset.index
    //   const choicename = e.currentTarget.dataset.choicename
    //   const month = e.currentTarget.dataset.month
    //   const year = e.currentTarget.dataset.year
    //   this.setData({
    //     queryPeriod:queryPeriod,
    //     choiceIndex:queryPeriod,
    //     choicename:choicename,
    //     month:month,
    //     year:year
    //   })
    // },
    bindPickerChange(e){
      console.log(e);
    },
    mkList(){//毛客列表
       wx.navigateTo({
         url: '/sub-pages/guest-capital-sub/newGuestCapital/mkList/mkList?newMonth='+this.data.newMonth+'&year='+this.data.year,
       })
    },
    effective(){//有效
  wx.navigateTo({
    url: '/sub-pages/guest-capital-sub/newGuestCapital/effective/effective?newMonth='+this.data.newMonth+'&year='+this.data.year,
  })
    },
    transaction(){//成交
wx.navigateTo({
   url: '/sub-pages/guest-capital-sub/newGuestCapital/transaction/transaction?newMonth='+this.data.newMonth+'&year='+this.data.year,
})
    },
  getLastSixMonthsDate() {
      const now = new Date(); // 当前时间
      const sixMonthsAgo = new Date(now.setMonth(now.getMonth() - 6)); // 当前时间减去六个月
      return sixMonthsAgo; // 返回六个月前的日期
    },
    bindPickerChange1: function(e) {
        let value=e.detail.value
        let cloeList=this.data.cloeList
        let queryPeriod=value
        const choicename =cloeList[value].name
      const month = cloeList[value].month
      const year = cloeList[value].year
      this.setData({
        indexSel: e.detail.value,
        queryPeriod:queryPeriod,
        choiceIndex:queryPeriod,
        choicename1:choicename,
        month1:month,
        year1:year
      })
      this.getCustomerSalesStats()
    },
    bindPickerChange2: function(e) {
      let value=e.detail.value
      let cloeList=this.data.cloeList
      let queryPeriod=value
      const choicename =cloeList[value].name
    const month = cloeList[value].month
    const year = cloeList[value].year
    this.setData({
      indexSel: e.detail.value,
      queryPeriod:queryPeriod,
      choiceIndex:queryPeriod,
      choicename2:choicename,
      month2:month,
      year2:year
    })
    this.getCustomerSourceStats()
    },
    getCustomerSourceStats(){//查询每个渠道的客户信息统计
      let left=this
      let data={
      }
      if(left.data.month2==-1){
        data.queryPeriod=0
      }
      if(left.data.month2==-2){
        data.queryPeriod=1
      }
      if(left.data.month2!=-2&&left.data.month2!=-1){
        data.queryPeriod=1
        if (left.data.month2==1) {
          data.month=12
          data.year=left.data.year2-1
        }else{
          data.month=left.data.month2-1
          data.year=left.data.year2
        }
      }
      axios.get(api.getCustomerSourceStats,data).then(res => {
        if(res.data.code==200){
          let data=res.data.data
          let titleList=[]
          let dispatched=[]
          let arrived=[]
          let completed=[]
          let transactionAmount=[]
            data.forEach(item=>{
              titleList.push(item.source)
              dispatched.push(item.dispatched)
              arrived.push(item.arrived)
              completed.push(item.completed)
              transactionAmount.push(item.transactionAmount/10000)
            })
            left.setData({
              titleLists:titleList,
              transactionAmounts:transactionAmount,
              dispatcheds:dispatched,
              arriveds:arrived,
              completeds:completed
            })
           left.initCharts()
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
    getCustomerSalesStats(){//查询每个销售员的客户统计
      let left=this
      let data={
      }
      if(left.data.month1==-1){
        data.queryPeriod=0
      }
      if(left.data.month1==-2){
        data.queryPeriod=1
      }
      if(left.data.month1!=-2&&left.data.month1!=-1){
        data.queryPeriod=1
        if(left.data.month1==1){
          data.month=12
          data.year=left.data.year1-1
        }else{
          data.month=left.data.month1-1
          data.year=left.data.year1
        }
    
      }
      axios.get(api.getCustomerSalesStats,data).then(res => {
        if(res.data.code==200){
          let data=res.data.data
          let titleList=[]
          let dispatched=[]
          let arrived=[]
          let completed=[]
          let transactionAmount=[]
            data.forEach(item=>{
              titleList.push(item.salesperson)
              dispatched.push(item.dispatched)
              arrived.push(item.arrived)
              completed.push(item.completed)
              transactionAmount.push(item.transactionAmount/10000)
            })
            left.setData({
              titleList:titleList,
              transactionAmount:transactionAmount,
              dispatched:dispatched,
              arrived:arrived,
              completed:completed
            })
           left.initChart()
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
         //初始化echarts图表
  initCharts() {
    //如果是二次赋值，就需要先清空，避免bug
    if(this.chart){
      chart.clear(); 
    }
    this.echartsComponnets.init((canvas, width, height,dpr) => {
      // 初始化图表
      chart = echarts.init(canvas, null, {
        width: width,
        height: height,
        devicePixelRatio: dpr //清晰度 使canvas的图表更加清晰
      });
      chart.setOption(this.getOptions())
      return chart;
    });
  },
     //初始化echarts图表
  initChart() {
    //如果是二次赋值，就需要先清空，避免bug
    if(this.chart){
      chart.clear(); 
    }
    this.echartsComponnet.init((canvas, width, height,dpr) => {
      // 初始化图表
      chart = echarts.init(canvas, null, {
        width: width,
        height: height,
        devicePixelRatio: dpr //清晰度 使canvas的图表更加清晰
      });
      chart.setOption(this.getOption())
      return chart;
    });
  },
    getOption() {
      let option = {
        tooltip: {
          trigger: 'none',
          axisPointer: {
            type: 'cross',
            crossStyle: {
              color: '#999'
            }
          }
        },
        toolbox: {
          feature: {
            dataView: { show: false, readOnly: false },
            magicType: { show: false, type: ['line', 'bar'] },
            restore: { show: false },
            saveAsImage: { show: false }
          }
        },
        legend: {
          data: ['客资人数', '到店人数', '成交人数','成交金额'],
          orient: 'horizontal', // 布局方向，水平
          x: 'left', // 水平安放位置，默认左对齐
          y: 'bottom', // 垂直安放位置，默认顶部
          // 可以通过 top 改为 bottom 使图例在统计图下方
          left: 10, // 调整图例距离统计图的距离
        },
        xAxis: [
          {
            type: 'category',
            data: this.data.titleList,
            axisPointer: {
              type: 'shadow'
            },
            axisLabel: {
              align: 'center', // 设置标签文字居中
              interval:0,//这个参数：0代表下面的所有文本都显示，1就是隔一个显示。。。
              rotate:-15,//数字可以根据自己需要的来写，负数是指往右倾斜，正数就是往左倾斜
              margin: 10, // 调整标签与轴线之间的距离
          },
          }
        ],
        yAxis: [
          {
            type: 'value',
            name: '单位:人',
            axisLabel: {
              formatter: '{value}',
              interval:0,//这个参数：0代表下面的所有文本都显示，1就是隔一个显示。。。
              rotate:-30//数字可以根据自己需要的来写，负数是指往右倾斜，正数就是往左倾斜
            }
          },
          {
            type: 'value',
            name: '单位:万/元',
            axisLabel: {
              formatter: '{value}',
              interval:0,//这个参数：0代表下面的所有文本都显示，1就是隔一个显示。。。
              rotate:30//数字可以根据自己需要的来写，负数是指往右倾斜，正数就是往左倾斜
            }
          }
        ],
        series: [
          {
            name: '客资人数',
            type: 'bar',
            tooltip: {
              valueFormatter: function (value) {
                return value 
              }
            },
            data:this.data.dispatched,
            itemStyle:{
              color:'#3F6FFF',
              barBorderRadius:[2,2,2,2] ,
            }
          },
          {
            name: '到店人数',
            type: 'bar',
            tooltip: {
              valueFormatter: function (value) {
                return value 
              }
            },
            data:this.data.arrived,
            itemStyle:{
              color:'#F76A75',
              barBorderRadius:[2,2,2,2] ,
            }
          },
          {
            name: '成交人数',
            type: 'bar',
            tooltip: {
              valueFormatter: function (value) {
                return value 
              }
            },
            data: this.data.completed,
            itemStyle:{
              color:'#1CBF87',
              barBorderRadius:[2,2,2,2] ,
            }
          },
          {
            name: '成交金额',
            type: 'line',
            yAxisIndex: 1,
            tooltip: {
              valueFormatter: function (value) {
                return value 
              }
            },
            data:this.data.transactionAmount,
            itemStyle:{
              color:'#3F6FFF',
            }
          }
        ]
      }
      return option;
    },
    getOptions() {
      let option = {
        tooltip: {
          trigger: 'none',
          axisPointer: {
            type: 'cross',
            crossStyle: {
              color: '#999'
            }
          }
        },
        toolbox: {
          feature: {
            dataView: { show: false, readOnly: false },
            magicType: { show: false, type: ['line', 'bar'] },
            restore: { show: false },
            saveAsImage: { show: false }
          }
        },
        legend: {
          data: ['客资人数', '到店人数', '成交人数','成交金额'],
          orient: 'horizontal', // 布局方向，水平
          x: 'left', // 水平安放位置，默认左对齐
          y: 'bottom', // 垂直安放位置，默认顶部
          // 可以通过 top 改为 bottom 使图例在统计图下方
          left: 10 // 调整图例距离统计图的距离
        },
        xAxis: [
          {
            type: 'category',
            data: this.data.titleLists,
            axisPointer: {
              type: 'shadow'
            },
            axisLabel: {
              align: 'center', // 设置标签文字居中
              interval:0,//这个参数：0代表下面的所有文本都显示，1就是隔一个显示。。。
              rotate:-15,//数字可以根据自己需要的来写，负数是指往右倾斜，正数就是往左倾斜
              margin: 10, // 调整标签与轴线之间的距离
          },
          }
        ],
        yAxis: [
          {
            type: 'value',
            name: '单位:人',
            axisLabel: {
              formatter: '{value}',
              interval:0,//这个参数：0代表下面的所有文本都显示，1就是隔一个显示。。。
              rotate:-30//数字可以根据自己需要的来写，负数是指往右倾斜，正数就是往左倾斜
            }
          },
          {
            type: 'value',
            name: '单位:万/元',
            axisLabel: {
              formatter: '{value}',
              interval:0,//这个参数：0代表下面的所有文本都显示，1就是隔一个显示。。。
              rotate:30//数字可以根据自己需要的来写，负数是指往右倾斜，正数就是往左倾斜
            }
          }
        ],
        series: [
          {
            name: '客资人数',
            type: 'bar',
            tooltip: {
              valueFormatter: function (value) {
                return value 
              }
            },
            data:this.data.dispatcheds,
            itemStyle:{
              color:'#3F6FFF',
              barBorderRadius:[2,2,2,2] ,
            }
          },
          {
            name: '到店人数',
            type: 'bar',
            tooltip: {
              valueFormatter: function (value) {
                return value 
              }
            },
            data:this.data.arriveds,
            itemStyle:{
              color:'#F76A75',
              barBorderRadius:[2,2,2,2] ,
            }
          },
          {
            name: '成交人数',
            type: 'bar',
            tooltip: {
              valueFormatter: function (value) {
                return value 
              }
            },
            data: this.data.completeds,
            itemStyle:{
              color:'#1CBF87',
              barBorderRadius:[2,2,2,2] ,
            }
          },
          {
            name: '成交金额',
            type: 'line',
            yAxisIndex: 1,
            tooltip: {
              valueFormatter: function (value) {
                return value 
              }
            },
            data:this.data.transactionAmounts,
            itemStyle:{
              color:'#3F6FFF'
            }
          }
        ]
      }
      return option;
    },
    getmyStats(){//我的客户统计 
      let left=this
      let data={

      }
      if(left.data.timeCycle){
        data.timeCycle=left.data.timeCycle
              }
      axios.get(api.myStats,data).then(res => {
        if(res.data.code==200){
              left.setData({
                myStats:res.data.data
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
    tagGroup(){//标签分类统计 
      let left=this
      let data={
        queryPeriod:1
      }
      axios.get(api.tagGroup,data).then(res => {
        if(res.data.code==200){
              left.setData({
                tagGroup:res.data.data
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
    unfold(){
      this.setData({
        tagGroupShow:!this.data.tagGroupShow
      })
    },
    timeTab(e){
      let index=e.currentTarget.dataset.index
      let month=e.currentTarget.dataset.month
      this.setData({
        timeTabIndex:index,
        newMonth:month,
        choicename:'历史'
      })
      this.getnewLeadStats()
    },
    getnewLeadStats(){//客户线索统计
      let left=this
      let data={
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
      if(left.data.newMonth!=-2&&left.data.newMonth!=-1&&left.data.newMonth!=-3){
        data.queryPeriod=1
        if(left.data.newMonth==1){
          data.month=12
          data.year=left.data.year-1
        }else{
          data.month=left.data.newMonth-1
          data.year=left.data.year
        }
     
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
    reachtheStore(){
      wx.navigateTo({
        url: '/sub-pages/guest-capital-sub/newGuestCapital/ddList/ddList?newMonth='+this.data.newMonth+'&year='+this.data.year,
      })
    },
    tabDetails(e){
      let id=e.currentTarget.dataset.id
      wx.navigateTo({
        url: '/sub-pages/demos/tabDetails/tabDetails?customerTagId='+id+'&tagGroup='+JSON.stringify(this.data.tagGroup),
      })
    },
    getDateSixMonthsBefore() {
      // 初始化日期选项，推移六个月的日期
      const dateOptions1 = [
       // {
       //   month:-1,
       //   name:'本月',
       // },
       // {
       //   month:-3,
       //   name:'当天',
       // },
     ];
     const dateOptions = [
      {
        month:-1,
        name:'本月',
      },
    ];
         //创建现在的时间
       var data = new Date();
       //获取年
       var year = data.getFullYear();
       //获取月
       var mon = data.getMonth() + 1;
       for (var i = 0; i < 6; i++) {
         if (mon <= 0) {
           year = year - 1;
           mon = mon + 12;
         }
         if (mon < 10) {
           mon = "0" + mon;
         }
         let time= year + "-" + mon;
         let times={
           name:time,
           year:year,
           month:mon
         }
         dateOptions.push(times);
         dateOptions1.push(times)
         mon = mon - 1;
     }
     dateOptions.push( {
       month:-2,
       name:'历史',
     },);
     dateOptions1.push( {
       month:-2,
       name:'历史',
     },);
     this.setData({ cloeList:dateOptions ,
       cloeList1:dateOptions1 });
   }
})