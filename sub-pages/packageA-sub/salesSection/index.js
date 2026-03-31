// packageA/sub-pages/sales-section-sub/salesSection/index.js
const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
let scrolling = false
Page({

  /**
   * 页面的初始数据
   */
  data: {
    isRoomSystem: false,
    isSalesRole: false,
    keyword: '',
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
    ],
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
    myStats: '',
    statusBarHeight: 0,
    navBarHeight: 44,
    // 排房版专用
    remindList: ['全部', '已提醒', '未提醒'],
    remindIndex: 0,
    searchName: '',
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    const sysInfo = wx.getSystemInfoSync();
    let navBarHeight = 44;
    try {
      const menuButtonInfo = wx.getMenuButtonBoundingClientRect();
      navBarHeight = menuButtonInfo.height + (menuButtonInfo.top - sysInfo.statusBarHeight) * 2;
    } catch (err) { }

    const isRoomSystem = wx.getStorageSync('isRoomSystem') || false;
    const roleCode = wx.getStorageSync('roleCode');
    const isSalesRole = roleCode === 'SALES' || roleCode === 'SALES_MANAGER';

    this.setData({
      statusBarHeight: sysInfo.statusBarHeight,
      navBarHeight: navBarHeight,
      isRoomSystem: isRoomSystem,
      isSalesRole: isSalesRole,
    });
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
   * 仅刷新统计数据；列表刷新通过 EventChannel 精准触发
   */
  onShow() {
    this.getmyStats();
    this.getnewLeadStats();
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
    this.getnewLeadStats()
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
    let left = this
    left.setData({
      toLoad: true
    })
    let data = {
      pageSize: left.data.pageSize,
      pageNum: left.data.pageNum,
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
    // SALES 角色专用参数
    if (left.data.isSalesRole) {
      if (left.data.keyword) {
        data.name = left.data.keyword
      }
      let type = "";
      switch (String(left.data.remindIndex)) {
        case "0": type = ""; break;
        case "1": type = true; break;
        case "2": type = false; break;
      }
      if (type !== "") {
        data.reminderStatus = type;
      }
    }
    // SALES 角色用 myPage，其他用 allPage
    let apiUrl = left.data.isSalesRole ? api.myPage : api.allPage;
    axios.get(apiUrl, data).then(res => {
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
      url: '/sub-pages/guest-capital-sub/newGuestCapital/clientDetails/clientDetails?customerId=' + customerId,
    })
  },
  mkList() {//毛客列表
    wx.navigateTo({
      url: '/sub-pages/guest-capital-sub/newGuestCapital/mkList/mkList?newMonth=' + this.data.newMonth + '&year=' + this.data.year,
    })
  },
  effective() {//有效
    wx.navigateTo({
      url: '/sub-pages/guest-capital-sub/newGuestCapital/effective/effective?newMonth=' + this.data.newMonth + '&year=' + this.data.year,
    })
  },
  reachtheStore() {//到店
    wx.navigateTo({
      url: '/sub-pages/guest-capital-sub/newGuestCapital/ddList/ddList?newMonth=' + this.data.newMonth + '&year=' + this.data.year,
    })
  },
  transaction() {//成交
    wx.navigateTo({
      url: '/sub-pages/guest-capital-sub/newGuestCapital/transaction/transaction?newMonth=' + this.data.newMonth + '&year=' + this.data.year,
    })
  },
  highSeas() {
    if (this.data.isSalesRole || this.data.isRoomSystem) {
      // 客资录入：通过 EventChannel 监听录入成功事件，精准刷新列表
      wx.navigateTo({
        url: '/sub-pages/sales-section-sub/salesSection/addCustom/index',
        events: {
          // 录入成功后子页面会 emit 此事件
          refresh: () => {
            this.setData({ pageNum: 1 });
            this.getList();
          }
        },
      });
    } else {
      // 客户公海
      wx.navigateTo({
        url: '/pages/clientList/list/list',
      });
    }
  },
  highSeas1() {
    if (this.data.isSalesRole || this.data.isRoomSystem) {
      // 订单管理
      wx.navigateTo({
        url: '/sub-pages/sales-section-sub/salesSection/orderManage/index',
      })
    } else {
      // 订单查看
      wx.navigateTo({
        url: '/sub-pages/guest-capital-sub/newGuestCapital/signContract/signContract',
      })
    }
  },
  inform() {//消息通知
    wx.navigateTo({
      url: '/sub-pages/guest-capital-sub/newGuestCapital/inform/inform',
    })
  },
  followup() {
    if (this.data.isSalesRole) {
      wx.navigateTo({
        url: '/pages/clientFollowups/index',
      })
    } else {
      wx.navigateTo({
        url: '/pages/clientFollowup/index',
      })
    }
  },
  tag(e) {
    //标签分类
    let name = e.currentTarget.dataset.name
    let num = e.currentTarget.dataset.num
    let id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: '/pages/classifyTag/index?name=' + name + '&num=' + num + '&id=' + id,
    })
  },
  archived() {
    wx.navigateTo({
      url: '/sub-pages/packageA-sub/customerArchive/index',
    })
  },
  // ========== 排房版专用方法 ==========
  onItemTap(e) {
    // 统一入口，所有角色都跳转 clientDetails（内部按角色区分操作按钮）
    const id = e.currentTarget.dataset.id || e.currentTarget.dataset.customerid;
    if (this.data.isSalesRole) {
      wx.navigateTo({
        url: '/sub-pages/sales-section-sub/salesSection/viewDetail/index?id=' + id,
      });
    } else {
      wx.navigateTo({
        url: '/sub-pages/guest-capital-sub/newGuestCapital/clientDetails/clientDetails?customerId=' + id,
      });
    }
  },
  onJumpClue(e) {
    // 排房版：跳转到客户线索详情
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: '/sub-pages/guest-capital-sub/newGuestCapital/clientDetails/clientDetails?customerId=' + id,
    })
  },
  sendBack(e) {
    // 退回公海
    const id = e.currentTarget.dataset.id;
    wx.showModal({
      title: '提示',
      content: '确认退回公海？',
      success: (res) => {
        if (res.confirm) {
          const axios = require('../../../utils/request.js').default;
          const api = require('../../../config/api.js');
          axios.post(api.sendBack, { customerId: id }).then(res => {
            if (res.data.code == 200) {
              wx.showToast({ title: '已退回公海', icon: 'success' });
              this.setData({ pageNum: 1 });
              this.getList();
            } else {
              wx.showToast({ title: res.data.msg, icon: 'none' });
            }
          });
        }
      }
    });
  },
  onJumpChexk(e) {
    // 跳转提醒/查看
    const index = e.currentTarget.dataset.index;
    const id = e.currentTarget.dataset.id;
    const customerId = e.currentTarget.dataset.customerid;
    if (index == 1) {
      if (this.data.isSalesRole) {
        wx.requestSubscribeMessage({
          tmplIds: [wx.getStorageSync('tmplIds') || 'WRSJ6awVT1nZQINDmDgy2IyECMOFHpdqEi9NJNU0PnI'],
          success() { },
          fail(res) { console.log(res) }
        });
        wx.navigateTo({
          url: `/sub-pages/sales-section-sub/salesSection/remind/index?reminderId=${id}&customerId=${customerId}`,
        });
      } else {
        wx.navigateTo({
          url: '/sub-pages/guest-capital-sub/newGuestCapital/remind/remind?reminderId=' + id + '&customerId=' + customerId,
        });
      }
    } else if (index == 2) {
      wx.navigateTo({
        url: '/sub-pages/guest-capital-sub/newGuestCapital/clientDetails/clientDetails?customerId=' + id,
      });
    }
  },
  onClick(e) {
    // 写跟进
    const item = e.currentTarget.dataset.item;
    wx.navigateTo({
      url: `/sub-pages/sales-section-sub/salesSection/followUp/index?customerId=${item.customerId}&intentLeve=${item.intentLeve}&customerTagId=${item.customerTagId}`,
    });
  },
  phoneCall(e) {
    // 拨打电话
    const tel = e.currentTarget.dataset.tel;
    wx.makePhoneCall({ phoneNumber: tel });
  },
  bindInput(e) {
    // 搜索输入
    const name = e.detail.value;
    this.setData({ searchName: name, keyword: name, pageNum: 1 });
    this.getList();
  },
  bindPickerChange(e) {
    // 提醒状态筛选
    const index = e.detail.value;
    this.setData({ remindIndex: index, pageNum: 1 });
    this.getList();
    this.getmyStats();
  },
})