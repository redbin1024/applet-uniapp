import { onScopeDispose, ref, shallowRef } from 'vue'
import { getNursingCustomers, getNursingStats } from '../api/workbench.js'
import { showFeedback } from './useTask.js'

export function useNursingDashboard() {
  const keyword = ref('')
  const customers = shallowRef([])
  const stats = shallowRef(null)
  let timer
  let searchGeneration = 0
  let statsGeneration = 0

  async function loadCustomers(generation) {
    try {
      const result = await getNursingCustomers(keyword.value.trim())
      if (generation === searchGeneration) customers.value = result
    } catch (error) {
      if (generation === searchGeneration) showFeedback(error)
    }
  }

  function search(value) {
    keyword.value = value
    clearTimeout(timer)
    const generation = ++searchGeneration
    timer = setTimeout(() => loadCustomers(generation), 300)
  }

  async function refresh() {
    clearTimeout(timer)
    loadCustomers(++searchGeneration)
    const generation = ++statsGeneration
    try {
      const result = await getNursingStats()
      if (generation === statsGeneration) stats.value = result
    } catch (error) {
      if (generation === statsGeneration) showFeedback(error)
    }
  }

  onScopeDispose(() => {
    clearTimeout(timer)
    searchGeneration++
    statsGeneration++
  })

  return { keyword, customers, stats, search, refresh }
}
