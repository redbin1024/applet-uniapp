import { computed, nextTick, ref, shallowRef } from 'vue'
import { fetchTrainingCards } from '../../api/salesTraining.js'

// 只固定筛选按钮的显示顺序，新增场景按首次出现的顺序排在后面。
const sceneOrder = [
  '价值塑造', '价格异议', '需求挖掘', '初次接触', '成交促成',
  '竞品对比', '犹豫拖延', '信任异议', '售后转介',
]

export function useTrainingCards(submittedQuestion) {
  const cards = shallowRef([])
  const loading = ref(false)
  const loadError = ref('')
  const scene = ref('')
  const systemOnly = ref(false)
  const expandedIds = ref({})
  const total = computed(() => cards.value.length)
  const systemTotal = computed(() => cards.value.filter(card => card.sys).length)
  const scenes = computed(() => {
    const names = new Set(cards.value.map(card => card.scene))
    return [...sceneOrder.filter(name => names.delete(name)), ...names]
  })
  const filteredCards = computed(() => cards.value.filter(card =>
    (!scene.value || card.scene === scene.value) && (!systemOnly.value || card.sys),
  ))
  let ready = false
  let disposed = false
  let initialCardId = ''

  async function loadCards(id = initialCardId) {
    if (loading.value || disposed) return
    initialCardId = id
    loading.value = true
    loadError.value = ''
    try {
      const rows = await fetchTrainingCards()
      if (!disposed) cards.value = rows
    } catch (error) {
      if (!disposed) loadError.value = error.message || '实战卡加载失败，请重试'
    } finally {
      loading.value = false
    }
    if (ready) await openInitialCard()
  }

  function onSelectScene(nextScene) {
    scene.value = nextScene
    systemOnly.value = false
    expandedIds.value = {}
  }

  function onToggleSystem() {
    scene.value = ''
    systemOnly.value = !systemOnly.value
    expandedIds.value = {}
  }

  /** 跨场景关联卡先恢复全部场景，再展开和定位。 */
  async function onOpenRelated(id) {
    if (disposed || submittedQuestion.value || !cards.value.some(card => card.id === id)) return
    if (!filteredCards.value.some(card => card.id === id)) onSelectScene('')
    expandedIds.value[id] = true
    await nextTick()
    if (!disposed && !submittedQuestion.value) {
      wx.pageScrollTo({ selector: `#card-${id}`, duration: 260 })
    }
  }

  // 页面渲染与接口响应可能以任意顺序完成。失败重试时保留路由中的卡片编号。
  function openInitialCard() {
    if (!initialCardId || loading.value || loadError.value) return
    const id = initialCardId
    initialCardId = ''
    return onOpenRelated(id)
  }

  function pageReady() {
    ready = true
    return openInitialCard()
  }

  function dispose() {
    disposed = true
  }

  return {
    total, systemTotal, scenes, scene, systemOnly, filteredCards, expandedIds, loading, loadError,
    loadCards, pageReady, dispose, onSelectScene, onToggleSystem, onOpenRelated,
  }
}
