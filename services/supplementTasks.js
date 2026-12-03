const { submitSupplement, getSupplement } = require('./customerFollowUpAdvice');

const limits = { title: 240, impact: 1000, action: 2000, talkTrack: 1000, successSignal: 1000 };
const tasks = new Map();
let session;
let storageKey;
let saved = [];

function payloadOf(plan, { allowMissingAction = false, allowMissingEvidence = false } = {}) {
  if (!plan || (!allowMissingEvidence && !plan.evidence?.trim())) return null;
  const body = {};
  for (const [field, max] of Object.entries(limits)) {
    const text = typeof plan[field] === 'string' ? plan[field].trim() : '';
    if (text.length > max) throw new Error(`方案字段超过 ${max} 字，请重新生成后提交`);
    if (text) body[field] = text;
  }
  if (!body.title || (!body.action && !allowMissingAction)) return null;
  if (!body.action) {
    const solution = typeof plan.solution === 'string' ? plan.solution.trim() : '';
    body.action = solution.length <= limits.action ? solution : '';
  }
  return body;
}

function taskFor(body) {
  const tenant = wx.getStorageSync('tenantId');
  const user = wx.getStorageSync('userId');
  const identity = JSON.stringify([tenant, user, wx.getStorageSync('token')]);
  if (session !== identity) {
    tasks.clear();
    session = identity;
    storageKey = tenant && user ? `aiSupplementRefs:${tenant}:${user}` : '';
    const stored = storageKey && wx.getStorageSync(storageKey);
    saved = Array.isArray(stored) ? stored : [];
  }
  const key = JSON.stringify([body.title, body.action]);
  if (!tasks.has(key)) {
    const ref = saved.find(item => item.key === key);
    tasks.set(key, { key, status: ref ? 'PENDING' : '', taskId: ref?.taskId || '', message: '', result: null });
  }
  return tasks.get(key);
}

// 仅保存重新定位任务所需的标题/动作键与任务号，不保存原文、报告或登录凭证。
function remember(task) {
  if (!storageKey || tasks.get(task.key) !== task) return;
  if (saved.find(item => item.key === task.key)?.taskId === task.taskId) return;
  saved = [{ key: task.key, taskId: task.taskId }, ...saved.filter(item => item.key !== task.key)].slice(0, 100);
  try { wx.setStorageSync(storageKey, saved); } catch (_) { /* 存储不可用时仍可在本会话继续查询。 */ }
}

async function advance(task, body, submit) {
  if (task.request) return task.request;
  task.message = '';
  const request = submit ? submitSupplement(body) : getSupplement(task.taskId);
  task.request = request.then(data => {
    if (!data?.taskId || !['PENDING', 'PROCESSING', 'SUCCEEDED', 'FAILED'].includes(data.status)) throw new Error('知识库任务响应异常');
    Object.assign(task, { status: data.status, taskId: data.taskId, message: data.status === 'FAILED' ? (data.message || '整理失败') : '', result: data.result || null });
    remember(task);
  }).catch(error => {
    task.message = error.message || '网络异常，请重试';
  }).finally(() => { task.request = null; });
  return task.request;
}
module.exports = { payloadOf, taskFor, advance };
