import { ref } from 'vue'

export function showFeedback(error, fallback = '操作失败') {
  if (error?.sessionExpired) return
  uni.showToast({ title: error?.message || error?.errMsg || fallback, icon: 'none' })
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
