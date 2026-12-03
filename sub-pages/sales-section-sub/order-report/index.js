const { DATA_ANALYSIS_PATH } = require('../../../utils/orderReportAccess.js');

Page({
  onLoad() { wx.redirectTo({ url: DATA_ANALYSIS_PATH }); },
});
