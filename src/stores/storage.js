const memoryFallback = new Map()

/**
 * 判断当前运行环境是否提供 uni 同步存储 API。
 *
 * @returns {boolean} 可使用 uni 存储返回 true
 */
function hasUniStorage() {
  return (
    typeof uni !== 'undefined' &&
    typeof uni.getStorageSync === 'function' &&
    typeof uni.setStorageSync === 'function' &&
    typeof uni.removeStorageSync === 'function'
  )
}

/**
 * 读取指定键的持久化数据（单测或无 uni 环境自动降级为内存 Map）。
 *
 * @param {string} key 存储键名
 * @param {any} [fallback=''] 未命中时的默认返回值
 * @returns {any} 读取到的数据
 */
export function getStorageItem(key, fallback = '') {
  try {
    if (hasUniStorage()) {
      const value = uni.getStorageSync(key)
      return value === '' || value === undefined || value === null ? fallback : value
    }
    return memoryFallback.has(key) ? memoryFallback.get(key) : fallback
  } catch {
    return fallback
  }
}

/**
 * 写入指定键的持久化数据。
 *
 * @param {string} key 存储键名
 * @param {any} value 待写入的值
 * @returns {void}
 */
export function setStorageItem(key, value) {
  if (hasUniStorage()) {
    uni.setStorageSync(key, value)
  } else {
    memoryFallback.set(key, value)
  }
}

/**
 * 删除指定键的持久化数据。
 *
 * @param {string} key 存储键名
 * @returns {void}
 */
export function removeStorageItem(key) {
  if (hasUniStorage()) {
    uni.removeStorageSync(key)
  } else {
    memoryFallback.delete(key)
  }
}

/**
 * 清空内存降级存储（仅用于单元测试环境重置）。
 *
 * @returns {void}
 */
export function clearMemoryStorageFallback() {
  memoryFallback.clear()
}
