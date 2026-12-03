const request = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');

async function requestReport(path, data, tenantId, method = 'GET') {
  const response = await request.request(`${api.orderReport}${path}`, data, 'json', method,
    { 'X-Tenant-ID': tenantId }, { rejectAuthFailure: true });
  const body = response && response.data;
  if (body?.code !== 200) {
    const error = new Error(body?.msg || '看板请求失败');
    error.code = body?.code;
    throw error;
  }
  return body.data;
}

function getOrderReport(month, tenantId) {
  return requestReport('', month ? { month } : {}, tenantId);
}

function getOrderReportQuestions(tenantId) {
  return requestReport('/questions', {}, tenantId);
}

function interpretOrderReport(question, month, metric, tenantId) {
  const data = { question };
  if (month) data.month = month;
  if (metric) data.metric = metric;
  return requestReport('/interpret', data, tenantId, 'POST');
}

module.exports = { getOrderReport, getOrderReportQuestions, interpretOrderReport };
