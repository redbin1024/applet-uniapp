const axios = require('../../../../utils/request.js').default;
const api = require('../../../../config/api.js');
const App = getApp();
Page({
  /**
   * 页面的初始数据
   */
  data: {
    tel:'',
    pageList: [],
    actualPaymentType: 0,
    priceList: [
      { title: "交定金", id: 0 },
      { title: "交合同金", id: 1 },
    ],
    roomList: [],
    suitesList: [],
    paymentAmount: "",
    //个人中心的签约管理不显示
    priceShow: true,

    customerId: 0,
    id: 0,
    visibility: false,
    tapId: "",
    amount: "",
    capsuleTop: "",
    capsuleHeight: "",
    navbarHeight: "",
    detail: {
      mealId: "",
      roomIndex: "",
      suiteIndex: "",
      // contractNotes: "",
      // contractSignDate: "",
      // serviceStartDate: "",
      // serviceEndDate: "",
      // paymentAmount: "",
      // serviceStartDate: "",
      // contractDays: "",
    },
  },

  /**
   * 生命周期函数--监听页面加载
   */
  async onLoad(options) {
    this.setData({
      priceShow: !options.person,
      customerId: options.customerId,
      id: options.id,
      tapId: options.tapId ? options.tapId : "",
      'detail.tel':options.tel?options.tel:''
    });

    // if (options.id) {
    // await this.getDeail({ customerContractId: options.id });

    // }
    this.getPageList();
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {},

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    this.setData({
      capsuleTop: App.globalData.capsule.top,
      capsuleHeight: App.globalData.capsule.height,
      navbarHeight:
        (App.globalData.capsule.top - App.globalData.system.statusBarHeight) *
          2 +
        App.globalData.capsule.height +
        App.globalData.system.statusBarHeight,
    });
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
  onReachBottom() {},

  /**
   * 用户点击右上角分享
   */
  bindSuiteChange(e) {
    this.setData({
      "detail.suiteIndex": e.detail.value,
    });
  },
  onShareAppMessage() {},
  formSubmit(e) {
    console.log("form发生了submit事件，携带数据为：", this.data.detail.suiteIndex,e.detail.value);

    if (this.data.tapId == "") {
      if (!e.detail.value.tel) {
        wx.showToast({
          title: `请填写联系方式`,
          icon: "none",
          duration: 2000,
        });
        return
      }
      if (!this.data.detail.mealId || this.data.detail.mealId==-1) {
        wx.showToast({
          title: `请选择套餐`,
          icon: "none",
          duration: 2000,
        });
        return
      }
      if (!this.data.detail.suiteIndex || this.data.detail.suiteIndex==-1) {
        wx.showToast({
          title: `请选择签约房号，若无数据请退出补充`,
          icon: "none",
          duration: 2000,
        });
        return
      }
      if (!e.detail.value.serviceStartDate) {
        wx.showToast({
          title: `请选择服务开始时间`,
          icon: "none",
          duration: 2000,
        });
        return
      }
      
      if (!e.detail.value.serviceEndDate) {
        wx.showToast({
          title: `请选择服务结束时间`,
          icon: "none",
          duration: 2000,
        });
        return
      }

      // 签约
      let param = {
        ...e.detail.value,
        actualPaymentType: this.data.actualPaymentType,
        contractDays: e.detail.value.contractDays,
        customerId: this.data.customerId,
        mealId: this.data.detail.mealId
          ? this.data.pageList[this.data.detail.mealId].packageId
          : "",
        roomId: this.data.detail.suiteIndex
          ? this.data.suitesList[this.data.detail.suiteIndex].roomId
          : "",
      };
     
      
    
      axios.post(api.contract, param).then((res) => {
        if (res.data.code == 200) {
          wx.showToast({
            title: "签约成功",
            icon: "success",
            duration: 2000,
          });
          setTimeout(() => {
            wx.navigateBack({
              delta: 1,
            });
          }, 500);
        } else {
          wx.showToast({
            title: `${res.data.msg}`,
            icon: "none",
            duration: 2000,
          });
        }
      });
    } else {
      this.setData({
        visibility: true,
      });
    }
  },
  bindinput(e) {
    this.setData({
      amount: e.detail.value,
    });
  },
  onPopCancel() {
    this.setData({
      visibility: false,
    });
  },
  onCloseInput() {
    this.setData({
      amount: "",
    });
  },
  onPopSubmit() {
    // 确认到店
    if (this.data.tapId == 1) {
      axios
        .get(api.confirmArrivedAtStore, { customerId: this.data.customerId })
        .then((res) => {
          if (res.data.code == 200) {
            wx.showToast({
              title: "操作成功",
              icon: "success",
              duration: 2000,
            });

            wx.navigateBack({
              delta: 1,
            });
          } else {
            wx.showToast({
              title: `${res.data.msg}`,
              icon: "none",
              duration: 2000,
            });
          }
        });
    } else {
      // 收取合同金
      let param = {
        customerContractId: this.data.id,
        amount: this.data.amount,
      };
      axios.post(api.collectContractPayment, param).then((res) => {
        if (res.data.code == 200) {
          wx.showToast({
            title: "操作成功",
            icon: "success",
            duration: 2000,
          });

          wx.navigateBack({
            delta: 1,
          });
        } else {
          wx.showToast({
            title: `${res.data.msg}`,
            icon: "none",
            duration: 2000,
          });
        }
      });
    }
    this.onPopCancel();
  },
  getDeail(data) {
    axios.get(api.contractDetail, data).then((res) => {
      if (res.data.code == 200) {
        this.setData({
          detail: res.data.data,
        });
      }
    });
  },
  onClick(e) {
    let id = e.currentTarget.dataset.id;
    this.setData({
      actualPaymentType: id,
    });
  },
  bindMonChange(e) {
    this.setData({
      "detail.momBirthday": e.detail.value,
    });
  },
  getPageList() {
    let data = {
      pageSize: 100,
      pageNum: 1,
    };
    axios.get(api.packageList, data).then((res) => {
      if (res.data.code == 200) {
        let data = res.data.data;
        let param = {
          ...this.data.detail,
          mealId: data.findIndex(
            (item) => item.packageId == this.data.detail.mealId
          ),
        };
        this.setData({
          pageList: data,
          detail: param,
        });
        console.log(this.data.detail, 2);
        if (param.mealId !== -1) {
          this.getSuitesList();
        }
      }
    });

    // axios.get(api.roomList).then((res) => {
    //   if (res.data.code == 200) {
    //     let data = res.data.data;
    //     let param = {
    //       ...this.data.detail,
    //       roomIndex: data.findIndex(
    //         (item) => item.suiteId == this.data.detail.contractSuiteId
    //       ),
    //     };
    //     this.setData({
    //       roomList: data,
    //       detail: param,
    //     });
    //     console.log(data);
    //   }
    // });
  },
  bindPickerChange(e) {
    console.log("picker发送选择改变，携带值为", e.detail.value);
    this.setData({
      "detail.mealId": e.detail.value,
      "detail.suiteIndex": "",
    });
    this.getSuitesList();
  },
  getSuitesList() {
    axios
      .get(api.suitesList, {
        suitesId: this.data.pageList[this.data.detail.mealId].suiteId,
      })
      .then((res) => {
        if (res.data.code == 200) {
          let data = res.data.data;
          if (data.length == 0) {
            this.setData({
              suitesList: [{ roomNumber: "暂无数据", roomId: "-1" }],
            });
          } else {
            this.setData({
              suitesList: data,
              "detail.suiteIndex": data.findIndex(
                (item) => item.roomId == this.data.detail.roomId
              ),
            });
          }
        }
      });
  },
  inputPrice(e) {
    let number1 = parseFloat(e.detail.value);
    let number2 = parseFloat(
      this.data.pageList[this.data.detail.mealId].packagePrice
    );
    this.setData({
      paymentAmount: e.detail.value,
    });
    // if (number1 < number2) {
    //   this.setData({
    //     paymentAmount: e.detail.value,
    //   });
    // } else {
    //   wx.showToast({
    //     title: `实收金额不能比套餐价格高`,
    //     icon: "none",
    //     duration: 2000,
    //   });
    //   this.setData({
    //     paymentAmount: "",
    //   });
    // }
  },
  inputPrice1(e){
    this.setData({
      'detail.otherAmount': e.detail.value,
    });
  },
  bindDateChange(e) {
    this.setData({
      "detail.contractSignDate": e.detail.value,
    });
  },
  bindRoomChange(e) {
    console.log("picker发送选择改变，携带值为", e.detail.value);

    this.setData({
      "detail.roomIndex": e.detail.value,
    });
  },
  bindDays(e) {
    let data;
    if (
      !this.data.detail.serviceStartDate &&
      !this.data.detail.serviceEndDate
    ) {
      wx.showToast({
        title: `请输入服务开始或结束时间`,
        icon: "none",
        duration: 2000,
      });
      this.setData({
        "detail.contractDays": "",
      });
      return;
    }
    // if (!this.data.detail.serviceStartDate) {
    //   wx.showToast({
    //     title: `请输入服务开始时间`,
    //     icon: "none",
    //     duration: 2000,
    //   });
    //   this.setData({
    //     "detail.contractDays": '',
    //   });
    //   return
    // }
    if (this.data.detail.serviceStartDate) {
      data = this.addDaysToDate(
        this.data.detail.serviceStartDate,
        e.detail.value,
        true
      );
      this.setData({
        "detail.serviceEndDate": data,
      });
    } else if (this.data.detail.serviceEndDate) {
      data = this.addDaysToDate(
        this.data.detail.serviceEndDate,
        e.detail.value,
        false
      );
      this.setData({
        "detail.serviceStartDate": data,
      });
    }
  },
  bindEndChange(e) {
    this.setData({
      "detail.serviceEndDate": e.detail.value,
    });
    if (this.data.detail.serviceStartDate !== "") {
      this.setData({
        "detail.contractDays": this.getDaysBetween(
          this.data.detail.serviceStartDate,
          e.detail.value
        ),
      });
    }
  },
  bindStartChange(e) {
    this.setData({
      "detail.serviceStartDate": e.detail.value,
    });
    if (this.data.detail.serviceStartDate !== "") {
      this.setData({
        "detail.contractDays": this.getDaysBetween(
          e.detail.value,
          this.data.detail.serviceEndDate
        ),
      });
    }
  },
  /**
   * 计算两个日期之间的天数
   *  date1  开始日期 yyyy-MM-dd
   *  date2  结束日期 yyyy-MM-dd
   *  如果日期相同 返回一天 开始日期大于结束日期，返回0
   */
  getDaysBetween(date1, date2) {
    var startDate = Date.parse(date1);
    var endDate = Date.parse(date2);
    if (startDate > endDate) {
      wx.showToast({
        title: `请重新选择，开始日期应小于结束日期`,
        icon: "none",
        duration: 2000,
      });
      return 0;
    }
    if (startDate == endDate) {
      return 1;
    }
    var days = (endDate - startDate) / (1 * 24 * 60 * 60 * 1000);
    return days;
  },
  addDaysToDate(date, days, isStart = true) {
    var result = new Date(date); // 复制原始日期
    if (isStart) {
      result.setDate(result.getDate() + Number(days)); // 添加天数
    } else {
      result.setDate(result.getDate() - Number(days)); // 减天数
    }

    return this.formatCSTDate(result); // 返回结果日期
  },

  formatCSTDate(date) {
    function padZero(num) {
      return num < 10 ? "0" + num : num;
    }

    var year = date.getFullYear();
    var month = date.getMonth() + 1;
    var day = date.getDate();

    return year + "-" + padZero(month) + "-" + padZero(day);
  },

  onPopCancel() {
    this.setData({
      visibility: false,
    });
  },
});
