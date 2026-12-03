// 旧写跟进入口进入统一表单，沿用原客资 ID。
Page({
  onLoad({ customerId = '' } = {}) {
    if (!customerId) {
      wx.showToast({ title: '缺少客资标识', icon: 'none' });
      return;
    }
    wx.redirectTo({
      url: `/sub-pages/sales-section-sub/salesSection/followUp/index?customerId=${encodeURIComponent(customerId)}`,
      fail: () => wx.showToast({ title: '无法打开写跟进，请重试', icon: 'none' }),
    });
  },
});
