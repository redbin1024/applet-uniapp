const axios = require("../../../utils/request.js").default;
const api = require("../../../config/api.js");
// import * as echarts from "../components/ec-canvas/echarts";
// function combo(canvas, width, height) {
//   const chart = echarts.init(canvas, null, {
//     width: width,
//     height: height,
//   });
//   canvas.setChart(chart);

//   var option = {
//     xAxis: {
//       type: "category",
//       data: ["毛客", "有效", "到店", "成交"],
//     },
//     yAxis: {
//       type: "value",
//     },
//     series: [
//       {
//         data: [15, 12, 15, 12, 14],
//         type: "bar",
//         itemStyle: {
//           color: new echarts.graphic.LinearGradient(
//             0,
//             0,
//             0,
//             1, // 渐变方向：从上到下
//             [
//               { offset: 0, color: "#0050FF" },
//               { offset: 0.5, color: "#66DEFE" },
//               { offset: 1, color: "#66DEFE" },
//             ]
//           ),
//         },
//       },
//     ],
//   };
//   chart.setOption(option);
//   return chart;
// }
Page({
  /**
   * 页面的初始数据
   */
  data: {
    // ec: {
    //   onInit: combo,
    // },

    month: "",
    choicename: "本月",
    cluEpullDownShow: false,
    bgColor: "",
    queryPeriod: 0,
    leadStats: "",
    mooonList: [
      { title: "本月", value: "month" },
      { title: "本周", value: "week" },
      { title: "当天", value: "day" },
    ],
    cloeList: [
      {
        month: -1,
        name: "本月",
      },
      {
        month: -2,
        name: "历史",
      },
      {
        month: 11,
        name: "12月",
      },
      {
        month: 10,
        name: "11月",
      },
      {
        month: 9,
        name: "10月",
      },
      {
        month: 8,
        name: "9月",
      },
      {
        month: 7,
        name: "8月",
      },
      {
        month: 6,
        name: "7月",
      },
      {
        month: 5,
        name: "6月",
      },
      {
        month: 4,
        name: "5月",
      },
      {
        month: 3,
        name: "4月",
      },
      {
        month: 2,
        name: "3月",
      },
      {
        month: 1,
        name: "2月",
      },
      {
        month: 0,
        name: "1月",
      },
    ],
    moonIndex: 0,
    intentionList: [
      {
        title: "高意向",
        number: 0,
        id: 1,
      },
      {
        title: "中意向",
        number: 0,
        id: 2,
      },
      {
        title: "低意向",
        number: 0,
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
    tipsList: [],
    // sortIcon:
    //   "http://cdn.xiaodingdang1.com/2024/09/03/d6015f8d760644129eb2ef90270e0177.png", //升序
    //   sortIcon:true,
    types: "",
    clueList: [],
    remindList: ["全部", "已开启", "未开启"],
    remindIndex: 0,
    tabList: [
      {
        id: 0,
        name: "高意向",
        number: 0,
      },
      {
        id: 1,
        name: "中意向",
        number: 0,
      },
      {
        id: 2,
        name: "低意向",
        number: 0,
      },
      {
        id: 3,
        name: "全部",
        number: 0,
      },
    ],
    intentLeve: 0,
    pageSize: 10,
    pageNum: 1,
    orderByType: 1, // 1=时间降序；2=时间升序；
    choiceIndex: -1,
  },

  // "usingComponents": {
  //   "list": "pages/components/list"
  // }
  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    // this.getPageList();
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {},

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    this.getPageList();
    this.getMyStats(true);
    this.getNotification();
    this.getleadStats();
  },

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
  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom() {
    if (this.data.types == 1) {
      this.setData({
        pageNum: this.data.pageNum + 1,
      });
      this.getPageList();
    }
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {},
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
  cluEconfirm() {
    this.getleadStats();
    this.setData({
      cluEpullDownShow: !this.data.cluEpullDownShow,
      choiceIndex: -1,
    });
  },
  getleadStats() {
    //客户线索统计
    let left = this;
    console.log(this.data.month);
    let data = {};
    if (left.data.month == -1) {
      data.queryPeriod = 0;
    }
    if (left.data.month == -2) {
      data.queryPeriod = 1;
    }
    if (left.data.month != -2 && left.data.month != -1) {
      data.queryPeriod = 1;
      data.month = left.data.month;
    }
    axios.get(api.leadStats, data).then((res) => {
      if (res.data.code == 200) {
        left.setData({
          leadStats: res.data.data,
        });
        wx.hideLoading();
      } else {
        wx.showToast({
          title: res.data.msg,
          icon: "none",
          duration: 2000, //持续的时间
        });
      }
    });
  },
  bindMoonChange(e) {
    console.log("picker发送选择改变，携带值为", e.detail.value);
    this.setData({
      moonIndex: e.detail.value,
    });

    this.getMyStats(false);
    this.getPageList();
  },
  onLab(e) {
    let id = e.currentTarget.dataset.id;
    console.log(id);
    this.setData({
      intentLeve: id,
    });
    this.getPageList();
  },

  onJumpPerson(e) {
    let id = e.currentTarget.dataset.id;
    if (id == 1) {
      wx.redirectTo({
        url: "/pages/salesSection/person/index",
      });
    }
  },
  cluEchoice(e) {
    const queryPeriod = e.currentTarget.dataset.index;
    const choicename = e.currentTarget.dataset.choicename;
    const month = e.currentTarget.dataset.month;
    this.setData({
      queryPeriod: queryPeriod,
      choiceIndex: queryPeriod,
      choicename: choicename,
      month: month,
    });
  },
  onJump(e) {
    let id = e.currentTarget.dataset.id;
    // switch (id) {
    //   case 8:
    //   case 9:
    wx.navigateTo({
      url: "/pages/salesSection/message/index",
    });
    // break;
    // }
    // console.log(id);
    // 跳转详情页
    // wx.navigateTo({
    // 	url: '/pages/invitationMake/Alice/Alice?src=' + src,
    // })
  },
  onJumpClue(e) {
    let id = e.currentTarget.dataset.id;
    // 跳转详情页
    wx.navigateTo({
      url: "/pages/salesSection/viewDetail/index?id=" + id,
    });
  },
  onClick(e) {
    //写跟进
    let item = e.currentTarget.dataset.item;
    wx.navigateTo({
      url: `/pages/salesSection/followUp/index?customerId=${item.customerId}&intentLeve=${item.intentLeve}&customerTagId=${item.customerTagId}`,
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

    this.getMyStats(false);
    this.getPageList();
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
        url: `/pages/salesSection/remind/index?reminderId=${data.id}&customerId=${data.customerid}`,
      });
    } else {
      wx.navigateTo({
        url: "/pages/salesSection/viewDetail/index?id=" + data.id,
      });
    }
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
  getPageList() {
    let _this = this;
    let leve =
      _this.data.tabList[this.data.intentLeve].name !== "全部"
        ? _this.data.tabList[this.data.intentLeve].name
        : "";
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
      pageSize: _this.data.pageSize,
      pageNum: _this.data.pageNum,
      reminderStatus: type,
      // orderByType: _this.data.orderByType,
      timeCycle: this.data.mooonList[this.data.moonIndex].value,
      intentLeve: leve,
    };
    axios.get(api.myPage, data).then((res) => {
      if (res.data.code == 200) {
        let data = res.data.rows;
        let types = data.length == 10 ? 1 : 2;
        let dtnow;
        if (_this.data.pageNum == 1) {
          dtnow = [];
        } else {
          dtnow = _this.data.clueList;
        }

        _this.setData({
          clueList: dtnow.concat(data),
          types: types,
        });
      } else {
        wx.showToast({
          title: res.data.msg,
          icon: "none",
          duration: 2000, //持续的时间
        });
      }
    });
  },
  cluEpullDown() {
    this.setData({
      cluEpullDownShow: !this.data.cluEpullDownShow,
      choicename: "本月",
    });
  },
  getMyStats(isLab) {
    let dataLab;
    if (!isLab) {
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
      dataLab = {
        reminderStatus: type,
        timeCycle: this.data.mooonList[this.data.moonIndex].value,
      };
    } else {
      dataLab = {};
    }

    axios.get(api.myStats, dataLab).then((res) => {
      if (res.data.code == 200) {
        let data = res.data.data;
        if (isLab) {
          this.setData({
            "intentionList[0].number": data.highIntent,
            "intentionList[1].number": data.mediumIntent,
            "intentionList[2].number": data.lowIntent,
          });
        }
        this.setData({
          "tabList[0].number": data.highIntent,
          "tabList[1].number": data.mediumIntent,
          "tabList[2].number": data.lowIntent,
          "tabList[3].number":
            data.highIntent + data.mediumIntent + data.lowIntent,
        });
      }
    });
  },
  getNotification() {
    axios.get(api.notification, { type: "DELAYED" }).then((res) => {
      if (res.data.code == 200) {
        let data = res.data;
        this.setData({
          tipsList: data.data,
        });
        // console.log(data.data);
      }
    });
  },
      mkList(){//毛客列表
           wx.navigateTo({
             url: '/pages/newGuestCapital/mkList/mkList',
           })
        },
        effective(){//有效
      wx.navigateTo({
        url: '/pages/newGuestCapital/effective/effective',
      })
        },
        transaction(){//成交
    wx.navigateTo({
      url: '/pages/newGuestCapital/transaction/transaction',
    })
        }
});
