const request = require('../../../../../../utils/request.js').default;
const api = require('../../../../../../config/api.js');
const {
  getPageMeta,
  keepRawId,
  mapNannyPackageItem,
  mergePageRows
} = require('../../shared.js');

Page({
  data: {
    packages: [],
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
      packages: [],
      pageNum: 1,
      total: 0,
      hasMore: true
    });
    this.loadPackages(true);
  },

  loadPackages(reset) {
    if (this.data.loading || (!reset && !this.data.hasMore)) return;

    const pageNum = reset ? 1 : this.data.pageNum;
    const { pageSize } = this.data;
    this.setData({
      loading: true,
      loadingMore: !reset
    });
    if (reset) wx.showLoading({ title: '加载中' });

    request.get(api.nannyPackagePage, { pageNum, pageSize }).then(res => {
      if (reset) wx.hideLoading();
      const payload = res.data || {};
      if (payload.code === 200 || payload.code === 0) {
        const pageMeta = getPageMeta(payload);
        const incomingRows = pageMeta.rows.map(mapNannyPackageItem);
        const packages = reset
          ? incomingRows
          : mergePageRows(this.data.packages, incomingRows, 'id');

        packages.sort((a, b) => a.sort - b.sort);
        this.setData({
          packages,
          total: pageMeta.total,
          pageNum: pageNum + 1,
          hasMore: pageMeta.hasMore(pageSize, pageNum)
        });
      } else {
        wx.showToast({ title: payload.msg || '获取套餐失败', icon: 'none' });
      }
    }).catch(err => {
      if (reset) wx.hideLoading();
      console.error('获取套餐列表失败:', err);
      wx.showToast({ title: '网络异常，获取列表失败', icon: 'none' });
    }).finally(() => {
      this.setData({
        loading: false,
        loadingMore: false
      });
    });
  },

  onScrollToLower() {
    this.loadPackages(false);
  },

  goToEdit(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/sub-pages/nurse-sub/nurse/maternity/packages/edit/index?id=${id}`
    });
  },

  goToAdd() {
    wx.navigateTo({
      url: '/sub-pages/nurse-sub/nurse/maternity/packages/edit/index'
    });
  },

  onDeleteClick(e) {
    const id = e.currentTarget.dataset.id;
    wx.showModal({
      title: '确定删除？',
      content: '此操作不可撤销，删除后数据将无法恢复。',
      confirmColor: '#EF4444',
      success: (modalRes) => {
        if (modalRes.confirm) {
          wx.showLoading({ title: '删除中' });
          request.get(api.nannyPackageDelete, { packageId: keepRawId(id) }).then(res => {
            wx.hideLoading();
            const payload = res.data || {};
            if (payload.code === 200 || payload.code === 0) {
              wx.showToast({
                title: '删除成功',
                icon: 'success'
              });
              this.resetAndLoad();
            } else {
              wx.showToast({ title: payload.msg || '删除失败', icon: 'none' });
            }
          }).catch(err => {
            wx.hideLoading();
            console.error('删除套餐失败:', err);
            wx.showToast({ title: '网络异常，删除失败', icon: 'none' });
          });
        }
      }
    });
  }
});
