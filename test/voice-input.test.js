import test from 'node:test'
import assert from 'node:assert/strict'
import {
  WECHAT_SI_UNAVAILABLE_MSG,
  createVoiceInputController,
  ensureRecordPermission,
  formatVoiceErrorMessage,
  mergeVoiceTranscript,
  resolveWechatSIManager,
} from '../src/utils/voiceInput.js'

test('mergeVoiceTranscript 正常拼接与按最大字数截断', () => {
  assert.deepEqual(mergeVoiceTranscript('', '  客户关心换房问题  ', 120), {
    text: '客户关心换房问题',
    truncated: false,
  })
  assert.deepEqual(mergeVoiceTranscript('客户已签约，', '希望原房连续入住', 120), {
    text: '客户已签约，希望原房连续入住',
    truncated: false,
  })
  assert.deepEqual(mergeVoiceTranscript('已有内容', '   ', 120), {
    text: '已有内容',
    truncated: false,
  })
  assert.deepEqual(mergeVoiceTranscript('12345', '67890', 8), {
    text: '12345678',
    truncated: true,
  })
})

test('resolveWechatSIManager 在插件缺失或抛错时安全返回 null', () => {
  assert.equal(resolveWechatSIManager(() => { throw new Error('plugin not found') }), null)
  assert.equal(resolveWechatSIManager(() => ({})), null)
  const fakeManager = { start() {}, stop() {} }
  const resolved = resolveWechatSIManager((name) => {
    assert.equal(name, 'WechatSI')
    return { getRecordRecognitionManager: () => fakeManager }
  })
  assert.equal(resolved, fakeManager)
})

test('formatVoiceErrorMessage 正确映射常见错误码', () => {
  assert.match(formatVoiceErrorMessage({ retcode: -30001 }), /麦克风权限/)
  assert.match(formatVoiceErrorMessage({ retcode: -30003 }), /时间太短/)
  assert.match(formatVoiceErrorMessage({ retcode: -30004 }), /网络异常/)
  assert.match(formatVoiceErrorMessage({ retcode: -30012 }), /未识别到有效语音/)
  assert.equal(formatVoiceErrorMessage({ errMsg: 'plugin not support' }), WECHAT_SI_UNAVAILABLE_MSG)
})

test('ensureRecordPermission 覆盖已授权、首次授权和拒绝后引导设置', async () => {
  const granted = await ensureRecordPermission({
    getSetting({ success }) {
      success({ authSetting: { 'scope.record': true } })
    },
  })
  assert.equal(granted.granted, true)

  const authorized = await ensureRecordPermission({
    getSetting({ success }) {
      success({ authSetting: {} })
    },
    authorize({ scope, success }) {
      assert.equal(scope, 'scope.record')
      success()
    },
  })
  assert.equal(authorized.granted, true)

  let modalOpened = false
  const reopened = await ensureRecordPermission({
    getSetting({ success }) {
      success({ authSetting: { 'scope.record': false } })
    },
    showModal({ success }) {
      modalOpened = true
      success({ confirm: true })
    },
    openSetting({ success }) {
      success({ authSetting: { 'scope.record': true } })
    },
  })
  assert.equal(modalOpened, true)
  assert.equal(reopened.granted, true)
})

test('createVoiceInputController 未开通插件时触发兜底弹窗且不抛异常', async () => {
  const modals = []
  const errors = []
  const ctrl = createVoiceInputController({
    pluginLoader: () => {
      throw new Error('WechatSI unavailable')
    },
    uniApi: {
      showModal(opts) {
        modals.push(opts)
      },
    },
  })

  const ok = await ctrl.start({
    targetId: 'problem',
    label: '跟进记录',
    baseText: '',
    maxLength: 120,
    onError(msg) {
      errors.push(msg)
    },
  })

  assert.equal(ok, false)
  assert.equal(modals.length, 1)
  assert.equal(modals[0].content, WECHAT_SI_UNAVAILABLE_MSG)
  assert.equal(errors[0], WECHAT_SI_UNAVAILABLE_MSG)
})

test('createVoiceInputController 完整识别流式更新、结果落盘与取消丢弃', async () => {
  const fakeManager = {
    startedWith: null,
    stoppedCount: 0,
    start(opts) {
      this.startedWith = opts
      this.onStart?.()
    },
    stop() {
      this.stoppedCount += 1
    },
  }
  const ctrl = createVoiceInputController({
    pluginLoader: () => ({ getRecordRecognitionManager: () => fakeManager }),
    uniApi: {
      getSetting({ success }) {
        success({ authSetting: { 'scope.record': true } })
      },
    },
  })

  const interimTexts = []
  const states = []
  let finalResult = null

  const ok = await ctrl.start({
    targetId: 'summary',
    label: '问题总结',
    baseText: '原记录：',
    maxLength: 50,
    onStateChange(st) {
      states.push(st.status)
    },
    onInterim(text) {
      interimTexts.push(text)
    },
    onResult(res) {
      finalResult = res
    },
  })

  assert.equal(ok, true)
  assert.equal(fakeManager.startedWith.lang, 'zh_CN')
  fakeManager.onRecognize({ result: '客户想提前入住' })
  assert.deepEqual(interimTexts, ['原记录：客户想提前入住'])

  ctrl.stop()
  fakeManager.onStop({ result: '客户想提前入住并保留原房' })
  assert.deepEqual(finalResult, {
    spoken: '客户想提前入住并保留原房',
    text: '原记录：客户想提前入住并保留原房',
    truncated: false,
    empty: false,
  })
  assert.equal(ctrl.getState().status, 'idle')
  assert.ok(states.includes('recording'))

  // 测试 cancel 后丢弃迟到回调
  let cancelledCallbackHit = false
  await ctrl.start({
    targetId: 'taboos',
    label: '禁忌',
    baseText: '',
    maxLength: 50,
    onResult() {
      cancelledCallbackHit = true
    },
  })
  ctrl.cancel()
  fakeManager.onStop({ result: '不应写入' })
  assert.equal(cancelledCallbackHit, false)
  assert.equal(ctrl.getState().status, 'idle')
})

test('createVoiceInputController 长按在权限异步返回前已松手时放弃启动录音', async () => {
  let startCalled = false
  let holding = true
  const fakeManager = {
    start() {
      startCalled = true
    },
    stop() {},
  }
  const ctrl = createVoiceInputController({
    pluginLoader: () => ({ getRecordRecognitionManager: () => fakeManager }),
    uniApi: {
      getSetting({ success }) {
        // 模拟权限查询异步返回前用户已松手
        setTimeout(() => {
          holding = false
          success({ authSetting: { 'scope.record': true } })
        }, 5)
      },
    },
  })

  const ok = await ctrl.start({
    targetId: 'problem',
    label: '跟进记录',
    baseText: '',
    maxLength: 120,
    shouldContinue: () => holding,
  })

  assert.equal(ok, false)
  assert.equal(startCalled, false)
  assert.equal(ctrl.getState().status, 'idle')
})
