const axios = require('../../../../utils/request.js').default;
const api = require('../../../../config/api.js');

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
    totalLaborCost: '0.00'
  },

  onLoad(options) {
    // 设置默认参数
    this.fetchRecordList();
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
      startDate = this.formatDate(now);
      endDate = startDate;
    } else if (type === 'week') {
      const day = now.getDay() || 7; // Sunday is 0, treat as 7
      const monday = new Date(now);
      monday.setDate(now.getDate() - day + 1);
      
      const sunday = new Date(now);
      sunday.setDate(now.getDate() + (7 - day));
      
      startDate = this.formatDate(monday);
      endDate = this.formatDate(sunday);
    } else if (type === 'month') {
      const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
      const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      
      startDate = this.formatDate(firstDay);
      endDate = this.formatDate(lastDay);
    } else if (type === 'all') {
      startDate = '';
      endDate = '';
    }
    
    this.setData({
      startDate,
      endDate
    }, () => {
      this.fetchRecordList();
    });
  },

  formatDate(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  },

  clearStartDate(e) {
    this.setData({ startDate: '', filterType: '' }, () => {
      this.fetchRecordList();
    });
  },

  clearEndDate(e) {
    this.setData({ endDate: '', filterType: '' }, () => {
      this.fetchRecordList();
    });
  },

  onStartDateChange(e) {
    this.setData({ startDate: e.detail.value, filterType: '' }, () => {
      this.fetchRecordList();
    });
  },

  onEndDateChange(e) {
    this.setData({ endDate: e.detail.value, filterType: '' }, () => {
      this.fetchRecordList();
    });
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