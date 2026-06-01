// sub-pages/partumcare-sub/partumcare/adminPanel/index.js
Page({
  data: {},

  onLoad() {},

  /**
   * 跳转到对应产康功能页
   */
  onNav(e) {
    const url = e.currentTarget.dataset.url;
    if (url) {
      wx.navigateTo({ url });
    }
  },
});
