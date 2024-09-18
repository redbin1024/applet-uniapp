// pages/newGuestCapital/room/room.js
const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
Page({
  /**
   * 页面的初始数据
   */
  data: {
    dateWidth:'',
    timeWidth1:13,
    datess:[],
    dateList:[
      {
        name:'1月'
      },
      {
        name:'2月'
      },
      {
        name:'3月'
      },
      {
        name:'4月'
      },
      {
        name:'5月'
      },
      {
        name:'6月'
      },

      {
        name:'7月'
      },
      {
        name:'8月'
      },
      {
        name:'9月'
      },
      {
        name:'10月'
      },{
        name:'11月'
      },{
        name:'12月'
      },
    ],
    occupationRangeList:[],
    checkinStatusList:[],
    suiteId:'',
    houseTypeList:[],
    roomList: [
      {
        roomName: "温馨阳光房",
        message: [
          {
            startTime: "1月15日",
            endTime: "2月20日",
            name: "易小姐",
            status: 0,
          },
        ],
      },
      {
        roomName: "观景阳光房",
        message: [
          {
            startTime: "3月15日",
            endTime: "4月20日",
            name: "孙小姐",
            status: 1,
          },
        ],
      },
      {
        roomName: "豪华套房",
        message: [
          {
            startTime: "5月15日",
            endTime: "6月20日",
            name: "刘小姐",
            status: 2,
          },
        ],
      },
      {
        roomName: "豪华套房",
        message: [
          {
            startTime: "5月15日",
            endTime: "6月20日",
            name: "刘小姐",
            status: 3,
          },
        ],
      },
    ],
    typeName: "全部",
    choiceIndex: -1,
    cloeList: [
      {
        name: "温馨阳光房",
      },
      {
        name: "观景阳光房",
      },
      {
        name: "豪华套房",
      },
    ],
    cluEpullDownShow: false,
    popUpShow: false,
    listData: [
      {
        floor: 1,
        kx: 2,
        bl: 1,
        drz: 3,
        rz: 4,
        list: [
          {
            fh: 1001,
            name: "空房",
            type: 1,
          },
          {
            fh: 1002,
            name: "空房",
            type: 1,
          },
          {
            fh: 1003,
            name: "保留",
            type: 2,
            time: "2.19~2.22",
          },
          {
            fh: 1004,
            name: "易小姐",
            type: 3,
            time: "2.19~2.22",
          },
          {
            fh: 1005,
            name: "刘小姐",
            type: 3,
            time: "3.19~4.22",
          },
          {
            fh: 1006,
            name: "李小姐",
            type: 3,
            time: "2.24~2.27",
          },
          {
            fh: 1007,
            name: "王小姐",
            type: 4,
            time: "2.24~2.27",
          },
        ],
      },
    ],
    tabList: [
      {
        name: "入住查询",
      },
      {
        name: "房态管理",
      },
    ],
    tabIndex: 1,
    // date1: "请选择开始时间",
    // date2: "请选择结束时间",
    date1: "2024-02-01",
    date2: "2024-09-12",
    date3: "请选择时间",
    isTab: false,
    timeHeight1:0,
    timeHeigh2:0,
    timeHeigh3:0,
    dataLength:'',
    dateKs:''
    
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    if (options.tab) {
      this.setData({
        tabIndex: 0,
      });
    }
    this.gethouseTypeList()
    this.checkinStatus()
    this.occupationRange()

  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {
 
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {},

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide() {},

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {},

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh() {},

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom() {},

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {},
  tab(e) {
    let index = e.currentTarget.dataset.index;
    this.setData({
      tabIndex: index,
      suiteId:'',
      choiceIndex: -1,
      typeName:'全部'
    });
    if(this.data.tabIndex==0){
      this.checkinStatus()
    }else if(this.data.tabIndex==1){
      this.occupationRange()
    }
    
  },
  bindDateChange: function (e) {
    this.setData({
      date1: e.detail.value,
    });
  },
  bindDateChanges: function (e) {
    this.setData({
      date2: e.detail.value,
    });
  },
  bindDateChangess: function (e) {
    this.setData({
      date3: e.detail.value,
    });
  },
  room() {
    //信息
    this.setData({
      popUpShow: !this.data.popUpShow,
    });
  },
  choice() {
    this.setData({
      cluEpullDownShow: !this.data.cluEpullDownShow,
    });
  },
  cluEchoice(e) {
    let index = e.currentTarget.dataset.index;
    let name = e.currentTarget.dataset.choicename;
    let suiteId= e.currentTarget.dataset.suiteid;
    this.setData({
      typeName: name,
      choiceIndex: index,
      suiteId:suiteId
    });
  },
  cluEpullDown() {
    this.setData({
      cluEpullDownShow: !this.data.cluEpullDownShow,
      typeName: "全部",
    });
  },
  cluEconfirm() {
    this.setData({
      cluEpullDownShow: !this.data.cluEpullDownShow,
    });
  },
  inquire() {
   let datess= this.getOccupationStyless(this.data.date1,this.data.date2)
   this.setData({
    datess:datess
   })
   console.log(datess);
  this.occupationRange()
// 输出结果
  const startDate = new Date(this.data.date1);
  console.log(startDate);
  const endDate = new Date(this.data.date2);
  let date=this.getOccupationStyles()
  let startDates=this.data.date1.slice(5,7)
// 获取当前月份，需要加1因为getMonth返回的是0-11的值
var currentMonth = startDate.getMonth();
// 加一之后创建新的日期对象
  this.setData({
    dataLength:this.monthsBetween(startDate,endDate),
    dateKs:currentMonth+1,
    dateWidth:date/7
  })
  },
  inquires() {
  this.checkinStatus()
  },
  gethouseTypeList(){//查询月子套房列表
    let left=this
    let data={
      pageSize:100,
      pageNum:1
    }
   axios.get(api.houseTypeList,data).then(res => {
     if(res.data.code==200){
       left.setData({
        houseTypeList:res.data.data
       })
     }else{
       wx.showToast({
         title: res.data.msg,
         icon: 'none',
         duration: 2000//持续的时间
       })
     }
 })
 },
 checkinStatus(){
  let left=this
  let data={
  }
  if (left.data.date3!='请选择时间') {
    let date=left.data.date3.split('-')
    data.year=date[0]
    data.month=date[1]-1
  }
  if(left.data.suiteId){
    data.suitesId=left.data.suiteId
  }
 axios.get(api.checkinStatus,data).then(res => {
   if(res.data.code==200){
     let listData=res.data.data
     listData.forEach(item => {
       item.checkOutDates=item.checkOutDate?item.checkOutDate.slice(5):''
       item.reservationStarts=item.reservationStart?item.reservationStart.slice(5):''
       item.reservationEnds=item.reservationEnd?item.reservationEnd.slice(5):''
     });
     left.setData({
      checkinStatusList:res.data.data
     })
   }else{
     wx.showToast({
       title: res.data.msg,
       icon: 'none',
       duration: 2000//持续的时间
     })
   }
})
 },
 occupationRange(){
  let left=this
  let data={
  }
  if (left.data.date1!='请选择开始时间') {
     data.startDate=left.data.date1
  }
  if (left.data.date2!='请选择结束时间') {
    data.endDate=left.data.date2
 }
  if(left.data.suiteId){
    data.suitesId=left.data.suiteId
  }
 axios.get(api.occupationRange,data).then(res => {
   if(res.data.code==200){
     let listData=res.data.data
     for (let i = 0; i < listData.length; i++) {
       for (let j = 0; j < listData[i].occupations.length; j++) {
        // let years=listData[i].occupations[j].startTime?listData[i].occupations[j].startTime.slice(0,4):0
        // let months=listData[i].occupations[j].startTime?listData[i].occupations[j].startTime.slice(5,7):0
        // let days= listData[i].occupations[j].startTime?listData[i].occupations[j].startTime.slice(8,10):0
        // const start = new Date(listData[i].occupations[j].startTime);
        // const end = new Date(listData[i].occupations[j].endTime);
        listData[i].occupations[j].startTimes=listData[i].occupations[j].startTime.slice(5,10)
        listData[i].occupations[j].endTimes=listData[i].occupations[j].endTime.slice(5,10)
        // listData[i].occupations[j].distance=this.daysBetween(start,end)
        // listData[i].occupations[j].distances=this.daysSinceYear(years, months, days)
        // listData[i].occupations[j].distances=this.daysSinceYear(years, months, days)
        let sss=this.getOccupationStyle(listData[i].occupations[j])
        console.log(sss);
        listData[i].occupations[j].distance=sss.width
        listData[i].occupations[j].marginLeft=sss.marginLeft
       }
     }
    //  listData.forEach(item => {
    //    item.occupations.checkOutDates=item.occupations.checkOutDate?item.occupations.checkOutDate.slice(5):''
    //    item.occupations.reservationStarts=item.occupations.reservationStart?item.occupations.reservationStart.slice(5):''
    //    item.occupations.reservationEnds=item.occupations.reservationEnd?item.occupations.reservationEnd.slice(5):''
    //  });
    //  console.log(listData);
     left.setData({
      occupationRangeList:res.data.data
     })
     console.log(left.data.occupationRangeList);
   }else{
     wx.showToast({
       title: res.data.msg,
       icon: 'none',
       duration: 2000//持续的时间
     })
   }
})
 },

// daysSinceYear(year, month, day) {
//   // 创建一个日期对象，表示指定的年月日
//   var startDate = new Date(year, 0, 1); // 0 表示一月份
//   var endDate = new Date(year, month - 1, day); // month 是实际的月份值
//   // 计算两个日期之间的差值，并取绝对值以确保正数
//   var diff = Math.abs(endDate - startDate);
//   // 将毫秒转换为天数
//   return diff / (1000 * 60 * 60 * 24)*13;
// },
// daysBetween(startDate, endDate) {
//   const oneDay = 24 * 60 * 60 * 1000; // 每天的毫秒数
//   return Math.round(Math.abs((endDate - startDate) / oneDay));
// },
getOccupationStyle(occupation) {
  const startDate = new Date(occupation.startTime);
  const startDates = new Date(this.data.date1);
  const endDate = new Date(occupation.endTime);
  const dayLength = (endDate - startDate) / (1000 * 60 * 60 * 24); // 计算天数
  console.log(dayLength);
  const width = dayLength * 13; // 每天13px宽
  const leftOffset = (startDate - startDates) / (1000 * 60 * 60 * 24) * 13 ; // 计算左边距
  return {
  width,
  marginLeft: leftOffset
  };
  },
  monthsBetween(start, end) {
    let months;
    months = (end.getFullYear() - start.getFullYear()) * 12;
    months -= start.getMonth();
    months += end.getMonth();
    return months <= 0 ? 0 : months+1;
  },
  getOccupationStyles(occupation) {
    const startDates = new Date(this.data.date1);
    const endDate = new Date(this.data.date2);
    const dayLength = (endDate - startDates) / (1000 * 60 * 60 * 24); // 计算天数
    const width = dayLength * 13; // 每天13px宽
    return width;
    },
    getOccupationStyless(start, end) {

      const startDate = new Date(start);
      const endDate = new Date(end);

      const months = this.calculateMonthsDifference(startDate, endDate);

      let result = [];

      for (let i = 0; i < months.length; i++) {
        const dayLength = (months[i].end - months[i].start) / (1000 * 60 * 60 * 24); // 计算天数
        const width = dayLength * 13 + 'rpx'; // 每天10px宽
        const name = `${ months[i].start.getMonth() + 1}月`;
        result.push({
          width: width,
          name: name
        });
      }
      return result;
    },
    calculateMonthsDifference(start, end) {
      let totalMonths = (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth());
      let months = [];
      for (let i = 0; i <= totalMonths; i++) {
        let year = start.getFullYear();
        let month = start.getMonth() + i;

        while (month > 11) {
          month -= 12;
          year++;
        }

        let firstDay = new Date(year, month, 1);  // 每月的第一天
        let lastDay = new Date(year, month + 1, 0); // 每月的最后一天

        months.push({
          start: firstDay,
          end: lastDay
        });
      }
      return months;
    },
});
