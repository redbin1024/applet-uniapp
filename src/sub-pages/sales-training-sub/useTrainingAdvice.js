import { computed, ref } from 'vue'
import { useFollowUpAiAdvice } from '../../composables/useFollowUpAiAdvice.js'

function text(value) {
  return typeof value === 'string' ? value.trim() : ''
}

function lines(value) {
  return (Array.isArray(value) ? value : [value]).map(text).filter(Boolean)
}

/** 将专家方案转成实战卡，未指定所属方案的通用话术单独展示。 */
export function buildAdviceCards(data, question) {
  if (!data) return []
  const plans = (data.issuePlans || []).filter(Boolean)
  const cards = plans.map((plan, index) => ({
    id: `answer-${index}`,
    scene: text(plan.scene) || '专家建议',
    title: text(plan.title) || text(plan.problem) || text(data.issueSummary) || question,
    quote: text(plan.evidence) || text(plan.quote),
    core: text(plan.core) || text(plan.summary),
    psych: text(plan.customerPsychology) || text(plan.psych) || text(plan.impact),
    logic: lines(plan.responseLogic || plan.logic),
    script: text(plan.talkTrack) || text(plan.script),
    plays: lines(plan.plays),
    taboo: lines(plan.taboos || plan.taboo).join('\n'),
    solution: text(plan.solution),
  }))

  const general = {
    id: 'answer-general',
    scene: '专家建议',
    title: text(data.issueSummary) || question,
    core: text(data.summary),
    plays: (data.suggestions || [])
      .map(item => [item.title, item.action].filter(Boolean).join('：'))
      .filter(Boolean),
    script: '',
  }
  const target = cards.length === 1 ? cards[0] : general
  if (target !== general) {
    target.core ||= general.core
    target.plays.push(...general.plays)
  }
  const seen = new Set(cards.map(card => card.script))
  for (const track of data.talkTracks || []) {
    const content = text(track.content)
    if (!content || seen.has(content)) continue
    seen.add(content)
    const card = cards.find(item => item.title === track.scenario) || target
    const label = track.scenario && track.scenario !== card.title ? track.scenario + '：' : ''
    card.script = [card.script, label + content].filter(Boolean).join('\n\n')
  }
  if (target === general) cards.push(general)
  return cards.filter(card =>
    card.core || card.psych || card.logic?.length || card.script || card.plays.length || card.taboo || card.solution,
  )
}

export function useTrainingAdvice() {
  const {
    followUpReport: report,
    analysisContext: submittedQuestion,
    openFollowUpAnalysis,
    closeFollowUpPanel,
    refreshFollowUpAnalysis,
  } = useFollowUpAiAdvice(() => 'sales-training', { useLocalCache: false })

  const question = ref('')
  const streaming = computed(() => report.value.status === 'streaming')
  const answers = computed(() => buildAdviceCards(report.value.data, submittedQuestion.value))
  const error = computed(() => {
    if (report.value.status === 'error') return report.value.error
    if (report.value.status === 'done' && !answers.value.length) return '暂未生成有效回答，请重试或换个问法'
    return ''
  })

  function ask() {
    const content = question.value.trim()
    if (!content || streaming.value) return false
    return openFollowUpAnalysis({ content, context: content })
  }

  function clear() {
    closeFollowUpPanel()
    question.value = ''
  }

  return { question, submittedQuestion, streaming, answers, error, ask, clear, retry: refreshFollowUpAnalysis }
}
