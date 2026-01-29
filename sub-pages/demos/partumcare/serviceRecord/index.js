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
    endTimeIndex: null
  },

  onLoad(options) {
    // 设置默认参数
    this.initPickers();
    this.fetchRecordList();
  },

  initPickers() {
    let startObj = dateTimePicker.dateTimePicker(2000, 2050, this.data.startDate || null);
    let endObj = dateTimePicker.dateTimePicker(2000, 2050, this.data.endDate || null);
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
      params.startTime = startDate;
      params.endTime = endDate;
    }
    if (searchValue) {
      params.keyword = searchValue;
      
    }

    axios.get(api.CKmyservicelist, params).then(res => {
      if (res.data.code === 200) {
        const list =  res.data.data.list || [];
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
    let dateStr = `${startTimeArray[0][indices[0]]}-${startTimeArray[1][indices[1]]}-${startTimeArray[2][indices[2]]} ${startTimeArray[3][indices[3]]}:${startTimeArray[4][indices[4]]}:${startTimeArray[5][indices[5]]}`;
    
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
    let dateStr = `${endTimeArray[0][indices[0]]}-${endTimeArray[1][indices[1]]}-${endTimeArray[2][indices[2]]} ${endTimeArray[3][indices[3]]}:${endTimeArray[4][indices[4]]}:${endTimeArray[5][indices[5]]}`;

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

  calculateTotal() {
    let total = 0;
    this.data.recordList.forEach(item => {
      total += parseFloat(item.cost || 0);
    });
    this.setData({ totalCost: total.toFixed(2) });
  }
});