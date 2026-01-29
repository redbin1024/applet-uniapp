const axios = require('../../../../utils/request.js').default;
const api = require('../../../../config/api.js');

Page({
  data: {
    list: [],
    pageNum: 1,
    pageSize: 10,
    hasMore: true,
    loading: false,

    // 筛选相关
    keyword: '',
    showFilter: false,
    categoryList: ['事假', '病假', '调休', '年假', '其他'],
    
    // 临时筛选值（弹窗中）
    filterStartTime: '',
    filterEndTime: '',
    filterCategory: '',

    // 实际生效的筛选值
    appliedStartTime: '',
    appliedEndTime: '',
    appliedCategory: '',

    // 时间选择器
    showDatePicker: false,
    currentPickerDate: new Date().getTime(),
    minDate: new Date(2020, 0, 1).getTime(),
    maxDate: new Date(2030, 11, 31).getTime(),
    currentDateType: ''
  },

  onLoad() {
    this.getList(true);
  },

  onPullDownRefresh() {
    this.setData({ pageNum: 1, hasMore: true });
    this.getList(true);
  },

  onReachBottom() {
    if (this.data.hasMore && !this.data.loading) {
      this.setData({ pageNum: this.data.pageNum + 1 });
      this.getList();
    }
  },

  onSearchChange(e) {
    this.setData({ keyword: e.detail });
  },

  onSearch() {
    this.setData({ pageNum: 1, hasMore: true });
    this.getList(true);
  },

  onClear() {
    this.setData({ keyword: '', pageNum: 1, hasMore: true });
    this.getList(true);
  },

  // 筛选相关方法
  onShowFilter() {
      // 打开时同步已生效的值到临时值
      this.setData({
          showFilter: true,
          filterStartTime: this.data.appliedStartTime,
          filterEndTime: this.data.appliedEndTime,
          filterCategory: this.data.appliedCategory
      });
  },

  onCloseFilter() {
      this.setData({ showFilter: false });
  },

  onSelectStartDate() {
      let current = new Date().getTime();
      if (this.data.filterStartTime) {
          // 兼容 ios 格式转换
          current = new Date(this.data.filterStartTime.replace(/-/g, '/')).getTime();
      }
      this.setData({
          showDatePicker: true,
          currentDateType: 'start',
          currentPickerDate: current
      });
  },

  onSelectEndDate() {
      let current = new Date().getTime();
      if (this.data.filterEndTime) {
          current = new Date(this.data.filterEndTime.replace(/-/g, '/')).getTime();
      }
      this.setData({
          showDatePicker: true,
          currentDateType: 'end',
          currentPickerDate: current
      });
  },

  onCloseDatePicker() {
      this.setData({ showDatePicker: false });
  },

  onConfirmDate(e) {
      const timestamp = e.detail;
      const formatted = this.formatDateTime(timestamp);
      
      if (this.data.currentDateType === 'start') {
          this.setData({ filterStartTime: formatted });
      } else {
          this.setData({ filterEndTime: formatted });
      }
      this.onCloseDatePicker();
  },

  formatDateTime(timestamp) {
      const date = new Date(timestamp);
      const year = date.getFullYear();
      const month = (date.getMonth() + 1).toString().padStart(2, '0');
      const day = date.getDate().toString().padStart(2, '0');
      const hour = date.getHours().toString().padStart(2, '0');
      const minute = date.getMinutes().toString().padStart(2, '0');
      const second = '00'; 
      return `${year}-${month}-${day} ${hour}:${minute}:${second}`;
  },

  onSelectCategory(e) {
      const name = e.currentTarget.dataset.name;
      this.setData({ filterCategory: name });
  },

  onResetFilter() {
      this.setData({
          filterStartTime: '',
          filterEndTime: '',
          filterCategory: ''
      });
  },

  onConfirmFilter() {
      this.setData({
          showFilter: false,
          appliedStartTime: this.data.filterStartTime,
          appliedEndTime: this.data.filterEndTime,
          appliedCategory: this.data.filterCategory,
          pageNum: 1,
          hasMore: true
      });
      this.getList(true);
  },

  getList(refresh = false) {
    if (this.data.loading) return;
    this.setData({ loading: true });

    const { pageNum, pageSize, keyword, appliedStartTime, appliedEndTime, appliedCategory } = this.data;

    const params = {
      pageNum,
      pageSize
    };

    if (keyword) params.therapistName = keyword;
    if (appliedStartTime) params.startTimeBegin = appliedStartTime;
    if (appliedEndTime) params.endTimeEnd = appliedEndTime;
    if (appliedCategory) params.leaveCategory = appliedCategory;

    axios.get(api.CKleavePage, params).then(res => {
      wx.stopPullDownRefresh();
      this.setData({ loading: false });
      if (res.data.code == 200) {
        // Handle both "records" (MyBatis-Plus) and direct array
        const records = res.data.rows.records || (Array.isArray(res.data.rows) ? res.data.rows : []) || [];
        const isEnd = records.length < this.data.pageSize;
        
        if (this.data.pageNum === 1 || refresh) {
            this.setData({ list: records, hasMore: !isEnd });
        } else {
            this.setData({ list: this.data.list.concat(records), hasMore: !isEnd });
        }
      } else {
        wx.showToast({ title: res.data.msg || '获取列表失败', icon: 'none' });
      }
    }).catch(err => {
        console.error(err);
        wx.stopPullDownRefresh();
        this.setData({ loading: false });
        wx.showToast({ title: '网络错误', icon: 'none' });
    });
  }
});
