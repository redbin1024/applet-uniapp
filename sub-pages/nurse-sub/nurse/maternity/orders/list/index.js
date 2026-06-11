const request = require('../../../../../../utils/request.js').default;
const api = require('../../../../../../config/api.js');
const {
  buildOrderPageQuery,
  getPageMeta,
  keepRawId,
  mergePageRows
} = require('../../shared.js');

function normalizeOrderStatus(status) {
  const statusMap = {
    PENDING: 'pending',
    CONFIRMED: 'confirmed',
    IN_SERVICE: 'in-service',
    COMPLETED: 'completed',
    CANCELLED: 'cancelled',
    cancelled: 'cancelled',
    completed: 'completed',
    confirmed: 'confirmed',
    pending: 'pending',
    'in-service': 'in-service'
  };
  return statusMap[status] || 'pending';
}

Page({
  data: {
    searchQuery: '',
    statusFilter: 'all',
    orders: [],
    filteredOrders: [],
    pageNum: 1,
    pageSize: 10,
    total: 0,
    hasMore: true,
    loading: false,
    loadingMore: false,
    
    statusMap: {
      pending: '待确认',
      confirmed: '待服务',
      'in-service': '服务中',
      completed: '已完成',
      cancelled: '已取消'
    }
  },

  onShow() {
    this.resetAndLoad();
  },

  resetAndLoad() {
    this.setData({
      orders: [],
      filteredOrders: [],
      pageNum: 1,
      total: 0,
      hasMore: true
    });
    this.loadOrders(true);
  },

  loadOrders(reset) {
    if (this.data.loading || (!reset && !this.data.hasMore)) return;

    const pageNum = reset ? 1 : this.data.pageNum;
    const { pageSize } = this.data;
    this.setData({
      loading: true,
      loadingMore: !reset
    });
    if (reset) wx.showLoading({ title: '加载中' });

    request.get(
      api.nannyOrderPage,
      buildOrderPageQuery(pageNum, pageSize, this.data.statusFilter)
    ).then(res => {
      if (reset) wx.hideLoading();
      const payload = res.data || {};
      if (payload.code === 200 || payload.code === 0) {
        const pageMeta = getPageMeta(payload);
        const incomingRows = pageMeta.rows.map(this.mapOrderFromBackend);
        const orders = reset
          ? incomingRows
          : mergePageRows(this.data.orders, incomingRows, 'id');

        this.setData({
          orders,
          total: pageMeta.total,
          pageNum: pageNum + 1,
          hasMore: pageMeta.hasMore(pageSize, pageNum)
        }, () => {
          this.filterOrders();
        });
      } else {
        wx.showToast({ title: payload.msg || '获取订单列表失败', icon: 'none' });
      }
    }).catch(err => {
      console.error('获取订单接口失败:', err);
      if (reset) wx.hideLoading();
      wx.showToast({ title: '网络异常，获取列表失败', icon: 'none' });
    }).finally(() => {
      this.setData({
        loading: false,
        loadingMore: false
      });
    });
  },

  mapOrderFromBackend(o) {
    return {
      id: String(o.orderId),
      orderNo: o.orderNo,
      source: o.source || 'miniapp',
      status: normalizeOrderStatus(o.orderStatus),
      customerName: o.customerName,
      customerPhone: o.customerTel,
      address: o.serviceAddress,
      nurseId: o.nurseId ? String(o.nurseId) : '',
      nurseName: o.nurseName || null,
      packageId: o.packageId ? String(o.packageId) : '',
      packageName: o.packageName || '',
      startDate: o.serviceStartDate ? o.serviceStartDate.slice(0, 10) : '',
      endDate: o.serviceEndDate ? o.serviceEndDate.slice(0, 10) : '',
      amount: o.totalAmount || 0,
      giftId: o.contractGiftId ? String(o.contractGiftId) : '',
      giftName: o.contractGiftId ? '签约礼品' : '无',
      remark: o.notes || '',
      createdAt: o.createTime ? o.createTime.replace('T', ' ').slice(0, 16) : ''
    };
  },

  filterOrders() {
    const { searchQuery, orders } = this.data;
    const keyword = (searchQuery || '').trim();
    const filtered = orders.filter(order => {
      const matchesSearch = !keyword
        || (order.customerName && order.customerName.indexOf(keyword) !== -1)
        || (order.customerPhone && order.customerPhone.indexOf(keyword) !== -1)
        || (order.orderNo && order.orderNo.indexOf(keyword) !== -1);
      
      return matchesSearch;
    });

    this.setData({
      filteredOrders: filtered
    });
  },

  onSearchChange(e) {
    this.setData({
      searchQuery: e.detail
    }, () => {
      this.filterOrders();
    });
  },

  onSearchClear() {
    this.setData({
      searchQuery: ''
    }, () => {
      this.filterOrders();
    });
  },

  changeTab(e) {
    const statusFilter = e.currentTarget.dataset.value;
    this.setData({
      statusFilter
    }, () => {
      this.resetAndLoad();
    });
  },

  onScrollToLower() {
    this.loadOrders(false);
  },

  updateStatus(e) {
    const { id, status } = e.currentTarget.dataset;

    wx.showLoading({ title: '处理中' });
    let reqUrl = '';
    if (status === 'confirmed') reqUrl = api.nannyOrderConfirm;
    if (status === 'cancelled') reqUrl = api.nannyOrderCancel;
    if (status === 'in-service') reqUrl = api.nannyOrderStartService;
    if (status === 'completed') reqUrl = api.nannyOrderComplete;

    request.get(reqUrl, { orderId: keepRawId(id) }).then(res => {
      wx.hideLoading();
      if (res.data && (res.data.code === 200 || res.data.code === 0)) {
        this.showToastAndReload(status);
      } else {
        wx.showToast({ title: res.data.msg || '操作失败', icon: 'none' });
      }
    }).catch(err => {
      wx.hideLoading();
      console.error('更新订单状态失败:', err);
      wx.showToast({ title: '网络异常，操作失败', icon: 'none' });
    });
  },

  showToastAndReload(status) {
    let toastTitle = '操作成功';
    if (status === 'confirmed') toastTitle = '订单已确认';
    if (status === 'cancelled') toastTitle = '订单已取消';
    if (status === 'in-service') toastTitle = '已开始服务';
    if (status === 'completed') toastTitle = '服务已完成';

    wx.showToast({
      title: toastTitle,
      icon: 'success'
    });

    this.resetAndLoad();
  },

  goToDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/sub-pages/nurse-sub/nurse/maternity/orders/detail/index?id=${id}`
    });
  },

  goToLogs(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/sub-pages/nurse-sub/nurse/maternity/orders/detail/index?id=${id}`
    });
  },

  goToAdd() {
    wx.navigateTo({
      url: '/sub-pages/nurse-sub/nurse/maternity/orders/new/index'
    });
  },

  callPhone(e) {
    const phoneNumber = e.currentTarget.dataset.phone;
    wx.makePhoneCall({
      phoneNumber
    });
  }
});
