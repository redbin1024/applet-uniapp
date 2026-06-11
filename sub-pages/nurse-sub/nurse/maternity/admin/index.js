Page({
  data: {},

  onLoad() {
    // 页面加载
  },

  navigateTo(e) {
    const url = e.currentTarget.dataset.url;
    wx.navigateTo({
      url
    });
  }
});
