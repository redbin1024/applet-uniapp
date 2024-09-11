// pages/newGuestCapital/room/room.js
Page({
  /**
   * 页面的初始数据
   */
  data: {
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
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {},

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
    console.log(e);
    let index = e.currentTarget.dataset.index;
    this.setData({
      tabIndex: index,
    });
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
    this.setData({
      typeName: name,
      choiceIndex: index,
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
    let data = [
      {
        floor: 1,
        kx: 1,
        bl: 1,
        drz: 2,
        rz: 1,
        list: [
          {
            fh: 1001,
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
    ];
    this.setData({
      listData: data,
    });
  },
});
