/**
 * 微信小程序语音输入工具（基于微信官方「微信同声传译」插件 WechatSI）。
 *
 * 特点：
 * - 运行时惰性加载 `requirePlugin('WechatSI')`，未开通插件或非微信环境不会导致页面报错；
 * - 统一处理麦克风权限申请与被拒后的设置页引导；
 * - 支持在原有文本基础上实时流式追加识别结果，并按字段字数上限安全截断。
 */

export const WECHAT_SI_PLUGIN_NAME = 'WechatSI'

export const WECHAT_SI_UNAVAILABLE_TITLE = '暂无法使用语音输入'

export const WECHAT_SI_UNAVAILABLE_MSG =
  '未检测到「微信同声传译」插件或当前环境不支持语音识别。请确认已在小程序后台添加该插件并在手机微信真机中使用，也可直接点开键盘使用输入法自带语音输入。'

/**
 * 将原有文本与语音识别出的文字自然拼接，并按最大长度安全截断。
 *
 * @param {string} baseText 开始录音前输入框已有文本
 * @param {string} spokenText 语音识别结果文本
 * @param {number} [maxLength=0] 最大字数限制，0 或非正数表示不限制
 * @returns {{ text: string, truncated: boolean }} 合并结果与是否触发截断
 */
export function mergeVoiceTranscript(baseText, spokenText, maxLength = 0) {
  const base = typeof baseText === 'string' ? baseText : ''
  const spoken = typeof spokenText === 'string' ? spokenText.trim() : ''
  if (!spoken) {
    return { text: base, truncated: false }
  }
  const merged = base ? `${base}${spoken}` : spoken
  if (Number.isFinite(maxLength) && maxLength > 0 && merged.length > maxLength) {
    return {
      text: merged.slice(0, maxLength),
      truncated: true,
    }
  }
  return {
    text: merged,
    truncated: false,
  }
}

/**
 * 安全获取微信同声传译插件的语音识别管理器。
 *
 * @param {((name: string) => any) | null} [pluginLoader] 可选插件加载器（用于测试注入）
 * @returns {any | null} RecordRecognitionManager 实例或 null
 */
export function resolveWechatSIManager(pluginLoader = null) {
  const loader =
    typeof pluginLoader === 'function'
      ? pluginLoader
      : typeof requirePlugin === 'function'
        ? requirePlugin
        : typeof globalThis !== 'undefined' && typeof globalThis.requirePlugin === 'function'
          ? globalThis.requirePlugin
          : null

  if (!loader) return null

  try {
    const plugin = loader(WECHAT_SI_PLUGIN_NAME)
    if (!plugin || typeof plugin.getRecordRecognitionManager !== 'function') {
      return null
    }
    const manager = plugin.getRecordRecognitionManager()
    if (!manager || typeof manager.start !== 'function' || typeof manager.stop !== 'function') {
      return null
    }
    return manager
  } catch {
    return null
  }
}

/**
 * 将微信同声传译常见错误映射为清晰的中文提示文案。
 *
 * @param {any} err 错误对象
 * @returns {string} 中文错误提示
 */
export function formatVoiceErrorMessage(err) {
  const code = Number(err?.retcode ?? err?.errCode ?? err?.code)
  const rawMsg = String(err?.msg || err?.errMsg || '').trim()

  switch (code) {
    case -30001:
      return '录音启动失败，请检查麦克风权限后重试'
    case -30002:
      return '录音被系统中断，请重新尝试'
    case -30003:
      return '说话时间太短，请稍多说几个字'
    case -30004:
    case -30008:
      return '语音识别网络异常，请检查网络后重试'
    case -30005:
    case -30012:
      return '未识别到有效语音，请靠近麦克风清晰说话'
    case -30006:
      return '语音识别超时，请缩短单次说话时长重试'
    case -30011:
      return '当前正在语音识别中，请先停止后再试'
    case -40001:
      return '语音识别调用次数已达上限，请稍后再试'
    default:
      break
  }

  if (/auth\s*deny|authorize/i.test(rawMsg)) {
    return '未开启麦克风权限，请在小程序设置中允许使用麦克风'
  }
  if (/not\s*support|devtools|plugin/i.test(rawMsg)) {
    return WECHAT_SI_UNAVAILABLE_MSG
  }
  return rawMsg || '语音识别失败，请重试'
}

/**
 * 校验并申请微信小程序麦克风录音权限（scope.record）。
 *
 * @param {any} [uniApi] uni 对象（默认使用全局 uni）
 * @returns {Promise<{ granted: boolean, reason?: string }>} 授权结果
 */
