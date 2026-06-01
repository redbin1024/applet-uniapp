const axios = require('../../../../utils/request.js').default;
const api = require('../../../../config/api.js');

Page({
  data: {
    statusBarHeight: 20,
    warnList: [],
    loading: false
  },

  onLoad() {
    const sysInfo = wx.getSystemInfoSync();
    this.setData({
      statusBarHeight: sysInfo.statusBarHeight
    });
  },

  onShow() {
    this.fetchLowStockList();
  },

  /** 请求低库存预警列表 */
  fetchLowStockList() {
    if (this.data.loading) return;
    this.setData({ loading: true });

    axios.get(api.materialLowStock).then(res => {
      this.setData({ loading: false });
      if (res.data.code === 200) {
        this.setData({
          warnList: res.data.data || []
        });
      } else {
        wx.showToast({ title: res.data.msg || '获取预警列表失败', icon: 'none' });
      }
    }).catch(err => {
      this.setData({ loading: false });
      console.error('[MaterialLowStock] 拉取预警列表失败:', err);
      wx.showToast({ title: '网络异常，请重试', icon: 'none' });
    });
  },

  /** 关联点击显示建议详情 */
  showSuggest(e) {
    const id = e.currentTarget.dataset.id;
    const item = this.data.warnList.find(x => x.materialId === id);
    if (!item) return;

    wx.showModal({
      title: '缺料备货建议',
      content: `物料【${item.materialName}】当前可用库存为 ${item.quantity} ${item.unit}，已严重低于设定的安全库存 ${item.safetyStock} ${item.unit}。\n\n建议您：\n1. 联系库管人员登录电脑端后台采购补货。\n2. 在日常出库使用中注意按需领用。`,
      showCancel: false,
      confirmText: '我知道了',
      confirmColor: '#fa5252'
    });
  },

  /** 快速前往出库 */
  goStockOut() {
    wx.navigateTo({
      url: '../stockOut/index'
    });
  }
});
