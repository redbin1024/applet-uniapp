// pages/newGuestCapital/room/room.js
const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
Page({
  /**
   * 页面的初始数据
   */
  data: {
    timeWidth1:400,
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
    date1: "请选择开始时间",
    date2: "请选择结束时间",
    date3: "请选择时间",
    isTab: false,
    timeHeight1:0,
    timeHeigh2:0,
    timeHeigh3:0,
    
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    let year='2024'
    let month='09'
    let day='15'
console.log(this.daysSinceYear(year, month, day));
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
    let query = wx.createSelectorQuery();
    query.select('.tableRow1').boundingClientRect(rect => {
  	  //获取到元素
      let height = rect.height;
      //给页面赋值
      this.setData({
        timeHeight1: height - 1 //不减1 边框线对不齐
      })
    }).exec();
    query.select('.tableRow2').boundingClientRect(rect => {
      let height = rect.height;
      this.setData({
        timeHeight2: height - 1
      })
    }).exec();
    query.select('.tableRow3').boundingClientRect(rect => {
      let height = rect.height;
      this.setData({
        timeHeight3: height - 1
      })
    }).exec();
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
    let roomList = [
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
        roomName: "观景阳光房",
        message: [
          {
            startTime: "3月15日",
            endTime: "4月20日",
            name: "李小姐",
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
      {
        roomName: "豪华套房",
        message: [
          {
            startTime: "5月15日",
            endTime: "6月20日",
            name: "许小姐",
            status: 3,
          },
        ],
      },
    ];
    this.setData({
      roomList: roomList,
    });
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
     listData.forEach(item => {
       item.checkOutDates=item.checkOutDate?item.checkOutDate.slice(5):''
       item.reservationStarts=item.reservationStart?item.reservationStart.slice(5):''
       item.reservationEnds=item.reservationEnd?item.reservationEnd.slice(5):''
     });
     left.setData({
      occupationRangeList:res.data.data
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

daysSinceYear(year, month, day) {
  // 创建一个日期对象，表示指定的年月日
  var startDate = new Date(year, 0, 1); // 0 表示一月份
  var endDate = new Date(year, month - 1, day); // month 是实际的月份值
  // 计算两个日期之间的差值，并取绝对值以确保正数
  var diff = Math.abs(endDate - startDate);
  // 将毫秒转换为天数
  return diff / (1000 * 60 * 60 * 24);
}
});
