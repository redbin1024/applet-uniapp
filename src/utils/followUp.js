import { getSessionStore } from '../stores/session.js'

const MAX_FOLLOW_UP_LOG = 1000
const MAX_ISSUE_SUMMARY = 500
const AI_ALLOWED_ROLES = ['BOSS', 'ADMIN', 'SALES_MANAGER', 'APP_SUPER_ADMIN', 'SUPERADMIN', 'SALES']

/** 去除跟进文本首尾空白并确保返回字符串 */
export function normalizeFollowUpText(content) {
  return typeof content === 'string' ? content.trim() : ''
}

/** 导入的工作日志仅精确到日。只在展示时去掉与记录日期相同的日志前缀，保留原文供分析。 */
export function formatInternalFollowUp(row) {
  const notes = normalizeFollowUpText(row.notes)
  const date = row.followUpDate || ''
  const day = /^(\d{4}-(\d{2})-(\d{2}))(?:[ T]00:00:00(?:\.0+)?)?$/.exec(date)
  const prefix = /^(\d{1,2})([.-])(\d{1,2})(?:\s*工作日志[：:]\s*|\s+)/.exec(notes)
  if (day && prefix && Number(day[2]) === Number(prefix[1]) && Number(day[3]) === Number(prefix[3])) {
    const content = notes.slice(prefix[0].length)
    if (content && (prefix[2] === '-' || prefix[0].includes('工作日志'))) {
      return { ...row, displayDate: day[1], displayNotes: content }
    }
  }
  return { ...row, displayDate: date, displayNotes: notes }
}

/** 校验跟进原文与核心问题总结长度及必填约束 */
export function validateFollowUp(
  content,
  issueSummary,
  { max = MAX_FOLLOW_UP_LOG, optional = false, allowOmittedSummary = false } = {},
) {
  const text = normalizeFollowUpText(content)
  const summary = normalizeFollowUpText(issueSummary)
  if (optional && !text && !summary) return { ok: true, body: {} }
  if (!text) return { ok: false, message: '请填写跟进原文' }
  if (text.length > max) return { ok: false, message: `跟进原文最多 ${max} 字` }
  if (allowOmittedSummary && issueSummary === undefined) return { ok: true, body: { content: text } }
  if (!summary) return { ok: false, message: '请填写核心问题总结' }
  if (summary.length > MAX_ISSUE_SUMMARY) return { ok: false, message: `核心问题总结最多 ${MAX_ISSUE_SUMMARY} 字` }
  return { ok: true, body: { content: text, issueSummary: summary } }
}

/** 组装客户保存接口所需的跟进日志与问题总结字段 */
export function followUpSaveFields(content, issueSummary, optional = false) {
  const checked = validateFollowUp(content, issueSummary, { max: MAX_FOLLOW_UP_LOG, optional })
  if (!checked.ok) return checked
  return {
    ok: true,
    body: checked.body.content
      ? { followUpLog: checked.body.content, issueSummary: checked.body.issueSummary }
      : {},
  }
}

/**
 * 判断当前登录账号是否具备使用跟进 AI 总结的权限。
 *
 * @returns {boolean} 是否具备权限
 */
export function canUseFollowUpAi() {
  return getSessionStore().canUseFollowUpAi
}
