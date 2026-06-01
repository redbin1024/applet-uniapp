const axios = require('../../../../utils/request.js').default;
const api = require('../../../../config/api.js');

Page({
  data: {
    statusBarHeight: 20,
    timeTab: '', // '', 'today', 'month'
    bizTypeList: [
      { name: "全部类型", value: null },
      { name: "入库（导入）", value: 1 },
      { name: "入库（手工）", value: 2 },
      { name: "出库（房间消耗）", value: 3 },
      { name: "出库（会所消耗）", value: 4 },
      { name: "盘点调整", value: 5 },
      { name: "退库", value: 6 }
    ],
    bizIndex: 0,
    selectedBizType: null,

    recordList: [],
    pageNum: 1,
    pageSize: 15,
    hasMore: true,
    loading: false,
    refreshing: false
  },

  onLoad() {
    const sysInfo = wx.getSystemInfoSync();
    this.setData({
      statusBarHeight: sysInfo.statusBarHeight,
      selectedBizType: this.data.bizTypeList[0]
    });
  },

  onShow() {
    this.fetchRecordList(true);
  },

  /** 拉取流水记录列表 */
  fetchRecordList(isRefresh = false) {
    if (this.data.loading) return;

    const pageNum = isRefresh ? 1 : this.data.pageNum;
    this.setData({ loading: true });

    const params = {
      pageNum: pageNum,
      pageSize: this.data.pageSize
    };

    // 业务类型参数
    if (this.data.selectedBizType && this.data.selectedBizType.value !== null) {
      params.bizType = this.data.selectedBizType.value;
    }

    // 时间参数计算
    const timeParams = this.calculateTimeRange(this.data.timeTab);
    if (timeParams.startTime && timeParams.endTime) {
      params.startTime = timeParams.startTime;
      params.endTime = timeParams.endTime;
    }

    axios.get(api.materialRecordList, params).then(res => {
      this.setData({ loading: false, refreshing: false });
      if (res.data.code === 200) {
        const rows = res.data.rows || [];
        const total = res.data.total || 0;

        let newList = isRefresh ? rows : this.data.recordList.concat(rows);
        const hasMore = newList.length < total;

        this.setData({
          recordList: newList,
          pageNum: pageNum + 1,
          hasMore: hasMore
        });
      } else {
        wx.showToast({ title: res.data.msg || '获取流水失败', icon: 'none' });
      }
    }).catch(err => {
      this.setData({ loading: false, refreshing: false });
      console.error('[MaterialRecord] 拉取流水错误:', err);
      wx.showToast({ title: '网络连接超时', icon: 'none' });
    });
  },

  /** 快速计算筛选时间段 */
  calculateTimeRange(tab) {
    const range = { startTime: '', endTime: '' };
    if (!tab) return range;

    const now = new Date();
    
    if (tab === 'today') {
      const year = now.getFullYear();
      const month = (now.getMonth() + 1).toString().padStart(2, '0');
      const day = now.getDate().toString().padStart(2, '0');
      
      range.startTime = `${year}-${month}-${day} 00:00:00`;
      range.endTime = `${year}-${month}-${day} 23:59:59`;
    } 
    else if (tab === 'month') {
      const year = now.getFullYear();
      const month = (now.getMonth() + 1).toString().padStart(2, '0');
      
      // 当月第一天
      range.startTime = `${year}-${month}-01 00:00:00`;
      
      // 当月最后一天
      const lastDayDate = new Date(year, now.getMonth() + 1, 0);
      const lastDay = lastDayDate.getDate().toString().padStart(2, '0');
      range.endTime = `${year}-${month}-${lastDay} 23:59:59`;
    }

    return range;
  },

  /** 切换时间筛选 Tab */
  onTimeTabChange(e) {
    const tab = e.currentTarget.dataset.tab;
    if (this.data.timeTab === tab) return;

    this.setData({
      timeTab: tab
    }, () => {
      this.fetchRecordList(true);
    });
  },

  /** 切换业务类型筛选 */
  onBizTypeChange(e) {
    const index = e.detail.value;
    const biz = this.data.bizTypeList[index];
    this.setData({
      bizIndex: index,
      selectedBizType: biz
    }, () => {
      this.fetchRecordList(true);
    });
  },

  /** 下拉刷新 */
  onPullDownRefresh() {
    this.setData({ refreshing: true });
    this.fetchRecordList(true);
  },

  /** 上拉触底加载 */
  onReachBottom() {
    if (this.data.hasMore && !this.data.loading) {
      this.fetchRecordList(false);
    }
  }
});
