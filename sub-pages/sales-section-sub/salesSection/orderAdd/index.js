const axios = require('../../../../utils/request.js').default;
const api = require('../../../../config/api.js');
const App = getApp();
Page({
  /**
   * 页面的初始数据
   */
  data: {
    roomNumber: '',
    packageName: '',
    source: '',
    indexSel2: 0,
    indexSel3: 0,
    isToStore: '',
    isArrivedAtStoreName: '',
    indexSel4: 0,
    arrivedAtStoreNumber: '',
    NumberList: [
      { name: '一次到店' },
      { name: '二次到店' },
      { name: '三次到店' },
      { name: '四次到店' },
      { name: '五次到店' },
    ],
    isArrivedList: [
      { name: '是', check: 'true' },
      { name: '否', check: 'false' },
    ],
    sourceList: [],
    capsuleTop: '',
    capsuleHeight: '',
    navbarHeight: '',
    serviceStartDate: '',
    serviceEndDate: '',
    birthday: '',
    dueDate: '',
    pageList: [],
    suiteIndex: '',
    mealId: '',
    suitesList: [],
    roomId: '',
    paymentAmount: '',
    contractSignDate: '',
    item: '',
    suitesId: '',
    typeIf: '',
    updateId: '',
    disabledShow: false,
    unpaidAmount: '',
    discountedAmount: '',

    // ===== 拼房相关 =====
    roomMode: 'single',   // 'single' | 'multi'
    roomAssignments: [],  // RoomAssignmentBO[]
    // 各阶段的房间选择下标（与 roomAssignments 同步）
    assignmentSuiteIndexes: [],
    followerId: '',
    salesList: [],
    salesIndex: '',
    entryTime: '',
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.getList();
    this.getSalesList();
    if (options.item) {
      const itemRaw = JSON.parse(options.item);
      const contractId = itemRaw.id;

      // 先用传入的 item 快速回填基础字段（避免接口延迟白屏）
      this._fillFromItem(itemRaw, options.typeIf);

      // 再用接口拉取完整数据（含 roomAssignments 等完整字段）
      axios.get(api.contractDetail, { customerContractId: contractId }).then((res) => {
        if (res.data.code == 200) {
          const item = res.data.data;
          this._fillFromItem(item, options.typeIf);
          this.getSuitesList();
        } else {
          // 接口失败时降级使用传入的 item
          this.getSuitesList();
        }
      }).catch(() => {
        this.getSuitesList();
      });
    }
  },

  /** 将合同数据回填到 data */
  _fillFromItem(item, typeIf) {
    const hasMulti = item.roomAssignments && item.roomAssignments.length > 1;
    this.setData({
      name: item.customerName || item.name || '',
      idCard: item.idCard || '',
      tel: item.tel || '',
      wechat: item.wechat || '',
      source: item.source || '',
      isToStore: item.isToStore,
      isArrivedAtStoreName: item.isToStore ? '是' : '否',
      arrivedAtStoreNumber: item.arrivedAtStoreNumber || '',
      birthday: item.birthday || '',
      dueDate: item.dueDate || '',
      contractSignDate: item.contractSignDate || '',
      serviceEndDate: item.serviceEndDate || '',
      serviceStartDate: item.serviceStartDate || '',
      otherAmount: item.otherAmount || '',
      paymentAmount: item.paymentAmount || '',
      actualPaymentType: item.actualPaymentType,
      contractNotes: item.contractNotes || '',
      packageName: item.packageName || '',
      packagePrice: item.mealPrice || item.packagePrice || '',
      suitesId: item.suiteId || item.suitesId || '',
      roomNumber: item.roomNumber || '',
      typeIf: typeIf || '',
      updateId: item.id || '',
      roomId: item.roomId || '',
      disabledShow: true,
      unpaidAmount: item.unpaidAmount || '',
      discountedAmount: item.discountedAmount || '',
      roomMode: hasMulti ? 'multi' : 'single',
      roomAssignments: hasMulti ? item.roomAssignments : [],
      assignmentSuiteIndexes: hasMulti ? item.roomAssignments.map(() => '') : [],
      followerId: item.followerId || '',
      entryTime: item.entryTime ? item.entryTime.substring(0, 10) : '',
    }, () => {
      this.updateSalesIndex();
    });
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
    this.getPageList();
  },

  onHide() { },
  onUnload() { },
  onPullDownRefresh() { },
  onReachBottom() { },
  onShareAppMessage() { },

  // ========== 模式切换 ==========
  switchRoomMode(e) {
    const mode = e.currentTarget.dataset.mode;
    if (mode === this.data.roomMode) return;
    if (mode === 'multi') {
      // 进入拼房模式：若单房间已选，携带为第一阶段
      const firstAssignment = {
        roomId: this.data.roomId || '',
        roomNumber: this.data.roomNumber || '',
        startDate: this.data.serviceStartDate || '',
        endDate: '',
        sortOrder: 1,
      };
      this.setData({
        roomMode: 'multi',
        roomAssignments: this.data.roomId ? [firstAssignment] : [],
        assignmentSuiteIndexes: this.data.roomId ? [this.data.suiteIndex] : [],
      });
    } else {
      // 返回单房间模式
      this.setData({
        roomMode: 'single',
        roomAssignments: [],
        assignmentSuiteIndexes: [],
      });
    }
  },

  // ========== 拼房阶段：添加 ==========
  addRoomAssignment() {
    const assignments = this.data.roomAssignments;
    const last = assignments[assignments.length - 1];
    const newItem = {
      roomId: '',
      roomNumber: '',
      startDate: last ? last.endDate : (this.data.serviceStartDate || ''),
      endDate: '',
      sortOrder: assignments.length + 1,
    };
    const indexes = this.data.assignmentSuiteIndexes;
    this.setData({
      roomAssignments: [...assignments, newItem],
      assignmentSuiteIndexes: [...indexes, ''],
    });
  },

  // ========== 拼房阶段：删除 ==========
  removeRoomAssignment(e) {
    const idx = e.currentTarget.dataset.index;
    const assignments = [...this.data.roomAssignments];
    const indexes = [...this.data.assignmentSuiteIndexes];
    assignments.splice(idx, 1);
    indexes.splice(idx, 1);
    // 重新计算 sortOrder，并修复前一阶段 endDate 联动
    assignments.forEach((item, i) => {
      item.sortOrder = i + 1;
    });
    this.setData({
      roomAssignments: assignments,
      assignmentSuiteIndexes: indexes,
    });
  },

  // ========== 拼房阶段：选择房间 ==========
  bindAssignmentRoomChange(e) {
    const idx = e.currentTarget.dataset.index;
    const val = e.detail.value;
    const suite = this.data.suitesList[val];
    const assignments = [...this.data.roomAssignments];
    const indexes = [...this.data.assignmentSuiteIndexes];
    assignments[idx].roomId = suite.roomId;
    assignments[idx].roomNumber = suite.roomNumber;
    indexes[idx] = val;
    this.setData({
      roomAssignments: assignments,
      assignmentSuiteIndexes: indexes,
    });
  },

  // ========== 拼房阶段：开始日期 ==========
  bindAssignmentStartChange(e) {
    const idx = e.currentTarget.dataset.index;
    const val = e.detail.value;
    const assignments = [...this.data.roomAssignments];
    assignments[idx].startDate = val;
    // 若是第一阶段，同步合同开始时间
    if (idx === 0) {
      this.setData({ serviceStartDate: val });
    }
    this.setData({ roomAssignments: assignments });
  },

  // ========== 拼房阶段：结束日期（联动下一阶段 startDate） ==========
  bindAssignmentEndChange(e) {
    const idx = e.currentTarget.dataset.index;
    const val = e.detail.value;
    const assignments = [...this.data.roomAssignments];
    assignments[idx].endDate = val;
    // 下一阶段 startDate 自动更新
    if (idx < assignments.length - 1) {
      assignments[idx + 1].startDate = val;
    }
    // 若最后一阶段，同步合同结束时间
    if (idx === assignments.length - 1) {
      this.setData({ serviceEndDate: val });
    }
    this.setData({ roomAssignments: assignments });
  },

  // ========== 原有表单事件 ==========
  bindStartChange(e) {
    this.setData({ serviceStartDate: e.detail.value });
    // 若拼房模式，同步第一阶段 startDate
    if (this.data.roomMode === 'multi' && this.data.roomAssignments.length > 0) {
      const assignments = [...this.data.roomAssignments];
      assignments[0].startDate = e.detail.value;
      this.setData({ roomAssignments: assignments });
    }
  },
  calculateUnpaid() {
    const discounted = parseFloat(this.data.discountedAmount);
    const payment = parseFloat(this.data.paymentAmount);
    if (!isNaN(discounted) && !isNaN(payment)) {
      const unpaid = (discounted - payment).toFixed(2);
      this.setData({ unpaidAmount: unpaid });
    } else if (!isNaN(discounted)) {
      this.setData({ unpaidAmount: discounted.toFixed(2) });
    } else {
      this.setData({ unpaidAmount: '' });
    }
  },
  inputPrice(e) {
    this.setData({ paymentAmount: e.detail.value }, () => {
      this.calculateUnpaid();
    });
  },
  inputDiscountedPrice(e) {
    this.setData({ discountedAmount: e.detail.value }, () => {
      this.calculateUnpaid();
    });
  },
  bindEndChange(e) {
    this.setData({ serviceEndDate: e.detail.value });
    // 若拼房模式，同步最后一阶段 endDate
    if (this.data.roomMode === 'multi' && this.data.roomAssignments.length > 0) {
      const assignments = [...this.data.roomAssignments];
      assignments[assignments.length - 1].endDate = e.detail.value;
      this.setData({ roomAssignments: assignments });
    }
  },
  bindPickerEntryTimeChange(e) {
    this.setData({ entryTime: e.detail.value });
  },
  bindPickerMomChange(e) {
    this.setData({ birthday: e.detail.value });
  },
  bindPickerMomChange1(e) {
    this.setData({ dueDate: e.detail.value });
  },
  bindSingChange(e) {
    this.setData({ contractSignDate: e.detail.value });
  },
  bindSuiteChange(e) {
    this.setData({
      suiteIndex: e.detail.value,
      roomNumber: this.data.suitesList[e.detail.value].roomNumber,
      roomId: this.data.suitesList[e.detail.value].roomId,
    });
  },

  // ========== 校验逻辑 ==========
  validateMultiRoom() {
    const assignments = this.data.roomAssignments;
    if (assignments.length < 2) {
      wx.showToast({ title: '拼房模式至少需要两个房间阶段', icon: 'none', duration: 2000 });
      return false;
    }
    for (let i = 0; i < assignments.length; i++) {
      const a = assignments[i];
      if (!a.roomId) {
        wx.showToast({ title: `第${i + 1}阶段请选择房间`, icon: 'none', duration: 2000 });
        return false;
      }
      if (!a.startDate || !a.endDate) {
        wx.showToast({ title: `第${i + 1}阶段请完善时间`, icon: 'none', duration: 2000 });
        return false;
      }
      if (a.startDate >= a.endDate) {
        wx.showToast({ title: `第${i + 1}阶段结束时间须晚于开始时间`, icon: 'none', duration: 2000 });
        return false;
      }
      // 检查与下一阶段是否连续（无间隙/重叠）
      if (i < assignments.length - 1) {
        const next = assignments[i + 1];
        if (a.endDate !== next.startDate) {
          wx.showToast({ title: `第${i + 1}阶段结束时间须与第${i + 2}阶段开始时间衔接`, icon: 'none', duration: 2500 });
          return false;
        }
      }
    }
    // 检查总时间段等于合同服务周期
    const totalStart = assignments[0].startDate;
    const totalEnd = assignments[assignments.length - 1].endDate;
    if (this.data.serviceStartDate && totalStart !== this.data.serviceStartDate) {
      wx.showToast({ title: '房间第一阶段开始时间须与服务开始时间一致', icon: 'none', duration: 2500 });
      return false;
    }
    if (this.data.serviceEndDate && totalEnd !== this.data.serviceEndDate) {
      wx.showToast({ title: '房间最后阶段结束时间须与服务结束时间一致', icon: 'none', duration: 2500 });
      return false;
    }
    return true;
  },

  // ========== 提交 ==========
  formSubmit(e) {
    console.log('form发生了submit事件，携带数据为：', e.detail.value);
    const isMulti = this.data.roomMode === 'multi';

    if (isMulti) {
      if (!this.validateMultiRoom()) return;
    } else {
      if (!this.data.roomId) {
        wx.showToast({ title: '请选择入住房号', icon: 'none', duration: 2000 });
        return;
      }
    }

    const selectedSale = this.data.salesList[this.data.salesIndex];
    const followerId = (selectedSale && selectedSale.userId) ? selectedSale.userId : undefined;

    let param = {
      ...e.detail.value,
      mealId: this.data.mealId ? this.data.pageList[this.data.mealId].packageId : '',
      followerId: followerId,
      source: this.data.source,
      isToStore: this.data.isToStore,
      arrivedAtStoreNumber: this.data.arrivedAtStoreNumber,
      entryTime: this.data.entryTime || undefined,
    };
    delete param.price;

    if (isMulti) {
      // 拼房模式：提交 roomAssignments，roomId 取第一阶段
      param.roomAssignments = this.data.roomAssignments.map((a, i) => ({
        roomId: a.roomId,
        startDate: a.startDate,
        endDate: a.endDate,
        sortOrder: i + 1,
      }));
      param.roomId = this.data.roomAssignments[0].roomId;
    } else {
      param.roomId = this.data.roomId;
    }

    if (this.data.typeIf == 1) {
      param.id = this.data.updateId;
    }

    axios.post(this.data.typeIf == 1 ? api.updateOrder : api.orderEntry, param).then((res) => {
      if (res.data.code == 200) {
        wx.showToast({ title: '录入成功', icon: 'success', duration: 2000 });
        setTimeout(() => {
          wx.navigateBack({ delta: 1 });
        }, 500);
      } else {
        wx.showToast({ title: `${res.data.msg}`, icon: 'none', duration: 2000 });
      }
    });
  },

  bindPickerChange(e) {
    const pkg = this.data.pageList[e.detail.value];
    this.setData({
      mealId: e.detail.value,
      suiteIndex: '',
      packageName: pkg.packageName,
      packagePrice: pkg.packagePrice,
      suitesId: pkg.suiteId,
      discountedAmount: pkg.packagePrice,
    }, () => {
      this.calculateUnpaid();
    });
    this.getSuitesList();
  },
  getSuitesList() {
    axios.get(api.suitesList, { suitesId: this.data.suitesId }).then((res) => {
      if (res.data.code == 200) {
        let data = res.data.data;
        if (data.length == 0) {
          this.setData({ suitesList: [{ roomNumber: '暂无数据', roomId: '-1' }] });
        } else {
          // 单房间模式回填
          const suiteIndex = data.findIndex((item) => item.roomId == this.data.roomId);
          this.setData({ suitesList: data, suiteIndex });

          // 拼房模式：回填各阶段的 picker 下标和 roomNumber
          if (this.data.roomMode === 'multi' && this.data.roomAssignments.length > 0) {
            const assignments = this.data.roomAssignments.map((a) => {
              const idx = data.findIndex((s) => s.roomId == a.roomId);
              return {
                ...a,
                roomNumber: idx >= 0 ? data[idx].roomNumber : (a.roomNumber || ''),
              };
            });
            const indexes = assignments.map((a) =>
              data.findIndex((s) => s.roomId == a.roomId)
            );
            this.setData({
              roomAssignments: assignments,
              assignmentSuiteIndexes: indexes,
            });
          }
        }
      }
    });
  },

  getPageList() {
    axios.get(api.packageList, { pageSize: 100, pageNum: 1 }).then((res) => {
      if (res.data.code == 200) {
        this.setData({ pageList: res.data.data });
      }
    });
  },
  bindPickerChange1(e) {
    let value = e.detail.value;
    this.setData({ indexSel2: value, source: this.data.sourceList[value].channelName });
  },
  bindPickerChange2(e) {
    let value = e.detail.value;
    this.setData({
      indexSel3: value,
      isToStore: this.data.isArrivedList[value].check,
      isArrivedAtStoreName: this.data.isArrivedList[value].name,
    });
  },
  bindPickerChange3(e) {
    let value = e.detail.value;
    this.setData({ indexSel4: value, arrivedAtStoreNumber: this.data.NumberList[value].name });
  },
  getList() {
    axios.get(api.channelPage, { pageSize: 100, pageNum: 1 }).then((res) => {
      if (res.data.code == 200) {
        this.setData({ sourceList: res.data.rows });
      } else {
        wx.showToast({ title: res.data.msg, icon: 'none', duration: 2000 });
      }
    });
  },
  bindPickerSalesChange(e) {
    console.log("picker发送选择改变，携带值为", e.detail.value);
    const value = e.detail.value;
    const selectedSale = this.data.salesList[value];
    const followerId = (selectedSale && selectedSale.userId) ? selectedSale.userId : '';
    this.setData({
      salesIndex: value,
      followerId: followerId
    });
  },
  getSalesList() {
    axios.get(api.salesOptions).then(res => {
      if (res.data.code == 200) {
        const list = res.data.data || [];
        const salesList = [{ name: '暂无', userId: '' }, ...list];
        this.setData({
          salesList: salesList
        }, () => {
          this.updateSalesIndex();
        });
      } else {
        wx.showToast({
          title: res.data.msg || '获取销售列表失败',
          icon: 'none',
          duration: 2000
        });
      }
    }).catch(err => {
      console.error(err);
    });
  },
  updateSalesIndex() {
    if (this.data.salesList && this.data.salesList.length > 0) {
      const targetFollowerId = this.data.followerId || wx.getStorageSync('userId');
      const idx = this.data.salesList.findIndex(item => item.userId === targetFollowerId);
      if (idx !== -1) {
        this.setData({ salesIndex: idx });
      } else {
        const roleCode = wx.getStorageSync('roleCode');
        const isSalesRole = roleCode === 'SALES' || roleCode === 'SALES_MANAGER';
        if (isSalesRole) {
          const currentUserId = wx.getStorageSync('userId');
          const roleIndex = this.data.salesList.findIndex(item => item.userId === currentUserId);
          if (roleIndex !== -1) {
            this.setData({ salesIndex: roleIndex });
          }
        }
      }
    }
  }
});
