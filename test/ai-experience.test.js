import assert from 'node:assert/strict'
import test from 'node:test'
import { useFollowUpAiAdvice } from '../src/composables/useFollowUpAiAdvice.js'
import { getSessionStore } from '../src/stores/session.js'
import { clearMemoryStorageFallback } from '../src/stores/storage.js'

test('体验模式支持无登录态直接发起 AI 分析（不带 Authorization），已登录时复用当前令牌', async () => {
  clearMemoryStorageFallback()
  const session = getSessionStore()
  session.logout()

  const capturedRequests = []
  const toasts = []
  const originalUni = globalThis.uni
  globalThis.uni = {
    getSystemInfoSync: () => ({ SDKVersion: '2.0.0' }),
    showToast: opts => toasts.push(opts),
    reLaunch() {
      throw new Error('免登录体验模式不应触发 reLaunch')
    },
    request(options) {
      capturedRequests.push(options)
      setTimeout(() => {
        options.success({
          statusCode: 200,
          data: {
            code: 200,
            data: {
              issueSummary: '想先留房跟家人商量',
              issuePlans: [
                {
                  problem: '想先留房跟家人商量',
                  customerPsychology: '担心草率决定，需要家人背书',
                  responseLogic: ['先肯定理性决策', '明确留房时效与核心顾虑'],
                  taboos: '避免强行逼单',
                  solution: '约定次日回访并发送房型对比资料',
                },
              ],
              talkTracks: [{ scenario: '跟进回访', objective: '确认决策人顾虑', content: '您可以先和家人商量，我帮您把房型明细发您参考。' }],
            },
          },
        })
      }, 0)
      return { abort() {} }
    },
  }

  try {
    const ai = useFollowUpAiAdvice(() => 'public-experience', {
      publicMode: true,
      requireSummary: true,
    })

    assert.equal(ai.followUpAiEnabled.value, true)

    // 缺少核心问题总结时应拦截
    const rejected = ai.openFollowUpAnalysis({ content: '客户说想回家商量', issueSummary: '' })
    assert.equal(rejected, false)
    assert.equal(toasts.at(-1)?.title, '请填写核心问题总结')

    // 填写完整问题与总结后可直接发起免登录分析
    const started = ai.openFollowUpAnalysis({
      content: '客户说想先留房，回去跟老公商量后再定。',
      issueSummary: '想先留房跟家人商量',
      context: '想先留房跟家人商量',
    })
    assert.equal(started, true)
    assert.equal(ai.followUpPanelVisible.value, true)

    await new Promise(resolve => setTimeout(resolve, 25))

    assert.equal(capturedRequests.length, 1)
    assert.equal(capturedRequests[0].header.Authorization, undefined)
    assert.deepEqual(capturedRequests[0].data, {
      content: '客户说想先留房，回去跟老公商量后再定。',
      issueSummary: '想先留房跟家人商量',
    })
    assert.equal(ai.followUpReport.value.status, 'done')
    assert.equal(ai.followUpReport.value.data.issuePlans.length, 1)
    assert.equal(ai.followUpReport.value.data.talkTracks.length, 1)
  } finally {
    session.logout()
    if (originalUni === undefined) delete globalThis.uni
    else globalThis.uni = originalUni
  }
})

test('免登录体验模式遇到 401 时不强行跳回登录页，而是原地展示错误提示', async () => {
  clearMemoryStorageFallback()
  const session = getSessionStore()
  session.logout()

  let reLaunched = false
  const originalUni = globalThis.uni
  globalThis.uni = {
    getSystemInfoSync: () => ({ SDKVersion: '2.0.0' }),
    showToast() {},
    reLaunch() {
      reLaunched = true
    },
    request(options) {
      setTimeout(() => {
        options.success({
          statusCode: 401,
          data: { code: 401, msg: '未授权访问' },
        })
      }, 0)
      return { abort() {} }
    },
  }

  try {
    const ai = useFollowUpAiAdvice(() => 'public-experience', {
      publicMode: true,
      requireSummary: true,
    })

    const started = ai.openFollowUpAnalysis({
      content: '客户嫌价格偏高，想对比其他门店。',
      issueSummary: '嫌价格贵想对比',
    })
    assert.equal(started, true)

    await new Promise(resolve => setTimeout(resolve, 25))

    assert.equal(reLaunched, false)
    assert.equal(ai.followUpReport.value.status, 'error')
    assert.equal(ai.followUpReport.value.error, '未授权访问')
  } finally {
    if (originalUni === undefined) delete globalThis.uni
    else globalThis.uni = originalUni
  }
})
