const axios = require('../../../../utils/request.js').default;
const api = require('../../../../config/api.js');
const dateTimePicker = require('./dateTimePicker.js');

Page({
  data: {
    searchValue: '',
    startDate: '',
    endDate: '',
    filterType: '',
    recordList: [],
    totalCost: '0.00',
    showSignature: false,
    currentSignature: '',
    totalLaborCost: '0.00',
    startTimeArray: null,
    startTimeIndex: null,
    endTimeArray: null,
    endTimeIndex: null,
    // 手写签名画板
    showSignPad: false,
    currentSignId: null,
    hasSigned: false
  },

  onLoad(options) {
    // 设置默认参数
    this.initPickers();
    this.fetchRecordList();
  },

  initPickers() {
    // 只取日期部分（去掉时间后缀）传给picker
    const startDateOnly = this.data.startDate ? this.data.startDate.split(' ')[0] : null;
    const endDateOnly = this.data.endDate ? this.data.endDate.split(' ')[0] : null;
    let startObj = dateTimePicker.dateTimePicker(2000, 2050, startDateOnly);
    let endObj = dateTimePicker.dateTimePicker(2000, 2050, endDateOnly);
    this.setData({
      startTimeArray: startObj.dateTimeArray,
      startTimeIndex: startObj.dateTime,
      endTimeArray: endObj.dateTimeArray,
      endTimeIndex: endObj.dateTime
    });
  },

  fetchRecordList() {
    const { startDate, endDate, searchValue } = this.data;
    const params = {
    };
    if (startDate && endDate) {
      // 接口需要时间范围，开始补 00:00:00，结束补 23:59:59
      params.startTime = startDate;
      params.endTime = endDate;
    }
    if (searchValue) {
      params.keyword = searchValue;

    }

    axios.get(api.CKmyservicelist, params).then(res => {
      if (res.data.code === 200) {
        const list = res.data.data.list || [];
        this.setData({
          recordList: list,
          totalLaborCost: res.data.totalLaborCost || '0.00'
        });
        this.calculateTotal();
      } else {
        wx.showToast({
          title: res.data.msg || '获取记录失败',
          icon: 'none'
        });
      }
    }).catch(err => {
      console.error(err);
      wx.showToast({
        title: '网络请求失败',
        icon: 'none'
      });
    });
  },

  onSearchChange(e) {
    this.setData({ searchValue: e.detail });
  },

  onSearch() {
    this.fetchRecordList();
  },

  onFilterTypeChange(e) {
    const type = e.currentTarget.dataset.type;
    this.setData({ filterType: type });

    const now = new Date();
    let startDate = '';
    let endDate = '';

    if (type === 'today') {
      startDate = this.formatDate(now, false);
      endDate = this.formatDate(now, true);
    } else if (type === 'week') {
      const day = now.getDay() || 7; // Sunday is 0, treat as 7
      const monday = new Date(now);
      monday.setDate(now.getDate() - day + 1);

      const sunday = new Date(now);
      sunday.setDate(now.getDate() + (7 - day));

      startDate = this.formatDate(monday, false);
      endDate = this.formatDate(sunday, true);
    } else if (type === 'month') {
      const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
      const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);

      startDate = this.formatDate(firstDay, false);
      endDate = this.formatDate(lastDay, true);
    } else if (type === 'all') {
      startDate = '';
      endDate = '';
    }

    this.setData({
      startDate,
      endDate
    }, () => {
      this.initPickers();
      this.fetchRecordList();
    });
  },

  formatDate(date, isEnd) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    const timeStr = isEnd ? '23:59:59' : '00:00:00';
    return `${y}-${m}-${d} ${timeStr}`;
  },

  clearStartDate(e) {
    this.setData({ startDate: '', filterType: '' }, () => {
      this.initPickers();
      this.fetchRecordList();
    });
  },

  clearEndDate(e) {
    this.setData({ endDate: '', filterType: '' }, () => {
      this.initPickers();
      this.fetchRecordList();
    });
  },

  onStartTimeChange(e) {
    let { startTimeArray } = this.data;
    let indices = e.detail.value;
    // 只取年月日 3 列
    let dateStr = `${startTimeArray[0][indices[0]]}-${startTimeArray[1][indices[1]]}-${startTimeArray[2][indices[2]]}`;
    this.setData({
      startDate: dateStr,
      startTimeIndex: indices,
      filterType: ''
    }, () => {
      this.fetchRecordList();
    });
  },

  onStartTimeColumnChange(e) {
    let { startTimeArray, startTimeIndex } = this.data;
    startTimeIndex[e.detail.column] = e.detail.value;
    // 年或月变化时，更新日列表
    if (e.detail.column === 0 || e.detail.column === 1) {
      let year = startTimeArray[0][startTimeIndex[0]];
      let month = startTimeArray[1][startTimeIndex[1]];
      startTimeArray[2] = dateTimePicker.getMonthDay(year, month);
      this.setData({ startTimeArray });
    }
    this.setData({ startTimeIndex });
  },

  onEndTimeChange(e) {
    let { endTimeArray } = this.data;
    let indices = e.detail.value;
    // 只取年月日 3 列
    let dateStr = `${endTimeArray[0][indices[0]]}-${endTimeArray[1][indices[1]]}-${endTimeArray[2][indices[2]]}`;
    this.setData({
      endDate: dateStr,
      endTimeIndex: indices,
      filterType: ''
    }, () => {
      this.fetchRecordList();
    });
  },

  onEndTimeColumnChange(e) {
    let { endTimeArray, endTimeIndex } = this.data;
    endTimeIndex[e.detail.column] = e.detail.value;
    // 年或月变化时，更新日列表
    if (e.detail.column === 0 || e.detail.column === 1) {
      let year = endTimeArray[0][endTimeIndex[0]];
      let month = endTimeArray[1][endTimeIndex[1]];
      endTimeArray[2] = dateTimePicker.getMonthDay(year, month);
      this.setData({ endTimeArray });
    }
    this.setData({ endTimeIndex });
  },

  viewSignature(e) {
    const url = e.currentTarget.dataset.url;
    if (!url) return;
    this.setData({
      showSignature: true,
      currentSignature: url
    });
  },

  closeSignature() {
    this.setData({ showSignature: false });
  },

  // 打开签名画板
  openSignPad(e) {
    const id = e.currentTarget.dataset.id;
    this.setData({
      showSignPad: true,
      currentSignId: id,
      hasSigned: false
    });
    // 延迟初始化画布，等待弹窗动画完毕
    setTimeout(() => {
      this._initCanvas();
    }, 350);
  },

  closeSignPad() {
    this.setData({ showSignPad: false, hasSigned: false });
  },

  _initCanvas() {
    const ctx = wx.createCanvasContext('signatureCanvas', this);
    ctx.setFillStyle('#f7f9ff');
    ctx.fillRect(0, 0, 9999, 9999);
    ctx.draw();
    this.signCtx = ctx;
  },

  // 开始画笔
  onSignStart(e) {
    const touch = e.touches[0];
    if (!this.signCtx) {
      this.signCtx = wx.createCanvasContext('signatureCanvas', this);
    }
    this.signCtx.setStrokeStyle('#1a1a2e');
    this.signCtx.setLineWidth(4);
    this.signCtx.setLineCap('round');
    this.signCtx.setLineJoin('round');
    this.signCtx.beginPath();
    this.signCtx.moveTo(touch.x, touch.y);
    this._lastX = touch.x;
    this._lastY = touch.y;
  },

  // 移动画笔
  onSignMove(e) {
    const touch = e.touches[0];
    if (!this.signCtx) return;
    this.signCtx.moveTo(this._lastX, this._lastY);
    this.signCtx.lineTo(touch.x, touch.y);
    this.signCtx.stroke();
    this.signCtx.draw(true);
    this._lastX = touch.x;
    this._lastY = touch.y;
    if (!this.data.hasSigned) {
      this.setData({ hasSigned: true });
    }
  },

  onSignEnd() { },

  // 清除画板
  clearSignaturePad() {
    this._initCanvas();
    this.setData({ hasSigned: false });
  },

  // 提交签名 - canvas → base64 → POST /mp/postpartum-appointment/sign
  submitSignature() {
    if (!this.data.hasSigned) {
      wx.showToast({ title: '请先完成签名', icon: 'none' });
      return;
    }
    wx.showLoading({ title: '提交中...' });
    wx.canvasToTempFilePath({
      canvasId: 'signatureCanvas',
      fileType: 'png',
      quality: 0.9,
      success: (res) => {
        // 读取为 base64
        const fs = wx.getFileSystemManager();
        fs.readFile({
          filePath: res.tempFilePath,
          encoding: 'base64',
          success: (fileRes) => {
            const base64 = 'data:image/png;base64,' + fileRes.data;
            this._doSaveSignature(base64);
          },
          fail: () => {
            wx.hideLoading();
            wx.showToast({ title: '读取签名失败', icon: 'none' });
          }
        });
      },
      fail: () => {
        wx.hideLoading();
        wx.showToast({ title: '获取签名失败', icon: 'none' });
      }
    }, this);
  },

  _doSaveSignature(signature) {
    const { currentSignId } = this.data;
    axios.post(api.CKsaveSignature, {
      id: currentSignId,
      signature: signature
    }).then(res => {
      wx.hideLoading();
      if (res.data.code === 200) {
        wx.showToast({ title: '签名成功', icon: 'success' });
        this.setData({ showSignPad: false, hasSigned: false });
        this.fetchRecordList();
      } else {
        wx.showToast({ title: res.data.msg || '保存失败', icon: 'none' });
      }
    }).catch(() => {
      wx.hideLoading();
      wx.showToast({ title: '网络请求失败', icon: 'none' });
    });
  },

  calculateTotal() {
    let total = 0;
    this.data.recordList.forEach(item => {
      total += parseFloat(item.cost || 0);
    });
    this.setData({ totalCost: total.toFixed(2) });
  }
});