export function ensureRecordPermission(uniApi = typeof uni !== 'undefined' ? uni : null) {
  if (!uniApi || typeof uniApi.getSetting !== 'function') {
    return Promise.resolve({ granted: true })
  }

  return new Promise((resolve) => {
    uniApi.getSetting({
      success(res) {
        const auth = res?.authSetting?.['scope.record']
        if (auth === true) {
          resolve({ granted: true })
          return
        }
        if (auth === false) {
          if (typeof uniApi.showModal !== 'function') {
            resolve({ granted: false, reason: 'denied' })
            return
          }
          uniApi.showModal({
            title: '需要麦克风权限',
            content: '语音输入需要使用麦克风录音，请在设置中开启「麦克风」权限。',
            confirmText: '去设置',
            cancelText: '暂不开启',
            success(modalRes) {
              if (!modalRes?.confirm || typeof uniApi.openSetting !== 'function') {
                resolve({ granted: false, reason: 'denied' })
                return
              }
              uniApi.openSetting({
                success(settingRes) {
                  resolve({
                    granted: Boolean(settingRes?.authSetting?.['scope.record']),
                    reason: settingRes?.authSetting?.['scope.record'] ? undefined : 'denied',
                  })
                },
                fail() {
                  resolve({ granted: false, reason: 'denied' })
                },
              })
            },
            fail() {
              resolve({ granted: false, reason: 'denied' })
            },
          })
          return
        }

        if (typeof uniApi.authorize !== 'function') {
          resolve({ granted: true })
          return
        }
        uniApi.authorize({
          scope: 'scope.record',
          success() {
            resolve({ granted: true })
          },
          fail() {
            resolve({ granted: false, reason: 'denied' })
          },
        })
      },
      fail() {
        // 读取权限列表失败时不阻塞，交由插件启动时触发原生授权
        resolve({ granted: true })
      },
    })
  })
}

/**
 * 创建语音输入会话控制器，供表单多个输入框共用一个识别管理器实例。
 *
 * @param {object} [options] 配置项
 * @param {((name: string) => any) | null} [options.pluginLoader] 自定义插件加载器
 * @param {any} [options.uniApi] uni 对象
 * @param {number} [options.duration=60000] 单次最长录音毫秒数（微信同声传译上限 60000）
 * @param {string} [options.lang='zh_CN'] 识别语言
 * @returns {object} 控制器实例
 */
