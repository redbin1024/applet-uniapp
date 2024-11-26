// pages/newGuestCapital/room/room.js
const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
Page({
  /**
   * 页面的初始数据
   */
  data: {
    swiperHeight: 1000,
    currentTime: "",
    nowYear: "",
    nowMonth: "",
    calendarPageIndex: 0,
    // 左右滑动的class样式
    slideOne: "",
    slideTwo: "",
    // 左右滑动定义的状态变量
    slideFlag: false,

    // 页面输出的数据
    currentIndex: 0,
    startX: 0, // 记录开始触摸的X坐标
    endX: 0, // 记录结束触摸的X坐标
    dateType: '',
    year: '',
    month: 0,
    rool: false,
    roomXX: '',
    dateWidth: '',
    datess: [],
    dateList: [
      {
        name: '1月'
      },
      {
        name: '2月'
      },
      {
        name: '3月'
      },
      {
        name: '4月'
      },
      {
        name: '5月'
      },
      {
        name: '6月'
      },

      {
        name: '7月'
      },
      {
        name: '8月'
      },
      {
        name: '9月'
      },
      {
        name: '10月'
      }, {
        name: '11月'
      }, {
        name: '12月'
      },
    ],
    occupationRangeList: [],
    checkinStatusList: [{
      index: 0,
      data: [{
        checkInDate: null,
        checkOutDate: null,
        customerId: null,
        customerName: null,
        reservationEnd: null,
        reservationStart: null,
        roomId: "1795392531955027969",
        roomNumber: "601",
        status: 0
      },
      {
        checkInDate: null,
        checkOutDate: null,
        customerId: null,
        customerName: null,
        reservationEnd: null,
        reservationStart: null,
        roomId: "1795392531955027969",
        roomNumber: "601",
        status: 0
      },
      {
        checkInDate: null,
        checkOutDate: null,
        customerId: null,
        customerName: null,
        reservationEnd: null,
        reservationStart: null,
        roomId: "1795392531955027969",
        roomNumber: "601",
        status: 0
      },
      {
        checkInDate: null,
        checkOutDate: null,
        customerId: null,
        customerName: null,
        reservationEnd: null,
        reservationStart: null,
        roomId: "1795392531955027969",
        roomNumber: "601",
        status: 0
      },
      {
        checkInDate: null,
        checkOutDate: null,
        customerId: null,
        customerName: null,
        reservationEnd: null,
        reservationStart: null,
        roomId: "1795392531955027969",
        roomNumber: "601",
        status: 0
      },
      {
        checkInDate: null,
        checkOutDate: null,
        customerId: null,
        customerName: null,
        reservationEnd: null,
        reservationStart: null,
        roomId: "1795392531955027969",
        roomNumber: "601",
        status: 0
      },

      ]
    },
    {
      index: 1,
      data: [{
        checkInDate: null,
        checkOutDate: null,
        customerId: null,
        customerName: null,
        reservationEnd: null,
        reservationStart: null,
        roomId: "1795392531955027969",
        roomNumber: "601",
        status: 0
      },
      {
        checkInDate: null,
        checkOutDate: null,
        customerId: null,
        customerName: null,
        reservationEnd: null,
        reservationStart: null,
        roomId: "1795392531955027969",
        roomNumber: "601",
        status: 0
      },
      {
        checkInDate: null,
        checkOutDate: null,
        customerId: null,
        customerName: null,
        reservationEnd: null,
        reservationStart: null,
        roomId: "1795392531955027969",
        roomNumber: "601",
        status: 0
      },
      {
        checkInDate: null,
        checkOutDate: null,
        customerId: null,
        customerName: null,
        reservationEnd: null,
        reservationStart: null,
        roomId: "1795392531955027969",
        roomNumber: "601",
        status: 0
      },
      {
        checkInDate: null,
        checkOutDate: null,
        customerId: null,
        customerName: null,
        reservationEnd: null,
        reservationStart: null,
        roomId: "1795392531955027969",
        roomNumber: "601",
        status: 0
      },
      {
        checkInDate: null,
        checkOutDate: null,
        customerId: null,
        customerName: null,
        reservationEnd: null,
        reservationStart: null,
        roomId: "1795392531955027969",
        roomNumber: "601",
        status: 0
      },

      ]
    }],
    suiteId: '',
    houseTypeList: [],
    roomList: [],
    typeName: "全部",
    choiceIndex: -1,
    cloeList: [],
    cluEpullDownShow: false,
    popUpShow: false,
    listData: [],
    tabList: [
      {
        name: "入住查询",
      },
      {
        name: "房态管理",
      },
    ],
    tabIndex: 0,
    date1: "",
    date2: "",
    date3: "",
    isTab: false,
    timeHeight1: 0,
    timeHeigh2: 0,
    timeHeigh3: 0,
    dataLength: '',
    dateKs: '',
    windowHeight: ''

  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.setData({
      currentTime: `${new Date().getFullYear()}/${new Date().getMonth()}/${new Date().getDate()}`,
      nowYear: new Date().getFullYear(),
      nowMonth: new Date().getMonth() > 9 ? new Date().getMonth() : '0' + (new Date().getMonth())
    })
    this.getMonthDate()
    this.getDate()
    this.setData({
      windowHeight: wx.getSystemInfoSync().windowHeight
    })
    if (options.tab) {
      this.setData({
        tabIndex: 0,
      });
    }
    this.gethouseTypeList()
    // this.checkinStatus()
    this.occupationRange()
    const currentDate = new Date(); // 当前日期和时间
    const previousMonthDate = this.getPreviousMonth(currentDate); // 前一个月的日
    // let lastMonth=previousMonthDate.toISOString().substr(0, 7)
    // let lastMonths=currentDate.toISOString().substr(0, 4)
    var y = currentDate.getFullYear()
    var m = currentDate.getMonth()
    let lastMonth = y + '-' + m
    let lastMonths = this.gethqDate()
    let datess = this.getOccupationStyless(lastMonth, lastMonths)
    this.setData({
      date1: lastMonth,
      // date2:lastMonths+'-12',
      date2: lastMonths,
      datess: datess,
      currentDate: currentDate.getFullYear() + '-' + currentDate.getMonth() + '-',
      data3: currentDate.getFullYear() + '年' + currentDate.getMonth() + '月'
    });
    this.selectComponent('#swiper').init(0);
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {

  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() { },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide() { },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() { },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh() { },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom() { },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() { },
  tab(e) {
    let index = e.currentTarget.dataset.index;
    this.setData({
      tabIndex: index,
      suiteId: '',
      choiceIndex: -1,
      typeName: '全部'
    });
    if (this.data.tabIndex == 0) {
      this.checkinStatus()
    } else if (this.data.tabIndex == 1) {
      this.occupationRange()
      let datess = this.getOccupationStyless(this.data.date1, this.data.date2)
      this.setData({
        datess: datess
      })
    }

  },
  bindDateChange: function (e) {
    this.setData({
      date1: e.detail.value,
    });
    this.occupationRange()
    this.inquire()
  },
  bindDateChanges: function (e) {
    this.setData({
      date2: e.detail.value,
    });
    this.occupationRange()
    this.inquire()
  },
  bindDateChangess: function (e) {
    let value = e.detail.value
    let year = value.substring(0, 4)
    let months = Number(value.substring(5, 8))
    this.setData({
      date3: e.detail.value,
      nowYear: year,
      nowMonth: months
    });
    this.checkinStatus()
  },

  room(e) {
    //信息
    let roomXX = e.currentTarget.dataset.item
    // console.log(roomXX);
    // this.setData({
    //   popUpShow: !this.data.popUpShow,
    //   roomXX:roomXX
    // });
    wx.navigateTo({
      url: '/pages/newGuestCapital/orderDetil/orderDetil?customerId=' + roomXX.customerId,
    })
  },
  choice(e) {
    let dateType = e.currentTarget.dataset.datetype
    this.setData({
      cluEpullDownShow: !this.data.cluEpullDownShow,
      rool: !this.data.rool,
      dateType: dateType
    });
  },
  cluEchoice(e) {
    let index = e.currentTarget.dataset.index;
    let name = e.currentTarget.dataset.choicename;
    let suiteId = e.currentTarget.dataset.suiteid;
    this.setData({
      typeName: name,
      choiceIndex: index,
      suiteId: suiteId
    });
  },
  cluEpullDown() {
    this.setData({
      cluEpullDownShow: !this.data.cluEpullDownShow,
      typeName: "全部",
      suiteId: '',
      rool: !this.data.rool
    });
  },
  cluEconfirm() {
    this.setData({
      cluEpullDownShow: !this.data.cluEpullDownShow,
      rool: !this.data.rool
    });
    if (this.data.dateType == 1) {
      this.checkinStatus()
    }
    if (this.data.dateType == 2) {
      this.occupationRange()
    }
  },
  inquire() {
    let datess = this.getOccupationStyless(this.data.date1, this.data.date2)
    console.log(datess);
    this.setData({
      datess: datess
    })
    let registrationTime = this.estimateRegistrationTime(this.data.date1, this.data.date2)
    if (registrationTime) {
      wx.showToast({
        title: '时间查询只能在一年范围之内',
        icon: 'none',
        duration: 2000//持续的时间
      })
    } else {
      this.occupationRange()
    }
    // 输出结果
    // const startDate = new Date(this.data.date1);
    // const endDate = new Date(this.data.date2);
    // 获取当前月份，需要加1因为getMonth返回的是0-11的值
    // var currentMonth = startDate.getMonth();
    // 加一之后创建新的日期对象
    this.setData({
      // dataLength:this.monthsBetween(startDate,endDate),
      // dateKs:currentMonth+1,
      // dateWidth:date/7
    })
  },
  inquires() {
    this.checkinStatus()
  },
  gethouseTypeList() {//查询月子套房列表
    let left = this
    let data = {
      pageSize: 100,
      pageNum: 1
    }
    axios.get(api.houseTypeList, data).then(res => {
      if (res.data.code == 200) {
        let roomList = res.data.data
        roomList.unshift({
          roomName: '全部',
          suiteId: ''
        });
        left.setData({
          houseTypeList: roomList
        })
      } else {
        wx.showToast({
          title: res.data.msg,
          icon: 'none',
          duration: 2000//持续的时间
        })
      }
    })
  },
  checkinStatus() {
    let left = this
    let calendarAllList = left.data.checkinStatusList
    let data = {
      year: left.data.nowYear,
      month: left.data.nowMonth
    }
    if (left.data.suiteId) {
      data.suitesId = left.data.suiteId
    }
    axios.get(api.checkinStatus, data).then(res => {
      if (res.data.code == 200) {
        let listData = res.data.data
        listData.forEach(item => {
          item.checkOutDates = item.checkOutDate ? item.checkOutDate.slice(5) : ''
          item.reservationStarts = item.reservationStart ? item.reservationStart.slice(5) : ''
          item.reservationEnds = item.reservationEnd ? item.reservationEnd.slice(5) : ''
        });
        const item = {
          index: 1,
          data: listData
        };

        calendarAllList.push(item);
        // left.setData({
        //   checkinStatusList: calendarAllList
        // });
        // calendarAllList.push(item)
        left.setData({
          checkinStatusList: calendarAllList
        })
      } else {
        wx.showToast({
          title: res.data.msg,
          icon: 'none',
          duration: 2000//持续的时间
        })
      }
    })
  },
  occupationRange() {
    let left = this
    let data = {
    }
    if (left.data.date1 != '请选择开始时间') {
      data.start = left.data.date1
    }
    if (left.data.date2 != '请选择结束时间') {
      data.end = left.data.date2
    }
    if (left.data.suiteId) {
      data.suitesId = left.data.suiteId
    }
    axios.get(api.occupationRange, data).then(res => {
      if (res.data.code == 200) {
        let listData = res.data.data
        for (let i = 0; i < listData.length; i++) {
          for (let j = 0; j < listData[i].occupations.length; j++) {
            listData[i].occupations[j].startTimes = listData[i].occupations[j].startTime != null ? listData[i].occupations[j].startTime.slice(5, 10) : ""
            listData[i].occupations[j].endTimes = listData[i].occupations[j].endTime != null ? listData[i].occupations[j].endTime.slice(5, 10) : ''
            let sss = this.getOccupationStyle(listData[i].occupations[j])
            listData[i].occupations[j].distance = sss.width
            listData[i].occupations[j].marginLeft = sss.marginLeft
          }
        }
        left.setData({
          occupationRangeList: res.data.data
        })
      } else {
        wx.showToast({
          title: res.data.msg,
          icon: 'none',
          duration: 2000//持续的时间
        })
      }
    })
  },
  getOccupationStyle(occupation) {
    const startDate = new Date(occupation.startTime);
    const startDates = new Date(this.data.date1);
    const endDate = new Date(occupation.endTime);
    const dayLength = (endDate - startDate) / (1000 * 60 * 60 * 24); // 计算天数
    const width = dayLength * 13; // 每天13px宽
    const leftOffset = (startDate - startDates) / (1000 * 60 * 60 * 24) * 13; // 计算左边距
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
    return months <= 0 ? 0 : months + 1;
  },
  // getOccupationStyles(occupation) {
  //   const startDates = new Date(this.data.date1);
  //   const endDate = new Date(this.data.date2);
  //   const dayLength = (endDate - startDates) / (1000 * 60 * 60 * 24); // 计算天数
  //   const width = dayLength * 13; // 每天13px宽
  //   return width;
  //   },
  getOccupationStyless(start, end) {

    const startDate = new Date(start);
    const endDate = new Date(end);

    const months = this.calculateMonthsDifference(startDate, endDate);

    let result = [];

    for (let i = 0; i < months.length; i++) {
      const dayLength = (months[i].end - months[i].start) / (1000 * 60 * 60 * 24); // 计算天数
      const width = dayLength * 13 + 'rpx'; // 每天10px宽
      const name = `${months[i].start.getMonth() + 1}月`;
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
  getPreviousMonth(date) {
    date = new Date(date); // 确保传入的是Date对象
    date.setMonth(date.getMonth() - 1); // 减去1个月
    return date;
  },
  estimateRegistrationTime(beginDate, endDate) {
    var begin = new Date(beginDate).getTime();
    var end = new Date(endDate).getTime();
    var day = (end - begin) / (24 * 60 * 60 * 1000);
    if (day > 365) {
      return true;
    } else {
      return false;
    }
  },
  getDate() {
    // 获取当前时间
    const now = new Date();
    // 格式化时间为YYYY-MM-DD HH:mm:ss
    const year = now.getFullYear();
    const month = (now.getMonth() + 1).toString().padStart(2, '0');
    const months = (now.getMonth() + 1).toString().padStart(1, '0');
    const formattedTime = `${year}-${month}`;
    this.setData({
      // date3:formattedTime,
      month: months,
      year: year
    })
  },
  rightArrows() {
    let month = Number(this.data.month)
    let years = Number(this.data.year)
    let date = this.data.date3
    let year = date.substring(0, 4)
    let months = Number(date.substring(5, 8))

    if (month == 12) {
      let dates = `${years + 1}-${1}`;
      this.setData({
        year: years + 1,
        month: 1,
        date3: dates
      })
      this.checkinStatus()
    } else {
      let dates = `${years}-${month + 1}`;
      this.setData({
        month: month + 1,
        date3: dates
      })
      this.checkinStatus()
    }

  },
  leftArrows() {
    let month = this.data.month - 1;
    let date = this.data.date3
    let years = Number(this.data.year)
    let year = date.substring(0, 4)
    let months = Number(date.substring(5, 8))
    if (month == 0) {
      let dates = `${years - 1}-${12}`;
      this.setData({
        year: years - 1,
        month: 12,
        date3: dates
      })
      this.checkinStatus()
    } else {
      let dates = `${years}-${month}`;
      this.setData({
        month: month,
        date3: dates
        // date3:dates,
        // currentDate:dates
      })
      this.checkinStatus()
    }

  },
  gethqDate() {
    // 创建一个新的Date对象，表示当前日期
    let currentDate = new Date();
    // 获取当前月份，注意JavaScript中月份是从0开始的
    let currentMonth = currentDate.getMonth();
    // 将当前月份转换为从0开始的整数值
    currentMonth++;
    // 从当前月份往后推6个月
    currentMonth += 6;
    // 处理月份超出一年的情况
    if (currentMonth > 12) {
      // 年份增加一年
      currentDate.setFullYear(currentDate.getFullYear() + 1);
      // 月份减去一年的月份数
      currentMonth -= 12;
    }
    // 设置新的月份值，注意将月份转换为setMonth方法接受的0-11的值
    currentDate.setMonth(currentMonth - 1);
    // 输出推后6个月的日期
    var date = new Date(currentDate)
    var y = date.getFullYear()
    var m = date.getMonth() + 1
    m = m < 10 ? '0' + m : m
    var d = date.getDate()
    d = d < 10 ? '0' + d : d
    return y + '-' + m
  },
  // 触摸开始事件
  touchStart: function (e) {
    this.setData({
      startX: e.touches[0].clientX
    });
  },
  // 触摸结束事件
  touchEnd: function (e) {
    if (!this.data.slideFlag) {
      this.setData({
        slideFlag: true,
        endX: e.changedTouches[0].pageX
      })
      let disX = e.changedTouches[0].pageX - this.data.startX;
      if (disX < -60) {
        console.log("左滑")
        this.setData({
          slideOne: "animated fadeOutLeft",
          slideTwo: "animated fadeInRight"
        })
        setTimeout(() => {
          this.setData({
            slideFlag: false,
            slideOne: "",
            slideTwo: ""
          })
        }, 500);
        this.rightArrows()
      } else if (disX > 60) {
        console.log("右滑")
        this.setData({
          slideOne: "animated fadeOutRight",
          slideTwo: "animated fadeInLeft"
        })
        setTimeout(() => {
          this.setData({
            slideFlag: false,
            slideOne: "",
            slideTwo: ""
          })
        }, 500);
        this.leftArrows()
      } else {
        this.setData({
          slideFlag: false
        })
      }
    }
  },
  getMonthDate() {
    this.getShowMonthList()
  },
  getShowMonthList() {
    const timeArr = this.data.currentTime.split("/")
    let searchMonthList = [`${timeArr[0]}-${timeArr[1]}`]
    if (Number(timeArr[1]) > 1 && Number(timeArr[1]) < 12) {
      const preMonth = Number(timeArr[1]) - 1 < 10 ? `0${Number(timeArr[1]) - 1}` : Number(timeArr[1]) - 1
      const nextMonth = Number(timeArr[1]) + 1 < 10 ? `0${Number(timeArr[1]) + 1}` : Number(timeArr[1]) + 1
      searchMonthList = [`${timeArr[0]}-${preMonth}`, searchMonthList[0], `${timeArr[0]}-${nextMonth}`]
    }
    else if (Number(timeArr[1]) == 1) {
      const preYear = Number(timeArr[0]) - 1
      searchMonthList = [`${preYear}-12`, searchMonthList[0], `${timeArr[0]}-02`]
    }
    else if (Number(timeArr[1]) == 12) {
      const nextYear = Number(timeArr[0]) + 1
      searchMonthList = [`${timeArr[0]}-11`, searchMonthList[0], `${nextYear}-01`]
    }
    this.setData({
      searchMonthList: searchMonthList
    })
    searchMonthList.forEach(item => {
      let date = item.split("-")
      this.setData({
        date3: item,
        nowYear: date[0],
        nowMonth: date[1],
      })
      this.checkinStatus();

    })
    return searchMonthList
  },
  prevMonth() {
    const index = this.data.calendarPageIndex
    let pre = index == 0 ? 2 : index - 1
    this.setData({
      calendarPageIndex: pre,
    })
    let year = new Date(this.data.currentTime).getFullYear()
    let month = new Date(this.data.currentTime).getMonth() - 1
    if (month < 0) {
      month = 11
      year--
    }
    this.initDate(new Date(year, month, 1))
    this.getMonthDate()
  },
  nextMonth() {
    const index = this.data.calendarPageIndex
    let next = index == 2 ? 0 : index + 1
    this.setData({
      calendarPageIndex: next,
    })
    let year = new Date(this.data.currentTime).getFullYear()
    let month = new Date(this.data.currentTime).getMonth() + 1
    if (month > 11) {
      month = 0
      year++
    }
    this.initDate(new Date(year, month, 1))
    this.getMonthDate()
  },
  initDate(date = new Date()) {
    const year = date.getFullYear()
    const month = date.getMonth() < 9 ? "0" + (date.getMonth() + 1) : date.getMonth() + 1
    const day = date.getDate() < 10 ? "0" + date.getDate() : date.getDate()
    const currentDate = year + "/" + month + "/" + day
    this.setData({
      currentTime: currentDate,
      nowYear: year,
      nowMonth: month
    })

  },
  changeSwiper(e) {
    let index = this.data.calendarPageIndex
    const diff = e.detail.current - index

    if (diff == 1 || diff == -2) {// 向右边滑动，显示swiper左边内容
      this.nextMonth()
    } else if (diff == -1 || diff == 2) {// 向左边滑动 显示swiper右边内容
      this.prevMonth()
    }
  },
  transitionStop(e) {
    this.setData({
      calendarPageIndex: e.detail.current
    })
  },


  swiperChange (e) {
    let that = this
    console.log(e.detail)
    let current = e.detail.current
    that.setData({
      calendarPageIndex: current
    })
    // if (current == NO_PREV_PAGE) {
    //   wx.showToast({
    //     title: "已经是第一题了",
    //     icon: "none"
    //   })
    //   return
    // }

    // if (current == NO_NEXT_PAGE) {
    //   wx.showModal({
    //     title: "提示",
    //     content: "您已经答完所有题，是否退出？",
    //   })
    //   return
    // }
  },

});
