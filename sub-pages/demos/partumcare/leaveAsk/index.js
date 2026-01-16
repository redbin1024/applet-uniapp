Page({
  data: {
    typeList: ['事假', '病假', '调休', '年假', '其他'],
    typeIndex: null,
    typeName: '',
    startDate: '',
    startTime: '',
    endDate: '',
    endTime: '',
    reason: ''
  },

  bindTypeChange(e) {
    const index = e.detail.value;
    this.setData({
      typeIndex: index,
      typeName: this.data.typeList[index]
    });
  },

  bindStartDateChange(e) {
    this.setData({ startDate: e.detail.value });
  },

  bindStartTimeChange(e) {
    this.setData({ startTime: e.detail.value });
  },

  bindEndDateChange(e) {
    this.setData({ endDate: e.detail.value });
  },

  bindEndTimeChange(e) {
    this.setData({ endTime: e.detail.value });
  },

  bindReasonInput(e) {
    this.setData({ reason: e.detail.value });
  },

  submit() {
    const { typeName, startDate, startTime, endDate, endTime, reason } = this.data;
    if (!typeName) {
      wx.showToast({ title: '请选择请假类型', icon: 'none' });
      return;
    }
    if (!startDate || !startTime) {
      wx.showToast({ title: '请选择开始时间', icon: 'none' });
      return;
    }
    if (!endDate || !endTime) {
      wx.showToast({ title: '请选择结束时间', icon: 'none' });
      return;
    }
    if (!reason) {
      wx.showToast({ title: '请填写请假事由', icon: 'none' });
      return;
    }

    // 时间校验
    const startStr = `${startDate} ${startTime}`.replace(/-/g, '/');
    const endStr = `${endDate} ${endTime}`.replace(/-/g, '/');
    const start = new Date(startStr).getTime();
    const end = new Date(endStr).getTime();

    if (end <= start) {
        wx.showToast({ title: '结束时间必须晚于开始时间', icon: 'none' });
        return;
    }

    wx.showLoading({ title: '提交中...' });
    
    // 模拟提交
    setTimeout(() => {
      wx.hideLoading();
      wx.showToast({ title: '提交成功', icon: 'success' });
      setTimeout(() => {
        wx.navigateBack();
      }, 1500);
    }, 1000);
  }
});
