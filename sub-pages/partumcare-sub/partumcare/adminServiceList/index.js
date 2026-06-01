const axios = require('../../../../utils/request.js').default;
const api = require('../../../../config/api.js');

Page({
  /**
   * 页面的初始数据
   */
  data: {
    keyword: '',
    startDate: '',
    endDate: '',
    list: [],
    pageNum: 1,
    pageSize: 10,
    loading: false,
    finished: false
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.getList();
  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh() {
    this.setData({
      pageNum: 1,
      finished: false
    });
    this.getList().then(() => {
      wx.stopPullDownRefresh();
    });
  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom() {
    if (this.data.finished || this.data.loading) return;
    this.setData({
      pageNum: this.data.pageNum + 1
    });
    this.getList();
  },

  onSearchInput(e) {
    this.setData({
      keyword: e.detail.value
    });
  },

  onSearch() {
    this.setData({
      pageNum: 1,
      finished: false,
      list: []
    });
    this.getList();
  },

  onStartDateChange(e) {
    this.setData({
      startDate: e.detail.value
    });
    this.onSearch();
  },

  onEndDateChange(e) {
    this.setData({
      endDate: e.detail.value
    });
    this.onSearch();
  },

  resetFilter() {
    this.setData({
      startDate: '',
      endDate: '',
      keyword: ''
    });
    this.onSearch();
  },

  getList() {
    if (this.data.loading) return Promise.resolve();
    
    this.setData({ loading: true });
    
    const params = {
      pageNum: this.data.pageNum,
      pageSize: this.data.pageSize,
      keyword: this.data.keyword,
      startTime: this.data.startDate,
      endTime: this.data.endDate
    };

    return axios.get(api.CKservicePage, params).then(res => {
      if (res.data.code === 200) {
        // Adapt to potential response structures: rows or data.list or data.records
        const rows = res.data.rows || (res.data.data && res.data.data.list) || []; 
        const list = this.data.pageNum === 1 ? rows : this.data.list.concat(rows);
        
        this.setData({
          list: list,
          loading: false,
          finished: rows.length < this.data.pageSize
        });
      } else {
        this.setData({ loading: false });
        wx.showToast({
          title: res.data.msg || '加载失败',
          icon: 'none'
        });
      }
    }).catch(err => {
      console.error(err);
      this.setData({ loading: false });
      wx.showToast({
        title: '网络请求失败',
        icon: 'none'
      });
    });
  },

  goToDetail(e) {
    const id = e.currentTarget.dataset.id;
    // if(id){
    //   // Navigate to detail page, assuming one exists or reusing existing one
    //   wx.navigateTo({
    //     url: `/sub-pages/partumcare-sub/partumcare/ckend/servicereDetails/index?id=${id}`
    //   });
    // }
  }
});
