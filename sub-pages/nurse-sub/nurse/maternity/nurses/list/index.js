const request = require('../../../../../../utils/request.js').default;
const api = require('../../../../../../config/api.js');
const {
  buildNursePageQuery,
  findNurseById,
  getPageMeta,
  mapMobileNannyItem,
  mergePageRows
} = require('../../shared.js');

Page({
  data: {
    searchQuery: '',
    statusFilter: 'all',
    nurses: [],
    filteredNurses: [],
    pageNum: 1,
    pageSize: 10,
    total: 0,
    hasMore: true,
    loading: false,
    loadingMore: false
  },

  onShow() {
    this.resetAndLoad();
  },

  resetAndLoad() {
    this.setData({
      nurses: [],
      filteredNurses: [],
      pageNum: 1,
      total: 0,
      hasMore: true
    });
    this.loadNurses(true);
  },

  loadNurses(reset) {
    if (this.data.loading || (!reset && !this.data.hasMore)) return;

    const pageNum = reset ? 1 : this.data.pageNum;
    const { pageSize } = this.data;
    this.setData({
      loading: true,
      loadingMore: !reset
    });

    if (reset) wx.showLoading({ title: '加载中' });

    request.get(
      api.mobileNannyPage,
      buildNursePageQuery(pageNum, pageSize, this.data.statusFilter)
    ).then(res => {
      if (reset) wx.hideLoading();
      const payload = res.data || {};
      if (payload.code === 200 || payload.code === 0) {
        const pageMeta = getPageMeta(payload);
        const incomingRows = pageMeta.rows.map(mapMobileNannyItem);
        const nurses = reset
          ? incomingRows
          : mergePageRows(this.data.nurses, incomingRows, 'id');

        this.setData({
          nurses,
          total: pageMeta.total,
          pageNum: pageNum + 1,
          hasMore: pageMeta.hasMore(pageSize, pageNum)
        }, () => {
          this.filterNurses();
        });
      } else {
        wx.showToast({ title: payload.msg || '获取月嫂列表失败', icon: 'none' });
      }
    }).catch(err => {
      if (reset) wx.hideLoading();
      console.error('获取月嫂列表失败:', err);
      wx.showToast({ title: '网络异常，获取列表失败', icon: 'none' });
    }).finally(() => {
      this.setData({
        loading: false,
        loadingMore: false
      });
    });
  },

  filterNurses() {
    const { searchQuery, statusFilter, nurses } = this.data;
    const keyword = (searchQuery || '').trim();
    const filtered = nurses.filter(nurse => {
      const matchesSearch = !keyword
        || (nurse.name && nurse.name.indexOf(keyword) !== -1)
        || (nurse.phone && nurse.phone.indexOf(keyword) !== -1)
        || (nurse.area && nurse.area.indexOf(keyword) !== -1);
      const matchesStatus = statusFilter === 'all' || nurse.status === statusFilter;
      return matchesSearch && matchesStatus;
    });

    this.setData({ filteredNurses: filtered });
  },

  onSearchChange(e) {
    this.setData({
      searchQuery: e.detail
    }, () => this.filterNurses());
  },

  onSearchClear() {
    this.setData({
      searchQuery: ''
    }, () => this.filterNurses());
  },

  changeTab(e) {
    this.setData({
      statusFilter: e.currentTarget.dataset.value
    }, () => this.resetAndLoad());
  },

  onScrollToLower() {
    this.loadNurses(false);
  },

  toggleStatus(e) {
    const nurseId = e.currentTarget.dataset.id;
    const nurse = findNurseById(this.data.nurses, nurseId);
    if (!nurseId || !nurse) return;

    const nextStatus = nurse.status === 'online' ? 'OFFLINE' : 'ONLINE';
    const actionText = nextStatus === 'ONLINE' ? '上线' : '下线';

    wx.showLoading({ title: '处理中' });
    request.get(api.mobileNannyInfo, { nurseId }).then(res => {
      const payload = res.data || {};
      if (!(payload.code === 200 || payload.code === 0)) {
        throw new Error(payload.msg || '获取月嫂详情失败');
      }
      return request.post(api.mobileNannyUpdate, {
        ...(payload.data || {}),
        nurseId,
        status: nextStatus
      });
    }).then(res => {
      wx.hideLoading();
      const payload = res.data || {};
      if (payload.code === 200 || payload.code === 0) {
        wx.showToast({ title: actionText + '成功', icon: 'success' });
        this.resetAndLoad();
      } else {
        wx.showToast({ title: payload.msg || (actionText + '失败'), icon: 'none' });
      }
    }).catch(err => {
      wx.hideLoading();
      console.error('修改月嫂状态失败:', err);
      wx.showToast({ title: err.message || '网络异常，操作失败', icon: 'none' });
    });
  },

  goToEdit(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/sub-pages/nurse-sub/nurse/maternity/nurses/edit/index?id=${id}`
    });
  },

  goToAdd() {
    wx.navigateTo({
      url: '/sub-pages/nurse-sub/nurse/maternity/nurses/edit/index'
    });
  }
});
