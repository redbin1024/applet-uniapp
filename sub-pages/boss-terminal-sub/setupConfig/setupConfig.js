// sub-pages/boss-terminal-sub/setupConfig/setupConfig.js
// 搭建配置：聚合「房间配置」与「员工配置」两个入口
Page({
  data: {},

  onLoad() {},

  /**
   * 跳转到对应配置页
   */
  onNav(e) {
    const url = e.currentTarget.dataset.url;
    if (url) {
      wx.navigateTo({ url });
    }
  },
});
