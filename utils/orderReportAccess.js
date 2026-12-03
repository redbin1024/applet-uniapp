const DATA_ANALYSIS_PATH = '/sub-pages/analysis-sub/overview/index';
const REPORT_ROLES = ['BOSS', 'ADMIN', 'SALES_MANAGER', 'APP_SUPER_ADMIN', 'SUPERADMIN'];

function getOrderReportSession() {
  const role = wx.getStorageSync('roleCode');
  const token = wx.getStorageSync('token');
  const tenantId = wx.getStorageSync('tenantId');
  if (!token || !tenantId || !REPORT_ROLES.includes(role)) return null;
  return { token, tenantId: String(tenantId), role };
}

module.exports = { DATA_ANALYSIS_PATH, REPORT_ROLES, getOrderReportSession };
