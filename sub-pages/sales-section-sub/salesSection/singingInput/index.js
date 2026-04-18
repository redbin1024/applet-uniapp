const axios = require('../../../../utils/request.js').default;
const api = require('../../../../config/api.js');
const App = getApp();
Page({
  /**
   * 页面的初始数据
   */
  data: {
    tel: '',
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
    },

    // ===== 拼房相关 =====
    roomMode: 'single',          // 'single' | 'multi'
    roomAssignments: [],         // RoomAssignmentBO[]
    assignmentSuiteIndexes: [],  // 各阶段 picker 下标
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
      'detail.tel': options.tel ? options.tel : ''
    });

    // if (options.id) {
    // await this.getDeail({ customerContractId: options.id });

    // }
    this.getPageList();
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() { },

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
  bindSuiteChange(e) {
    this.setData({
      "detail.suiteIndex": e.detail.value,
    });
  },
  onShareAppMessage() { },

  // ========== 模式切换 ==========
  switchRoomMode(e) {
    const mode = e.currentTarget.dataset.mode;
    if (mode === this.data.roomMode) return;
    if (mode === 'multi') {
      const suiteIdx = this.data.detail.suiteIndex;
      const suite = suiteIdx !== '' && suiteIdx !== -1 ? this.data.suitesList[suiteIdx] : null;
      const firstAssignment = {
        roomId: suite ? suite.roomId : '',
        roomNumber: suite ? suite.roomNumber : '',
        startDate: this.data.detail.serviceStartDate || '',
        endDate: '',
        sortOrder: 1,
      };
      this.setData({
        roomMode: 'multi',
        roomAssignments: suite ? [firstAssignment] : [],
        assignmentSuiteIndexes: suite ? [suiteIdx] : [],
      });
    } else {
      this.setData({
        roomMode: 'single',
        roomAssignments: [],
        assignmentSuiteIndexes: [],
      });
    }
  },

  // ========== 拼房：添加阶段 ==========
  addRoomAssignment() {
    const assignments = this.data.roomAssignments;
    const last = assignments[assignments.length - 1];
    const newItem = {
      roomId: '',
      roomNumber: '',
      startDate: last ? last.endDate : (this.data.detail.serviceStartDate || ''),
      endDate: '',
      sortOrder: assignments.length + 1,
    };
    this.setData({
      roomAssignments: [...assignments, newItem],
      assignmentSuiteIndexes: [...this.data.assignmentSuiteIndexes, ''],
    });
  },

  // ========== 拼房：删除阶段 ==========
  removeRoomAssignment(e) {
    const idx = e.currentTarget.dataset.index;
    const assignments = [...this.data.roomAssignments];
    const indexes = [...this.data.assignmentSuiteIndexes];
    assignments.splice(idx, 1);
    indexes.splice(idx, 1);
    assignments.forEach((item, i) => { item.sortOrder = i + 1; });
    this.setData({ roomAssignments: assignments, assignmentSuiteIndexes: indexes });
  },

  // ========== 拼房：选房 ==========
  bindAssignmentRoomChange(e) {
    const idx = e.currentTarget.dataset.index;
    const val = e.detail.value;
    const suite = this.data.suitesList[val];
    const assignments = [...this.data.roomAssignments];
    const indexes = [...this.data.assignmentSuiteIndexes];
    assignments[idx].roomId = suite.roomId;
    assignments[idx].roomNumber = suite.roomNumber;
    indexes[idx] = val;
    this.setData({ roomAssignments: assignments, assignmentSuiteIndexes: indexes });
  },

  // ========== 拼房：开始日期 ==========
  bindAssignmentStartChange(e) {
    const idx = e.currentTarget.dataset.index;
    const val = e.detail.value;
    const assignments = [...this.data.roomAssignments];
    assignments[idx].startDate = val;
    if (idx === 0) this.setData({ 'detail.serviceStartDate': val });
    this.setData({ roomAssignments: assignments });
    // 自动计算天数
    this._recalcDays(assignments);
  },

  // ========== 拼房：结束日期（联动下一阶段） ==========
  bindAssignmentEndChange(e) {
    const idx = e.currentTarget.dataset.index;
    const val = e.detail.value;
    const assignments = [...this.data.roomAssignments];
    assignments[idx].endDate = val;
    if (idx < assignments.length - 1) assignments[idx + 1].startDate = val;
    if (idx === assignments.length - 1) this.setData({ 'detail.serviceEndDate': val });
    this.setData({ roomAssignments: assignments });
    // 自动计算天数
    this._recalcDays(assignments);
  },

  // ===== 拼房天数计算辅助方法 =====
  _recalcDays(assignments) {
    const first = assignments[0];
    const last = assignments[assignments.length - 1];
    if (first && first.startDate && last && last.endDate) {
      const days = this.getDaysBetween(first.startDate, last.endDate);
      if (days > 0) {
        this.setData({ 'detail.contractDays': days });
      }
    }
  },

  // ========== 拼房校验 ==========
  validateMultiRoom() {
    const assignments = this.data.roomAssignments;
    if (assignments.length < 2) {
      wx.showToast({ title: '拼房模式至少需要两个房间阶段', icon: 'none', duration: 2000 });
      return false;
    }
    for (let i = 0; i < assignments.length; i++) {
      const a = assignments[i];
      if (!a.roomId) { wx.showToast({ title: `第${i + 1}阶段请选择房间`, icon: 'none', duration: 2000 }); return false; }
      if (!a.startDate || !a.endDate) { wx.showToast({ title: `第${i + 1}阶段请完善时间`, icon: 'none', duration: 2000 }); return false; }
      if (a.startDate >= a.endDate) { wx.showToast({ title: `第${i + 1}阶段结束须晚于开始`, icon: 'none', duration: 2000 }); return false; }
      if (i < assignments.length - 1 && a.endDate !== assignments[i + 1].startDate) {
        wx.showToast({ title: `第${i + 1}阶段结束须与第${i + 2}阶段开始衔接`, icon: 'none', duration: 2500 });
        return false;
      }
    }
    return true;
  },
  formSubmit(e) {
    console.log('form发生了submit事件，携带数据为：', this.data.detail.suiteIndex, e.detail.value);
    const isMulti = this.data.roomMode === 'multi';

    if (this.data.tapId == '') {
      if (!e.detail.value.tel) {
        wx.showToast({ title: '请填写联系方式', icon: 'none', duration: 2000 }); return;
      }
      if (!this.data.detail.mealId || this.data.detail.mealId == -1) {
        wx.showToast({ title: '请选择套餐', icon: 'none', duration: 2000 }); return;
      }
      // 房间校验
      if (isMulti) {
        if (!this.validateMultiRoom()) return;
      } else {
        if (!this.data.detail.suiteIndex && this.data.detail.suiteIndex !== 0 || this.data.detail.suiteIndex == -1) {
          wx.showToast({ title: '请选择签约房号，若无数据请退出补充', icon: 'none', duration: 2000 }); return;
        }
      }
      if (!e.detail.value.serviceStartDate) {
        wx.showToast({ title: '请选择服务开始时间', icon: 'none', duration: 2000 }); return;
      }
      if (!e.detail.value.serviceEndDate) {
        wx.showToast({ title: '请选择服务结束时间', icon: 'none', duration: 2000 }); return;
      }

      let param = {
        ...e.detail.value,
        actualPaymentType: this.data.actualPaymentType,
        contractDays: e.detail.value.contractDays,
        customerId: this.data.customerId,
        mealId: this.data.detail.mealId
          ? this.data.pageList[this.data.detail.mealId].packageId
          : '',
      };

      if (isMulti) {
        param.roomAssignments = this.data.roomAssignments.map((a, i) => ({
          roomId: a.roomId,
          startDate: a.startDate,
          endDate: a.endDate,
          sortOrder: i + 1,
        }));
        param.roomId = this.data.roomAssignments[0].roomId;
      } else {
        param.roomId = this.data.detail.suiteIndex !== ''
          ? this.data.suitesList[this.data.detail.suiteIndex].roomId
          : '';
      }

      axios.post(api.contract, param).then((res) => {
        if (res.data.code == 200) {
          wx.showToast({ title: '签约成功', icon: 'success', duration: 2000 });
          setTimeout(() => { wx.navigateBack({ delta: 1 }); }, 500);
        } else {
          wx.showToast({ title: `${res.data.msg}`, icon: 'none', duration: 2000 });
        }
      });
    } else {
      this.setData({ visibility: true });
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
  inputPrice1(e) {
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
