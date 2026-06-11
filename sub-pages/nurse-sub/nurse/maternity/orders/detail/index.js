const request = require('../../../../../../utils/request.js').default;
const api = require('../../../../../../config/api.js');
const {
  formatDateTime,
  getPageMeta,
  keepRawId,
  mapMobileNannyItem,
  mapNannyReviewItem,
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
    orderId: '',
    order: null,
    nurse: null,
    logs: [],
    reviews: [],
    reviewPageNum: 1,
    reviewPageSize: 10,
    reviewHasMore: true,
    reviewLoading: false,
    reviewLoadingMore: false,
    activeStep: 0,
    
    steps: [
      { text: '待确认' },
      { text: '待服务' },
      { text: '服务中' },
      { text: '已完成' }
    ],

    statusMap: {
      pending: '待确认',
      confirmed: '待服务',
      'in-service': '服务中',
      completed: '已完成',
      cancelled: '已取消'
    }
  },

  onLoad(options) {
    this.setData({
      orderId: options.id || ''
    });
  },

  onShow() {
    this.loadOrderDetail();
  },

  onReachBottom() {
    if (this.data.order && this.data.order.status === 'completed') {
      this.loadReviews(false);
    }
  },

  loadOrderDetail() {
    const { orderId } = this.data;
    if (!orderId) return;

    wx.showLoading({ title: '加载中' });
    request.get(api.nannyOrderDetail, { orderId: keepRawId(orderId) }).then(res => {
      wx.hideLoading();
      if (res.data && (res.data.code === 200 || res.data.code === 0)) {
        const detail = res.data.data || {};
        const order = this.mapOrderFromBackend(detail);

        const rawLogs = detail.serviceLogs || [];
        const logs = rawLogs.map(log => ({
          id: String(log.logId),
          date: log.serviceDate ? log.serviceDate.slice(0, 10) : '',
          createdAt: log.createTime ? log.createTime.replace('T', ' ').slice(11, 16) : log.serviceDate ? log.serviceDate.slice(11, 16) : '12:00',
          content: log.serviceContent,
          photos: log.photos || [],
          remark: log.notes || ''
        }));

        let activeStep = 0;
        if (order.status === 'pending') activeStep = 0;
        if (order.status === 'confirmed') activeStep = 1;
        if (order.status === 'in-service') activeStep = 2;
        if (order.status === 'completed') activeStep = 3;

        this.setData({
          order,
          logs,
          activeStep,
          reviews: [],
          reviewPageNum: 1,
          reviewHasMore: true
        });

        if (order.nurseId) {
          this.loadNurseDetail(order.nurseId);
          if (order.status === 'completed') {
            this.loadReviews(true);
          }
        } else {
          this.setData({ nurse: null });
        }
      } else {
        wx.showToast({ title: res.data.msg || '获取订单详情失败', icon: 'none' });
      }
    }).catch(err => {
      console.error('获取订单详情失败:', err);
      wx.hideLoading();
      wx.showToast({ title: '网络异常，加载失败', icon: 'none' });
    });
  },

  loadNurseDetail(nurseId) {
    request.get(api.mobileNannyInfo, { nurseId: keepRawId(nurseId) }).then(res => {
      if (res.data && (res.data.code === 200 || res.data.code === 0)) {
        this.setData({
          nurse: mapMobileNannyItem(res.data.data || {})
        });
      }
    }).catch(err => {
      console.error('获取月嫂详情接口失败:', err);
    });
  },

  loadReviews(reset) {
    const { order, reviewLoading, reviewHasMore, reviewPageNum, reviewPageSize } = this.data;
    if (!order || !order.nurseId || reviewLoading || (!reset && !reviewHasMore)) return;

    const pageNum = reset ? 1 : reviewPageNum;
    this.setData({
      reviewLoading: true,
      reviewLoadingMore: !reset
    });

    request.get(api.mobileNannyReviews, {
      nurseId: keepRawId(order.nurseId),
      pageNum,
      pageSize: reviewPageSize
    }).then(res => {
      const payload = res.data || {};
      if (payload.code === 200 || payload.code === 0) {
        const pageMeta = getPageMeta(payload);
        const incomingRows = pageMeta.rows.map(mapNannyReviewItem);
        const reviews = reset
          ? incomingRows
          : mergePageRows(this.data.reviews, incomingRows, 'id');
        this.setData({
          reviews,
          reviewPageNum: pageNum + 1,
          reviewHasMore: pageMeta.hasMore(reviewPageSize, pageNum)
        });
      } else {
        wx.showToast({ title: payload.msg || '获取评价失败', icon: 'none' });
      }
    }).catch(err => {
      console.error('获取月嫂评价失败:', err);
    }).finally(() => {
      this.setData({
        reviewLoading: false,
        reviewLoadingMore: false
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
      createdAt: formatDateTime(o.createTime)
    };
  },

  updateStatus(e) {
    const { status } = e.currentTarget.dataset;
    const { orderId } = this.data;

    wx.showLoading({ title: '处理中' });
    let reqUrl = '';
    if (status === 'confirmed') reqUrl = api.nannyOrderConfirm;
    if (status === 'cancelled') reqUrl = api.nannyOrderCancel;
    if (status === 'in-service') reqUrl = api.nannyOrderStartService;
    if (status === 'completed') reqUrl = api.nannyOrderComplete;

    request.get(reqUrl, { orderId: keepRawId(orderId) }).then(res => {
      wx.hideLoading();
      if (res.data && (res.data.code === 200 || res.data.code === 0)) {
        this.showToastAndReload(status);
      } else {
        wx.showToast({ title: res.data.msg || '操作失败', icon: 'none' });
      }
    }).catch(err => {
      wx.hideLoading();
      console.error('流转订单详情状态失败:', err);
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

    this.loadOrderDetail();
  },

  goToAddLog() {
    wx.navigateTo({
      url: `/sub-pages/nurse-sub/nurse/maternity/orders/log/index?id=${this.data.orderId}`
    });
  },

  previewImage(e) {
    const { current, urls } = e.currentTarget.dataset;
    wx.previewImage({
      current,
      urls
    });
  },

  callPhone(e) {
    const phoneNumber = e.currentTarget.dataset.phone;
    wx.makePhoneCall({
      phoneNumber
    });
  }
});