export function createVoiceInputController(options = {}) {
  const {
    pluginLoader = null,
    uniApi = typeof uni !== 'undefined' ? uni : null,
    duration = 60000,
    lang = 'zh_CN',
  } = options

  let manager = null
  let activeSession = null
  let status = 'idle' // 'idle' | 'starting' | 'recording' | 'stopping'
  let sessionSeq = 0

  function emitState(nextStatus, session = activeSession, extra = {}) {
    status = nextStatus
    const cb = session?.onStateChange
    if (typeof cb === 'function') {
      cb({
        status: nextStatus,
        targetId: session?.targetId || '',
        label: session?.label || '',
        interimText: extra.interimText ?? session?.lastRecognized ?? '',
      })
    }
  }

  function showUnavailableFallback() {
    if (uniApi && typeof uniApi.showModal === 'function') {
      uniApi.showModal({
        title: WECHAT_SI_UNAVAILABLE_TITLE,
        content: WECHAT_SI_UNAVAILABLE_MSG,
        showCancel: false,
        confirmText: '知道了',
      })
    } else if (uniApi && typeof uniApi.showToast === 'function') {
      uniApi.showToast({ title: WECHAT_SI_UNAVAILABLE_TITLE, icon: 'none' })
    }
  }

  function bindManager(inst) {
    inst.onStart = () => {
      if (!activeSession) return
      emitState('recording', activeSession, { interimText: '' })
    }

    inst.onRecognize = (res) => {
      const session = activeSession
      if (!session || session.cancelled) return
      const spoken = String(res?.result || '').trim()
      if (!spoken) return
      session.lastRecognized = spoken
      const merged = mergeVoiceTranscript(session.baseText, spoken, session.maxLength)
      if (typeof session.onInterim === 'function') {
        session.onInterim(merged.text, { spoken, truncated: merged.truncated })
      }
      emitState('recording', session, { interimText: spoken })
    }

    inst.onStop = (res) => {
      const session = activeSession
      activeSession = null
      status = 'idle'
      if (!session) return
      if (session.cancelled) {
        emitState('idle', session, { interimText: '' })
        return
      }
      const spoken = String(res?.result || session.lastRecognized || '').trim()
      const merged = mergeVoiceTranscript(session.baseText, spoken, session.maxLength)
      emitState('idle', session, { interimText: '' })
      if (typeof session.onResult === 'function') {
        session.onResult({
          spoken,
          text: merged.text,
          truncated: merged.truncated,
          empty: !spoken,
        })
      }
    }

    inst.onError = (err) => {
      const session = activeSession
      activeSession = null
      status = 'idle'
      if (!session) return
      const msg = formatVoiceErrorMessage(err)
      emitState('idle', session, { interimText: '' })
      if (!session.cancelled && typeof session.onError === 'function') {
        session.onError(msg, err)
      }
    }
  }

  /**
   * 启动指定输入框的语音识别。
   *
   * @param {object} params 启动参数
   * @param {string} params.targetId 输入框唯一标识
   * @param {string} [params.label] 输入框中文名
   * @param {string} [params.baseText] 录音前已有内容
   * @param {number} [params.maxLength] 最大字数限制
   * @param {(text: string, meta: any) => void} [params.onInterim] 实时识别回调
   * @param {(result: any) => void} [params.onResult] 识别完成回调
   * @param {(message: string, err?: any) => void} [params.onError] 识别异常回调
   * @param {(state: any) => void} [params.onStateChange] 状态变化回调
   * @param {() => boolean} [params.shouldContinue] 异步权限校验后检查是否仍应启动（防长按提前松手竞态）
   * @returns {Promise<boolean>} 是否成功启动
   */
  async function start(params = {}) {
    const seq = ++sessionSeq
    if (!manager) {
      manager = resolveWechatSIManager(pluginLoader)
      if (manager) bindManager(manager)
    }

    if (!manager) {
      showUnavailableFallback()
      if (typeof params.onError === 'function') {
        params.onError(WECHAT_SI_UNAVAILABLE_MSG)
      }
      return false
    }

    // 如果当前已有未结束的录音会话，先停止旧会话
    if (activeSession && status !== 'idle') {
      stop()
    }

    const perm = await ensureRecordPermission(uniApi)
    if (seq !== sessionSeq) return false
    if (typeof params.shouldContinue === 'function' && !params.shouldContinue()) {
      return false
    }
    if (!perm.granted) {
      const msg = '未获得麦克风权限，无法进行语音输入'
      if (typeof params.onError === 'function') params.onError(msg)
      return false
    }

    activeSession = {
      targetId: String(params.targetId || ''),
      label: String(params.label || ''),
      baseText: String(params.baseText || ''),
      maxLength: Number(params.maxLength) || 0,
      lastRecognized: '',
      cancelled: false,
      onInterim: params.onInterim,
      onResult: params.onResult,
      onError: params.onError,
      onStateChange: params.onStateChange,
    }

    emitState('starting', activeSession, { interimText: '' })
    try {
      manager.start({ duration, lang })
      // 部分基础库/插件实现可能不触发 onStart，直接切入 recording 态避免按钮卡住
      if (activeSession && status === 'starting') {
        emitState('recording', activeSession, { interimText: '' })
      }
      return true
    } catch (err) {
      const session = activeSession
      activeSession = null
      const msg = formatVoiceErrorMessage(err)
      emitState('idle', session, { interimText: '' })
      if (msg === WECHAT_SI_UNAVAILABLE_MSG) {
        showUnavailableFallback()
      }
      if (typeof session?.onError === 'function') {
        session.onError(msg, err)
      }
      return false
    }
  }

  /**
   * 正常结束当前录音并等待插件输出最终文本。
   *
   * @returns {void}
   */
  function stop() {
    if (!manager || !activeSession) return
    emitState('stopping', activeSession)
    try {
      manager.stop()
    } catch {
      const session = activeSession
      activeSession = null
      emitState('idle', session, { interimText: '' })
    }
  }

  /**
   * 取消当前录音且丢弃回调结果（如弹窗关闭时调用）。
   *
   * @returns {void}
   */
  function cancel() {
    sessionSeq += 1
    const session = activeSession
    if (!session) return
    session.cancelled = true
    activeSession = null
    status = 'idle'
    if (manager) {
      try {
        manager.stop()
      } catch {
        // 忽略停止异常
      }
    }
    emitState('idle', session, { interimText: '' })
  }

  /**
   * 返回当前活动状态快照。
   *
   * @returns {{ status: string, targetId: string, label: string }} 状态对象
   */
  function getState() {
    return {
      status,
      targetId: activeSession?.targetId || '',
      label: activeSession?.label || '',
    }
  }

  return {
    start,
    stop,
    cancel,
    destroy: cancel,
    getState,
  }
}
