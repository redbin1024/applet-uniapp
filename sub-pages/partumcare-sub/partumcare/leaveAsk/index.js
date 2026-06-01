const axios = require('../../../../utils/request.js').default;
const api = require('../../../../config/api.js');

const hours = [];
const minutes = [];
const seconds = [];

for (let i = 0; i < 24; i++) {
  hours.push(i < 10 ? '0' + i : '' + i);
}
for (let i = 0; i < 60; i++) {
  minutes.push(i < 10 ? '0' + i : '' + i);
  seconds.push(i < 10 ? '0' + i : '' + i);
}

Page({
  data: {
    typeList: ['事假', '病假', '调休', '年假', '其他'],
    typeIndex: null,
    typeName: '',
    startDate: '',
    startTime: '',
    endDate: '',
    endTime: '',
    reason: '',
    timeArray: [hours, minutes, seconds],
    startTimeIndex: [0, 0, 0],
    endTimeIndex: [0, 0, 0]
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
    const indexArr = e.detail.value;
    const h = this.data.timeArray[0][indexArr[0]];
    const m = this.data.timeArray[1][indexArr[1]];
    const s = this.data.timeArray[2][indexArr[2]];
    this.setData({ 
        startTime: `${h}:${m}:${s}`,
        startTimeIndex: indexArr
    });
  },

  bindEndDateChange(e) {
    this.setData({ endDate: e.detail.value });
  },

  bindEndTimeChange(e) {
    const indexArr = e.detail.value;
    const h = this.data.timeArray[0][indexArr[0]];
    const m = this.data.timeArray[1][indexArr[1]];
    const s = this.data.timeArray[2][indexArr[2]];
    this.setData({ 
        endTime: `${h}:${m}:${s}`,
        endTimeIndex: indexArr
    });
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
    
    let data = {
      leaveCategory: typeName,
      startTime: startDate + ' ' + startTime,
      endTime: endDate + ' ' + endTime,
      reason: reason
    }

    axios.post(api.CKleaveCreate, data).then(res => {
      wx.hideLoading();
      if (res.data.code == 200) {
        wx.showToast({ title: '提交成功', icon: 'success' });
        setTimeout(() => {
          wx.navigateBack();
        }, 1500);
      } else {
        wx.showToast({
          title: res.data.msg || '提交失败',
          icon: 'none'
        })
      }
    })
  }
});
