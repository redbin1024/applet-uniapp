const request = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');

async function getOrderReport(month, tenantId) {
  const response = await request.request(api.orderReport, month ? { month } : {}, 'json', 'GET', { 'X-Tenant-ID': tenantId });
  const body = response && response.data;
  if (body?.code !== 200) {
    const error = new Error(body?.msg || '报表请求失败');
    error.code = body?.code;
    throw error;
  }
  return body.data;
}

module.exports = { getOrderReport };
