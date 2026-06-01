// sub-pages/partumcare-sub/partumcare/salesSection/index/index.js
const axios = require('../../../../../utils/request.js').default;
const api = require('../../../../../config/api.js');
const dateTimePicker = require('./dateTimePicker.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
	keyword: '',
    filterValue: 'month',
    statusValue: 'all',
    filterLabel: '本月',
    statusLabel: '全部',
    showFilterSheet: false,
    showStatusSheet: false,
    filterActions: [
      { name: '本月', value: 'month' },
      { name: '近7天', value: '7d' },
      { name: '全部', value: 'all' }
    ],
    statusActions: [
      { name: '全部', value: 'all' },
      { name: '已完成', value: 'done' },
      { name: '未完成', value: 'todo' }
    ],
    pageSize: 4,
    pageNum: 1,
    types: '',
    myPageList: [],
    dateFilterType: 'all',
    startTime: '',
    endTime: '',
    startTimeLabel: '',   // 仅年月日，用于展示
    endTimeLabel: '',     // 仅年月日，用于展示
    startTimeArray: null,
    startTimeIndex: null,
    endTimeArray: null,
    endTimeIndex: null,
    statistics: {}
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.initDate();
    this.initPickers();
    this.getList();
  },

  getStatistics() {
    const { startTime, endTime } = this.data;
    const params = {};
    if (startTime) params.startTime = startTime;
    if (endTime) params.endTime = endTime;
    axios.get(api.CKstatistics, params).then(res => {
      if (res.data.code === 200) {
        this.setData({
          statistics: res.data.data
        });
      }
    });
  },

  initPickers() {
    let startObj = dateTimePicker.dateTimePicker(2000, 2050, this.data.startTime || null);
    let endObj = dateTimePicker.dateTimePicker(2000, 2050, this.data.endTime || null);
    this.setData({
      startTimeArray: startObj.dateTimeArray,
      startTimeIndex: startObj.dateTime,
      endTimeArray: endObj.dateTimeArray,
      endTimeIndex: endObj.dateTime
    });
  },

  initDate() {
    const { startTime, endTime } = this.getDateRange('all');
    this.setData({
      startTime,
      endTime,
      startTimeLabel: startTime ? startTime.slice(0, 10) : '',
      endTimeLabel: endTime ? endTime.slice(0, 10) : ''
    });
  },

  getDateRange(type) {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const day = now.getDate();
    let startTime = '';
    let endTime = '';

    const formatDate = (date, isEnd) => {
      const y = date.getFullYear();
      const m = date.getMonth() + 1;
      const d = date.getDate();
      const timeStr = isEnd ? '23:59:59' : '00:00:00';
      return `${y}-${m < 10 ? '0' + m : m}-${d < 10 ? '0' + d : d} ${timeStr}`;
    };

    if (type === 'today') {
      const today = new Date(year, month, day);
      startTime = formatDate(today, false);
      endTime = formatDate(today, true);
    } else if (type === 'week') {
       const dayOfWeek = now.getDay() || 7;
       const monday = new Date(now);
       monday.setDate(now.getDate() - dayOfWeek + 1);
       const sunday = new Date(monday);
       sunday.setDate(monday.getDate() + 6);
       startTime = formatDate(monday, false);
       endTime = formatDate(sunday, true);
    } else if (type === 'month') {
      const start = new Date(year, month, 1);
      const end = new Date(year, month + 1, 0);
      startTime = formatDate(start, false);
      endTime = formatDate(end, true);
    }
    return { startTime, endTime };
  },

  onDateFilterChange(e) {
    const type = e.currentTarget.dataset.type;
    const { startTime, endTime } = this.getDateRange(type);
    
    let startObj = dateTimePicker.dateTimePicker(2000, 2050, startTime || null);
    let endObj = dateTimePicker.dateTimePicker(2000, 2050, endTime || null);

    this.setData({
      dateFilterType: type,
      startTime,
      endTime,
      startTimeLabel: startTime ? startTime.slice(0, 10) : '',
      endTimeLabel: endTime ? endTime.slice(0, 10) : '',
      pageNum: 1,
      myPageList: [],
      startTimeArray: startObj.dateTimeArray,
      startTimeIndex: startObj.dateTime,
      endTimeArray: endObj.dateTimeArray,
      endTimeIndex: endObj.dateTime
    });
    this.getList();
    this.getStatistics();
  },

  onClearStartTime() {
    let startObj = dateTimePicker.dateTimePicker(2000, 2050, null);
    this.setData({
      startTime: '',
      startTimeLabel: '',
      startTimeArray: startObj.dateTimeArray,
      startTimeIndex: startObj.dateTime,
      dateFilterType: 'custom',
      pageNum: 1,
      myPageList: []
    });
    this.getList();
    this.getStatistics();
  },

  onClearEndTime() {
    let endObj = dateTimePicker.dateTimePicker(2000, 2050, null);
    this.setData({
      endTime: '',
      endTimeLabel: '',
      endTimeArray: endObj.dateTimeArray,
      endTimeIndex: endObj.dateTime,
      dateFilterType: 'custom',
      pageNum: 1,
      myPageList: []
    });
    this.getList();
    this.getStatistics();
  },

  onStartTimeChange(e) {
    let { startTimeArray } = this.data;
    let indices = e.detail.value;
    // 仅年月日三列，固定 00:00:00
    let dateStr = `${startTimeArray[0][indices[0]]}-${startTimeArray[1][indices[1]]}-${startTimeArray[2][indices[2]]} 00:00:00`;
    this.setData({
      startTime: dateStr,
      startTimeLabel: dateStr.slice(0, 10),
      startTimeIndex: indices,
      dateFilterType: 'custom',
      pageNum: 1,
      myPageList: []
    });
    this.getList();
    this.getStatistics();
  },

  onStartTimeColumnChange(e) {
    let { startTimeArray, startTimeIndex } = this.data;
    startTimeIndex[e.detail.column] = e.detail.value;
    // 年月变化时联动更新日列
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
    // 仅年月日三列，固定 23:59:59
    let dateStr = `${endTimeArray[0][indices[0]]}-${endTimeArray[1][indices[1]]}-${endTimeArray[2][indices[2]]} 23:59:59`;
    this.setData({
      endTime: dateStr,
      endTimeLabel: dateStr.slice(0, 10),
      endTimeIndex: indices,
      dateFilterType: 'custom',
      pageNum: 1,
      myPageList: []
    });
    this.getList();
    this.getStatistics();
  },

  onEndTimeColumnChange(e) {
    let { endTimeArray, endTimeIndex } = this.data;
    endTimeIndex[e.detail.column] = e.detail.value;
    // 年月变化时联动更新日列
    if (e.detail.column === 0 || e.detail.column === 1) {
      let year = endTimeArray[0][endTimeIndex[0]];
      let month = endTimeArray[1][endTimeIndex[1]];
      endTimeArray[2] = dateTimePicker.getMonthDay(year, month);
      this.setData({ endTimeArray });
    }
    this.setData({ endTimeIndex });
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {

  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    this.setData({
      pageNum: 1,
      myPageList: []
    });
    this.getList();
    this.getStatistics();
  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide() {

  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {

  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh() {

  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom() {
    if (this.data.types === 1) {
      this.setData({ pageNum: this.data.pageNum + 1 });
      this.getList();
    }
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {
  },
  onChange(e) { this.setData({ keyword: e.detail }); },
  onSearch() { 
    this.setData({ pageNum: 1, myPageList: [] });
    this.getList();
  },
  onClear() { 
    this.setData({ keyword: '', pageNum: 1, myPageList: [] }); 
    this.getList();
  },
  openFilterSheet() { this.setData({ showFilterSheet: true }); },
  openStatusSheet() { this.setData({ showStatusSheet: true }); },
  onFilterClose() { this.setData({ showFilterSheet: false }); },
  onStatusClose() { this.setData({ showStatusSheet: false }); },
  onFilterSelect(e) {
    const { value, name } = e.detail;
    this.setData({ filterValue: value, filterLabel: name, showFilterSheet: false });
  },
  onStatusSelect(e) {
    const { value, name } = e.detail;
    this.setData({ statusValue: value, statusLabel: name, showStatusSheet: false });
  },
  getList(){
    const { pageSize, pageNum, keyword, startTime, endTime } = this.data;
    const params = {
      pageSize,
      pageNum
    };
    if (startTime) {
      params.startTime = startTime;
    }
    if (endTime) {
      params.endTime = endTime;
    }
    if (keyword) {
        params.keyword = keyword;
    }
    axios.get(api.getCustomerPage, params).then(res => {
      if (res.data.code === 200) {
        const rows = res.data.rows || [];
        const types = rows.length === pageSize ? 1 : 2;
        const dtnow = pageNum === 1 ? [] : this.data.myPageList;
        this.setData({
          myPageList: dtnow.concat(rows),
          types
        });
      } else {
        wx.showToast({
          title: res.data.msg || '加载失败',
          icon: 'none',
          duration: 2000
        })
      }
    }).catch(err => {
      wx.showToast({
        title: '请求失败',
        icon: 'none',
        duration: 2000
      })
    });
  },
  add(){
	  wx.navigateTo({
		url: '/sub-pages/partumcare-sub/partumcare/salesSection/add/index',
	  })
  },
  order(){
	wx.navigateTo({
		url: '/sub-pages/partumcare-sub/partumcare/salesSection/order/index',
	  })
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
                  url: `/sub-pages/partumcare-sub/partumcare/salesSection/remind/index?customerId=${data.customerid}`,
                });
              } else {
                wx.navigateTo({
                  url: "/sub-pages/sales-section-sub/salesSection/viewDetail/index?id=" + data.id,
                });
              }
            },
            log(e){
              let id = e.currentTarget.dataset.id;
              wx.navigateTo({
                url: "/sub-pages/partumcare-sub/partumcare/salesSection/details/index?id=" + id,
              });
            },
            goFollowUp(e){
              let id = e.currentTarget.dataset.id;
              wx.navigateTo({
                url: '/sub-pages/partumcare-sub/partumcare/salesSection/followUp/index?id=' + id,
              })
            }
})
