export const AI_LOADING_STAGES = Object.freeze([
  '客户心理分析中',
  '应对逻辑思考中',
  '禁忌思考中',
  '对应解决方案思考中',
  '推荐话术思考中',
])

export const AI_LOADING_STAGE_INTERVAL_MS = 3500

/**
 * 根据当前推进步数获取激活阶段索引与提示文案。
 * 单向前进不循环，到达最后阶段后保持停留。
 *
 * @param {number} step 推进步数（从 0 递增）
 * @returns {{ index: number, text: string }} 当前阶段索引与文案
 */
export function getAiLoadingStage(step = 0) {
  const safeStep = Number.isFinite(step) && step >= 0 ? Math.floor(step) : 0
  const index = Math.min(safeStep, AI_LOADING_STAGES.length - 1)
  return {
    index,
    text: AI_LOADING_STAGES[index],
  }
}
