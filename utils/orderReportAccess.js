const ORDER_REPORT_PATH = '/sub-pages/sales-section-sub/order-report/index';
const REPORT_ROLES = ['BOSS', 'ADMIN', 'SALES_MANAGER', 'APP_SUPER_ADMIN', 'SUPERADMIN', 'SALES'];

function getOrderReportSession() {
  const role = wx.getStorageSync('roleCode');
  const token = wx.getStorageSync('token');
  const tenantId = wx.getStorageSync('tenantId');
  if (!token || !tenantId || !REPORT_ROLES.includes(role)) return null;
  return { token, tenantId: String(tenantId), role };
}

module.exports = { ORDER_REPORT_PATH, REPORT_ROLES, getOrderReportSession };
