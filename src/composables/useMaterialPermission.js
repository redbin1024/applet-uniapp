import { ref } from 'vue'
import { getMaterialOperationPermission } from '../api/material.js'

export const DEFAULT_MATERIAL_FORBIDDEN_MSG = '当前角色无权操作物料，请联系租户管理员'

/**
 * 解析权限预检接口正常响应，提取是否允许操作物料及提示文案。
 *
 * @param {any} result 权限预检接口返回值
 * @returns {{ allowed: boolean, message: string, isConfigError: boolean, sessionExpired: boolean }}
 */
export function resolveMaterialPermissionResult(result) {
  const allowed = Boolean(result?.data?.allowed)
  return {
    allowed,
    message: allowed ? '' : DEFAULT_MATERIAL_FORBIDDEN_MSG,
    isConfigError: false,
    sessionExpired: false,
  }
}

/**
 * 解析权限预检或写操作失败异常，识别 403 权限/配置错误与 401 会话过期。
 *
 * @param {any} error 异常对象
 * @returns {{ allowed: boolean, message: string, isForbidden: boolean, isConfigError: boolean, sessionExpired: boolean }}
 */
export function resolveMaterialPermissionError(error) {
  if (error?.sessionExpired) {
    return {
      allowed: false,
      message: '',
      isForbidden: false,
      isConfigError: false,
      sessionExpired: true,
    }
  }
  const statusCode = Number(error?.response?.statusCode ?? error?.response?.code ?? 0)
  const isForbidden = statusCode === 403
  const message = error?.message || (isForbidden ? DEFAULT_MATERIAL_FORBIDDEN_MSG : '物料权限校验失败，请稍后重试')
  return {
    allowed: false,
    message,
    isForbidden,
    isConfigError: isForbidden,
    sessionExpired: false,
  }
}

/**
 * 物料操作权限预检 composable，用于控制出库入口显隐与出库页访问拦截。
 *
 * @param {() => Promise<any>} [fetcher=getMaterialOperationPermission] 权限预检请求函数
 * @param {{ showToast?: (options: { title: string, icon: string }) => void }} [options]
 */
export function useMaterialPermission(fetcher = getMaterialOperationPermission, options = {}) {
  const canOperateMaterial = ref(false)
  const permissionChecked = ref(false)
  const permissionLoading = ref(false)
  const permissionError = ref('')
  let activeRequestId = 0

  const notify = options.showToast || ((payload) => {
    if (typeof uni !== 'undefined' && typeof uni.showToast === 'function') {
      uni.showToast(payload)
    }
  })

  /**
   * 发起权限预检并更新响应式状态；并发调用时仅采纳最后一次结果。
   *
   * @param {{ notifyOnConfigError?: boolean }} [params]
   * @returns {Promise<{ allowed: boolean, message: string, stale?: boolean }>}
   */
  async function checkPermission({ notifyOnConfigError = false } = {}) {
    const requestId = ++activeRequestId
    permissionLoading.value = true
    try {
      const response = await fetcher()
      if (requestId !== activeRequestId) {
        return { allowed: canOperateMaterial.value, message: permissionError.value, stale: true }
      }
      const parsed = resolveMaterialPermissionResult(response)
      canOperateMaterial.value = parsed.allowed
      permissionError.value = parsed.message
      permissionChecked.value = true
      return parsed
    } catch (error) {
      if (requestId !== activeRequestId) {
        return { allowed: canOperateMaterial.value, message: permissionError.value, stale: true }
      }
      const parsed = resolveMaterialPermissionError(error)
      canOperateMaterial.value = false
      permissionError.value = parsed.message
      permissionChecked.value = true
      if (notifyOnConfigError && parsed.isConfigError && parsed.message) {
        notify({ title: parsed.message, icon: 'none' })
      }
      return parsed
    } finally {
      if (requestId === activeRequestId) {
        permissionLoading.value = false
      }
    }
  }

  /**
   * 写操作被后端 403 拦截时，立即同步本地无权状态。
   *
   * @param {string} [message] 后端返回的权限错误提示
   * @returns {void}
   */
  function markForbidden(message = DEFAULT_MATERIAL_FORBIDDEN_MSG) {
    activeRequestId += 1
    canOperateMaterial.value = false
    permissionChecked.value = true
    permissionLoading.value = false
    permissionError.value = message || DEFAULT_MATERIAL_FORBIDDEN_MSG
  }

  return {
    canOperateMaterial,
    permissionChecked,
    permissionLoading,
    permissionError,
    checkPermission,
    markForbidden,
  }
}
