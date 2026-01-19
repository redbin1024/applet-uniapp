const axios = require('../../../../utils/request.js').default;
const api = require('../../../../config/api.js');

Page({
  data: {
    keyword: '',
    activeTab: 'all',
    list: [],
    pageNum: 1,
    pageSize: 10,
    hasMore: true,
    loading: false,
    
    // 筛选相关
    showFilter: false,
    categoryList: ['事假', '病假', '调休', '年假', '其他'],
    
    // 临时筛选值（弹窗中）
    filterStartTime: '',
    filterEndTime: '',
    filterCategory: '',

    // 实际生效的筛选值
    appliedStartTime: '',
    appliedEndTime: '',
    appliedCategory: ''
  },
   onShow() {
    this.getList(true);
  },
  onLoad() {
    // this.getList(true);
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

  bindFilterStartDateChange(e) {
      this.setData({ filterStartTime: e.detail.value });
  },

  bindFilterEndDateChange(e) {
      this.setData({ filterEndTime: e.detail.value });
  },

  onSelectCategory(e) {
      const name = e.currentTarget.dataset.name;
      // 如果点击已选中的，则取消选中（或者单选逻辑，这里假设单选，再次点击取消？）
      // 需求通常是切换，全部为空字符串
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

  // 获取数据
  getList(refresh = false) {
    if (this.data.loading) return Promise.resolve();
    this.setData({ loading: true });

    const { activeTab, keyword, pageNum, pageSize, appliedStartTime, appliedEndTime, appliedCategory } = this.data;
    const params = {
      pageNum,
      pageSize
    };
    
    // 搜索关键词 -> therapistName
    if (keyword) {
      params.therapistName = keyword;
    }

    // 筛选条件
    if (appliedStartTime) {
        params.startTime = appliedStartTime;
    }
    if (appliedEndTime) {
        params.endTime = appliedEndTime;
    }
    if (appliedCategory) {
        params.leaveCategory = appliedCategory;
    }
    
    // 如果有状态筛选，添加参数
    if (activeTab !== 'all') {
      params.status = activeTab; // 假设后端参数名为 status
    }

   axios.get(api.CKleavePage, params).then(res => {
    console.log(res.data.code);
      if (res.data.code === 200) {
        const records = res.data.rows || [];
        const total = res.data.total || 0;
        
        // 处理数据，适配UI显示
        const formattedList = records.map(item => {
            // 简单映射，根据实际返回字段调整
            return {
                ...item,
                statusType: this.getStatusType(item.status || item.auditStatus), // 假设后端返回 status 或 auditStatus
                statusText: this.getStatusText(item.status),
                categoryName: item.leaveCategory,
                categoryColor: this.getCategoryColor(item.leaveCategory),
                // 确保时间格式正确
                startTime: item.startTime || item.startDate, 
                endTime: item.endTime || item.endDate,
                duration: item.duration,
                reason: item.reason || item.leaveReason
            };
        });

        const currentList = refresh ? [] : this.data.list;
        const newList = currentList.concat(formattedList);

        this.setData({
          list: newList,
          hasMore: newList.length < total,
          loading: false
        });
      } else {
        wx.showToast({
          title: res.data.msg || '获取列表失败',
          icon: 'none'
        });
        this.setData({ loading: false });
      }
    })
  },

  // 辅助方法：获取状态对应的标签类型
  getStatusType(status) {
      // 根据实际后端返回的状态值进行映射
      // 假设：0-审批中，1-已通过，2-已驳回
      const map = {
          'pending': 'primary',
          'approved': 'success',
          'rejected': 'danger',
          0: 'primary',
          1: 'success',
          2: 'danger'
      };
      return map[status] || 'default';
  },

  // 辅助方法：获取状态对应的文本
  getStatusText(status) {
      const map = {
          'pending': '审批中',
          'approved': '已通过',
          'rejected': '已驳回',
          0: '审批中',
          1: '已通过',
          2: '已驳回'
      };
      return map[status] || '未知状态';
  },

  // 辅助方法：获取请假类型对应的颜色
  getCategoryColor(category) {
      const map = {
          '事假': '#ff976a', // 橙色
          '病假': '#ee0a24', // 红色
          '年假': '#07c160', // 绿色
          '调休': '#1989fa', // 蓝色
          '其他': '#969799'  // 灰色
      };
      return map[category] || '#1989fa'; // 默认蓝色
  }
});
