Page({
  data: {
    keyword: '',
    activeTab: 'all',
    list: [],
    pageNum: 1,
    pageSize: 10,
    hasMore: true,
    loading: false
  },

  onLoad() {
    this.getList(true);
  },

  onPullDownRefresh() {
    this.setData({ pageNum: 1, hasMore: true });
    this.getList(true).then(() => {
      wx.stopPullDownRefresh();
    });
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

  onTabChange(e) {
    this.setData({ activeTab: e.detail.name, pageNum: 1, hasMore: true });
    this.getList(true);
  },

  goToAsk() {
    wx.navigateTo({
      url: '/sub-pages/demos/partumcare/leaveAsk/index'
    });
  },

  goToDetail(e) {
    // 暂时不做详情跳转，或者跳转到申请页查看
    // const id = e.currentTarget.dataset.id;
    // wx.navigateTo({ url: `/sub-pages/demos/partumcare/leaveAsk/index?id=${id}` });
  },

  // 模拟获取数据
  getList(refresh = false) {
    if (this.data.loading) return Promise.resolve();
    this.setData({ loading: true });

    return new Promise((resolve) => {
      setTimeout(() => {
        const { activeTab, keyword, pageNum, pageSize } = this.data;
        const mockData = [];
        
        // 模拟生成数据
        for (let i = 0; i < pageSize; i++) {
          const id = (pageNum - 1) * pageSize + i + 1;
          const statusMap = [
            { type: 'primary', text: '审批中', value: 'pending' },
            { type: 'success', text: '已通过', value: 'approved' },
            { type: 'danger', text: '已驳回', value: 'rejected' }
          ];
          // 随机状态，或者根据 tab 筛选
          let status;
          if (activeTab === 'all') {
            status = statusMap[Math.floor(Math.random() * 3)];
          } else {
            status = statusMap.find(s => s.value === activeTab);
          }

          if (keyword && !`请假事由模拟${id}`.includes(keyword)) {
             continue; // 简单模拟搜索
          }

          mockData.push({
            id: id,
            type: ['事假', '病假', '年假', '调休'][Math.floor(Math.random() * 4)],
            statusType: status.type,
            statusText: status.text,
            startTime: '2026-01-16 09:00',
            endTime: '2026-01-16 18:00',
            duration: '1天',
            reason: `这里是模拟的请假事由内容${id}，可能比较长，需要截断显示...`,
            createTime: '2026-01-15 10:00'
          });
        }

        // 模拟分页结束
        const hasMore = pageNum < 3; 

        this.setData({
          list: refresh ? mockData : this.data.list.concat(mockData),
          hasMore: hasMore,
          loading: false
        });
        resolve();
      }, 500);
    });
  }
});
