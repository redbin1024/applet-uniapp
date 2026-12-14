import assert from 'node:assert/strict'
import test from 'node:test'
import { AI_LOADING_STAGES, getAiLoadingStage } from '../src/utils/aiLoadingStages.js'

test('AI 分析加载阶段按约定顺序单向前进且不循环', () => {
  assert.deepEqual(AI_LOADING_STAGES, [
    '客户心理分析中',
    '应对逻辑思考中',
    '禁忌思考中',
    '对应解决方案思考中',
    '推荐话术思考中',
  ])
  assert.deepEqual(getAiLoadingStage(0), { index: 0, text: '客户心理分析中' })
  assert.deepEqual(getAiLoadingStage(1), { index: 1, text: '应对逻辑思考中' })
  assert.deepEqual(getAiLoadingStage(2), { index: 2, text: '禁忌思考中' })
  assert.deepEqual(getAiLoadingStage(3), { index: 3, text: '对应解决方案思考中' })
  assert.deepEqual(getAiLoadingStage(4), { index: 4, text: '推荐话术思考中' })
  assert.deepEqual(getAiLoadingStage(5), { index: 4, text: '推荐话术思考中' })
  assert.deepEqual(getAiLoadingStage(99), { index: 4, text: '推荐话术思考中' })
  assert.deepEqual(getAiLoadingStage(-1), { index: 0, text: '客户心理分析中' })
})
