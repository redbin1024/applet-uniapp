// packageA/sub-pages/sales-section-sub/salesSection/index.js
const axios = require('../../utils/request.js').default;
const api = require('../../config/api.js');
let scrolling = false
Page({

  /**
   * 页面的初始数据
   */
  data: {
    keyword: '',
    remindList: ["全部", "已开启", "未开启"],
    remindIndex: 0,
    currentIndex: 0,
    intentLeve: '高意向',
    downList: [{
      name: '本月',
      timeCycle: 'month'
    },
    {
      name: '历史',
      timeCycle: ''
    },
    ],
    timeCycle: 'month',
    pageSize: 10,
    pageNum: 1,
    types: '',
    myPageList: [],
    userId: '',
    choiceIndex1: -1,
    choiceIndex2: -1,
    nickname: '负责人',
    userPage: [],
    tagGroup: [],
    indexSel: 0,
    queryPeriod: 0,
    choiceIndex: -1,
    choicename: '历史',
    newMonth: -1,
    year: '',
    cloeList: [],
    cloeList1: [],
    leadStats: '',
    getMyReminders: [],
    timeTabIndex: 1,
    timeTabList: [
      {
        month: -3,
        name: '今日',
      },
      {
        month: -1,
        name: '本月',
      },
      {
        month: 5,
        name: '自定义',
      },
    ],
    startDate: '',
    endDate: '',
    tagList: [
      {
        name: '预算低',
        num: '1234'
      },
      {
        name: '预算低预算低',
        num: '1234'
      },
      {
        name: '预算低预算',
        num: '1234'
      },
      {
        name: '预算低预',
        num: '1234'
      },
      {
        name: '预算低预',
        num: '1234'
      },
      {
        name: '预算低预',
        num: '1234'
      },
      {
        name: '预算低预',
        num: '1234'
      },
      {
        name: '预算低预',
        num: '1234'
      }
    ],
    showTag: false,
    tabList: [
      {
        name: '高意向',
        activeColor: '#3F6FFF'
      },
      {
        name: '中意向',
        activeColor: '#F84343'
      },
      {
        name: '低意向',
        activeColor: '#0BBD71'
      },
      {
        name: '全部',
        activeColor: '#aaaaaa'
      },
    ],
    status: 1,
    myStats: ''
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.getDateSixMonthsBefore()
    this.getMyReminders()
    this.getnewLeadStats()
    this.tagGroup()
    this.getuserPage()
    this.getList()
    //  this.getmyStats()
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
    // this.setData({
    //   pageNum:1
    // })
    // this.getList()
    this.getmyStats()
    this.getnewLeadStats()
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
  onPageScroll: function (e) {
    if (scrolling) return; // 如果正在执行，则返回，不再执行
    scrolling = true; // 设置正在执行标志
    // 执行你需要的操作
    // 100ms后重置执行标志，允许下一次执行
    setTimeout(() => {
      scrolling = false;
      if (e.scrollTop > 0) {
        this.setData({
          bgColor: '#ffffff',
          wzColor: 'black'
        })
      } else if (e.scrollTop < 2) {
        this.setData({
          bgColor: '',
          wzColor: ''
        })
      }
    }, 300);
  },
  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom() {
    if (this.data.types == 1) {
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
  timeTab(e) {
    let index = e.currentTarget.dataset.index
    let month = e.currentTarget.dataset.month
    this.setData({
      timeTabIndex: index,
      newMonth: month,
      choicename: '历史'
    })
    if (month == 5) {
      if (!this.data.startDate || !this.data.endDate) {
        const now = new Date();
        const y = now.getFullYear();
        const m = String(now.getMonth() + 1).padStart(2, '0');
        const d = String(now.getDate()).padStart(2, '0');
        const today = `${y}-${m}-${d}`;
        this.setData({ startDate: today, endDate: today });
      }
    }
    this.getnewLeadStats()
  },
  bindStartDateChange(e) {
    this.setData({ startDate: e.detail.value });
    this.getnewLeadStats();
  },
  bindEndDateChange(e) {
    this.setData({ endDate: e.detail.value });
    this.getnewLeadStats();
  },
  unfold() {
    this.setData({
      showTag: !this.data.showTag
    })
  },
  getMyReminders() {
    let left = this
    axios.get(api.notification).then(res => {
      if (res.data.code == 200) {
        left.setData({
          getMyReminders: res.data.data
        })
        wx.hideLoading()
      } else {
        wx.showToast({
          title: res.data.msg,
          icon: 'none',
          duration: 2000//持续的时间
        })
      }
    })
  },
  getnewLeadStats() {//客户线索统计
    let left = this
    let data = {
    }
    if (left.data.timeTabIndex == 2) {
      data.queryPeriod = 5;
      data.startDate = left.data.startDate ? left.data.startDate + ' 00:00:00' : undefined;
      data.endDate = left.data.endDate ? left.data.endDate + ' 23:59:59' : undefined;
    } else {
      if (left.data.newMonth == -3) {
        data.queryPeriod = 2;
      }
      if (left.data.newMonth == -1) {
        data.queryPeriod = 0;
      }
      if (left.data.newMonth == -2) {
        data.queryPeriod = 1;
      }
      if (left.data.newMonth != -2 && left.data.newMonth != -1 && left.data.newMonth != -3) {
        data.queryPeriod = 1
        if (left.data.newMonth == 1) {
          data.month = 12
          data.year = left.data.year - 1
        } else {
          data.month = left.data.newMonth - 1
          data.year = left.data.year
        }
      }
    }
    axios.get(api.leadStats, data).then(res => {
      if (res.data.code == 200) {
        left.setData({
          leadStats: res.data.data
        })
        wx.hideLoading()
      } else {
        wx.showToast({
          title: res.data.msg,
          icon: 'none',
          duration: 2000//持续的时间
        })
      }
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
        month: -1,
        name: '本月',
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
      let time = year + "-" + mon;
      let times = {
        name: time,
        year: year,
        month: mon
      }
      dateOptions.push(times);
      dateOptions1.push(times)
      mon = mon - 1;
    }
    dateOptions.push({
      month: -2,
      name: '历史',
    },);
    dateOptions1.push({
      month: -2,
      name: '历史',
    },);
    this.setData({
      cloeList: dateOptions,
      cloeList1: dateOptions1
    });
  },
  bindPickerChange3: function (e) {
    let value = e.detail.value
    let cloeList = this.data.cloeList1
    let queryPeriod = value
    const choicename = cloeList[value].name
    const month = cloeList[value].month
    const year = cloeList[value].year
    this.setData({
      indexSel: e.detail.value,
      queryPeriod: queryPeriod,
      choiceIndex: queryPeriod,
      choicename: choicename,
      newMonth: month,
      year: year,
      timeTabIndex: -1
    })
    this.getnewLeadStats()
  },
  tagGroup() {//标签分类统计 
    let left = this
    let data = {
      queryPeriod: 1
    }
    axios.get(api.tagGroup, data).then(res => {
      if (res.data.code == 200) {
        left.setData({
          tagGroup: res.data.data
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
  bindPickerChange4: function (e) {
    let value = e.detail.value
    let userPage = this.data.userPage
    const userId = userPage[value].userId
    const index = e.currentTarget.dataset.index
    let nickname = userPage[value].name
    this.setData({
      userId: userId,
      choiceIndex1: index,
      nickname: nickname
    })
    this.getList()
  },
  getuserPage() {//分页查询销售员列表
    let left = this
    axios.get(api.salesOptions).then(res => {
      if (res.data.code == 200) {
        left.setData({
          userPage: res.data.data
        })
        wx.hideLoading()
      } else {
        wx.showToast({
          title: res.data.msg,
          icon: 'none',
          duration: 2000//持续的时间
        })
      }
    })
  },
  getList() {
    //底部触发
    // wx.showLoading({
    //   title: '加载中...',
    // })
    let left = this
    left.setData({
      toLoad: true
    })
    let type = "";

    switch (this.data.remindIndex) {
      case "0":
        type = "";
        break;
      case "1":
        type = true;
        break;
      case "2":
        type = false;
        break;
    }
    let data = {
      pageSize: left.data.pageSize,
      pageNum: left.data.pageNum,
      reminderStatus: type,
    }
    if (left.data.keyword) {
      data.name = left.data.keyword
    }
    if (left.data.timeCycle) {
      data.timeCycle = left.data.timeCycle
    }
    if (left.data.userId) {
      data.followerId = left.data.userId
    }
    if (left.data.intentLeve != '全部') {
      data.intentLeve = left.data.intentLeve
    }
    axios.get(api.myPage, data).then(res => {
      if (res.data.code == 200) {
        let data = res.data.rows
        let types = data.length == 10 ? 1 : 2;
        let dtnow;
        if (left.data.pageNum == 1) {
          dtnow = []
        } else {
          dtnow = left.data.myPageList
        }
        data.forEach(item => {
          item.check = false
        });
        this.setData({
          myPageList: dtnow.concat(data),
          types: types,
          toLoad: false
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
  bindPickerChange5: function (e) {
    let value = e.detail.value
    let downList = this.data.downList
    const timeCycle = downList[value].timeCycle
    const index = value
    this.setData({
      timeCycle: timeCycle,
      choiceIndex2: index
    })
    this.getList()
    this.getmyStats()
  },
  getmyStats() {//我的客户统计 
    let left = this
    let data = {

    }
    if (left.data.timeCycle) {
      data.timeCycle = left.data.timeCycle
    }
    axios.get(api.myStats, data).then(res => {
      if (res.data.code == 200) {
        left.setData({
          myStats: res.data.data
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
  //用户点击tab时调用
  titleClick(e) {
    let index = e.currentTarget.dataset.index
    let intentLeve = e.currentTarget.dataset.intentleve
    this.setData({
      //拿到当前索引并动态改变
      pageNum: 1,
      currentIndex: index,
      intentLeve: intentLeve,
    })
    this.getList()
  },
  popUpShow(e) {//查看客户备注
    const item = e.currentTarget.dataset.item
    const customerId = e.currentTarget.dataset.customerid
    wx.navigateTo({
      url: '/sub-pages/guest-capital-sub/clientDetails/clientDetails?customerId=' + customerId,
    })
  },
  mkList() {//毛客列表
    wx.navigateTo({
      url: '/sub-pages/guest-capital-sub/mkList/mkList?newMonth=' + this.data.newMonth + '&year=' + this.data.year,
    })
  },
  effective() {//有效
    wx.navigateTo({
      url: '/sub-pages/guest-capital-sub/effective/effective?newMonth=' + this.data.newMonth + '&year=' + this.data.year,
    })
  },
  reachtheStore() {//到店
    wx.navigateTo({
      url: '/sub-pages/guest-capital-sub/ddList/ddList?newMonth=' + this.data.newMonth + '&year=' + this.data.year,
    })
  },
  transaction() {//成交
    wx.navigateTo({
      url: '/sub-pages/guest-capital-sub/transaction/transaction?newMonth=' + this.data.newMonth + '&year=' + this.data.year,
    })
  },
  highSeas() {
    //客资录入
    wx.navigateTo({
      url: '/sub-pages/sales-section-sub/salesSection/addCustom/index',
    })
  },
  highSeas1() {
    //订单管理
    wx.navigateTo({
      url: '/sub-pages/sales-section-sub/salesSection/orderManage/index',
    })
  },
  bindPickerChange: function (e) {
    console.log("picker发送选择改变，携带值为", e.detail.value);
    this.setData({
      remindIndex: e.detail.value,
    });
    this.getList()
    this.getmyStats()
  },
  sendBack(e) {
    let left = this
    let customerId = e.currentTarget.dataset.id
    //退回公海
    wx.showModal({
      title: '提示',
      content: '是否确定退回公海?',
      success: function (res) {
        if (res.confirm) {
          // 用户点击确定后的逻辑处理
          left.getRefundSeas(customerId)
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
  onClick(e) {
    //写跟进
    let item = e.currentTarget.dataset.item;
    wx.navigateTo({
      url: `/sub-pages/sales-section-sub/salesSection/followUp/index?customerId=${item.customerId}&intentLeve=${item.intentLeve}&customerTagId=${item.customerTagId}`,
      events: { refresh: () => { this.setData({ pageNum: 1 }); this.getList(); } },
    });
  },
  onJumpClue(e) {
    let id = e.currentTarget.dataset.id;
    // 跳转详情页
    wx.navigateTo({
      url: "/sub-pages/sales-section-sub/salesSection/viewDetail/index?id=" + id,
    });
  },
  phoneCall(e) {
    let tel = e.currentTarget.dataset.tel;
    wx.makePhoneCall({
      phoneNumber: tel,
      success: function () {
        console.log("成功拨打电话");
      },
    });
  },
  onJumpChexk(e) {
    let data = e.currentTarget.dataset;
    let index = data.index;
    if (index == 1) {
      wx.requestSubscribeMessage({
        tmplIds: ['WRSJ6awVT1nZQINDmDgy2IyECMOFHpdqEi9NJNU0PnI'],
        success(res) {
        },
        fail(res) {
          console.log(res)
        }
      });
      wx.navigateTo({
        url: `/sub-pages/sales-section-sub/salesSection/remind/index?reminderId=${data.id}&customerId=${data.customerid}`,
      });
    } else {
      wx.navigateTo({
        url: "/sub-pages/sales-section-sub/salesSection/viewDetail/index?id=" + data.id,
      });
    }
  },
  bindInput(e) {
    let value = e.detail.value
    console.log(value);
    this.setData({
      keyword: value
    })
    this.getList()
  },
  inform() {//消息通知
    wx.navigateTo({
      url: '/sub-pages/guest-capital-sub/inform/inform',
    })
  },
  followup() {
    wx.navigateTo({
      url: '/pages/clientFollowups/index',
    })
  }
})