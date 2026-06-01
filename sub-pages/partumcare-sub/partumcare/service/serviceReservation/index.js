// sub-pages/partumcare-sub/partumcare/service/serviceReservation/index.js
const axios = require('../../../../../utils/request.js').default;
const api = require('../../../../../config/api.js');

Page({
  data: {
    serviceList: [], // 产康订单列表
    loading: true,
  },

  onShow() {
    this._fetchOrderList();
  },

  /** 获取产康订单列表 /mp/postpartum-order/page */
  _fetchOrderList() {
    this.setData({ loading: true });
    axios.get(api.getOrderPage, { pageNum: 1, pageSize: 50 }).then(res => {
      if (res.data.code === 200) {
        // 分页接口标准结构：res.data.rows
        const rows = res.data.rows || res.data.data || [];
        this.setData({ serviceList: rows, loading: false });
      } else {
        wx.showToast({ title: res.data.msg || '获取订单失败', icon: 'none' });
        this.setData({ loading: false });
      }
    }).catch(err => {
      console.error('[serviceReservation] 获取订单失败', err);
      this.setData({ loading: false });
    });
  },

  /**
   * 点击「立即预约」，携带订单关键信息跳转预约详情页
   * 传递字段：orderId / customerName / customerTel
   * （projectId 等由 items 详情页拉取后选择）
   */
  onReserve(e) {
    const item = e.currentTarget.dataset.item;
    const params = {
      orderId: item.id,
      customerName: item.customerName,
      customerTel: item.customerTel,
    };

    const query = Object.keys(params)
      .filter(k => params[k] !== undefined && params[k] !== null && params[k] !== '')
      .map(k => `${k}=${encodeURIComponent(params[k])}`)
      .join('&');

    wx.navigateTo({
      url: `/sub-pages/partumcare-sub/partumcare/service/serviceReservationAdd/index?${query}`,
    });
  },
});
