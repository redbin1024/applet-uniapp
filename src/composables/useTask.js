import { ref } from 'vue'

export function showFeedback(messageOrError, fallback = '操作失败') {
  if (messageOrError?.sessionExpired) return
  const message = typeof messageOrError === 'string'
    ? messageOrError
    : messageOrError?.message || messageOrError?.errMsg
  uni.showToast({ title: message || fallback, icon: 'none' })
}

export function useTask(task) {
  const pending = ref(false)
  async function run(...args) {
    if (pending.value) return
    pending.value = true
    try {
      return await task(...args)
    } catch (error) {
      showFeedback(error)
    } finally {
      pending.value = false
    }
  }
  return { pending, run }
}
