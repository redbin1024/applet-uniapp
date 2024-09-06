// pages/salesSection/index/index.js
Page({
  /**
   * 页面的初始数据
   */
  data: {
    bgColor: "",
    intentionList: [
      {
        title: "高意向",
        number: 111,
        id: 1,
      },
      {
        title: "中意向",
        number: 111,
        id: 2,
      },
      {
        title: "低意向",
        number: 1,
        id: 3,
      },
    ],
    problemList: [
      {
        title: "预算低",
        number: 123,
        id: 4,
      },
      {
        title: "距离远",
        number: 123,
        id: 5,
      },
      {
        title: "亲友意见不一致",
        number: 123,
        id: 6,
      },
      {
        title: "建立联系就不回",
        number: 123,
        id: 7,
      },
    ],
    tipsList: [
      {
        type: 0,
        // text:'客户王海宇已7天未跟进',
        name: "王海宇",
        day: 7,
        id: 8,
      },
      {
        type: 1,
        number: 1,
        id: 9,
      },
    ],
    sortIcon:
      "http://cdn.xiaodingdang1.com/2024/09/03/d6015f8d760644129eb2ef90270e0177.png", //升序
    clueList: [
      {
        type: 0, //0已跟进，1未
        name: "陆川云",
        phone: 12323123123,
        state: 0, //0已提醒，1 未
        store: 0, //0到店，1未，
        time: "2022-22",
        id: 1,
      },
      {
        type: 1, //0已跟进，1未
        name: "陆川云",
        phone: 12323123123,
        state: 1, //0已提醒，1 未
        store: 1, //0到店，1未，
        time: "2022-22",
        id: 2,
      },
    ],
    remindList: ["全部", "已开启", "未开启"],
    remindIndex: 0,
    tabList: [
      {
        id: 1,
        name: "高意向",
        number: 1,
      },
      {
        id: 2,
        name: "中意向",
        number: 1,
      },
      {
        id: 3,
        name: "低意向",
        number: 2,
      },
      {
        id: 4,
        name: "全部",
        number: 2,
      },
    ],
    tabActive: 1,
  },

  // "usingComponents": {
  //   "list": "pages/components/list"
  // }
  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {},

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
  onPageScroll: function (e) {
    if (e.scrollTop > 0) {
      this.setData({
        bgColor: "#ffffff",
      });
    } else if (e.scrollTop < 2) {
      this.setData({
        bgColor: "",
      });
    }
  },
  onLab(e){
    let id = e.currentTarget.dataset.id;
    this.setData({
      tabActive: id,
    });
  },
  onMoon(){
    
  },
  onJumpPerson(e) {
    let id = e.currentTarget.dataset.id;
    if (id == 1) {
      wx.navigateTo({
        url: "/pages/salesSection/person/index",
      });
    }
  },
  onJump(e) {
    let id = e.currentTarget.dataset.id;
    switch (id) {
      case 8:
      case 9:
        wx.navigateTo({
          url: "/pages/salesSection/message/index?id=" + id,
        });
        break;
    }
    console.log(id);
    // 跳转详情页
    // wx.navigateTo({
    // 	url: '/pages/invitationMake/Alice/Alice?src=' + src,
    // })
  },
  onJumpClue(e) {
    let id = e.currentTarget.dataset.id;
    console.log(id);
    // 跳转详情页
    // wx.navigateTo({
    // 	url: '/pages/invitationMake/Alice/Alice?src=' + src,
    // })
  },
  onClick(e) {
    //写跟进
    let id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: "/pages/salesSection/followUp/index?id=" + id,
    });
  },
  onAddCustom() {
    wx.navigateTo({
      url: "/pages/salesSection/addCustom/index",
    });
  },
  bindPickerChange: function (e) {
    console.log("picker发送选择改变，携带值为", e.detail.value);
    this.setData({
      remindIndex: e.detail.value,
    });
  },
  onJumpChexk(e) {
    let id = e.currentTarget.dataset.id;
    if (id == 1) {
      wx.navigateTo({
        url: "/pages/salesSection/remind/index",
      });
    } else {
      wx.navigateTo({
        url: "/pages/salesSection/viewDetail/index",
      });
    }
  },
});
