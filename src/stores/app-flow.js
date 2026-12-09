import { defineStore } from 'pinia'
import { pinia } from './index.js'

/**
 * 跨页面临时流转状态 Store（纯内存响应式，不写入本地缓存，退出登录自动重置）。
 */
export const useAppFlowStore = defineStore('appFlow', {
  state: () => ({
    roomNeedRefresh: false,
    customerOperateDraft: null,
    activeEventId: '',
    signatureImage: '',
    knowledgeTrainDraft: null,
  }),
  actions: {
    /**
     * 标记房态页返回时需要重新拉取数据。
     *
     * @returns {void}
     */
    markRoomRefresh() {
      this.roomNeedRefresh = true
    },

    /**
     * 消费房态页刷新标记并返回此前是否需要刷新。
     *
     * @returns {boolean} 是否需要刷新房态
     */
    consumeRoomRefresh() {
      const shouldRefresh = this.roomNeedRefresh
      this.roomNeedRefresh = false
      return shouldRefresh
    },

    /**
     * 保存新增客户与标签页之间的临时跟进草稿。
     *
     * @param {Record<string, any> | null} draft 跟进草稿对象
     * @returns {void}
     */
    setCustomerOperateDraft(draft) {
      this.customerOperateDraft = draft && typeof draft === 'object' ? { ...draft } : null
    },

    /**
     * 清除临时客户跟进草稿。
     *
     * @returns {void}
     */
    clearCustomerOperateDraft() {
      this.customerOperateDraft = null
    },

    /**
     * 记录当前客户访问埋点事件 ID。
     *
     * @param {string | number} eventId 事件 ID
     * @returns {void}
     */
    setActiveEventId(eventId) {
      this.activeEventId = eventId == null ? '' : String(eventId)
    },

    /**
     * 消费当前埋点事件 ID 并在读取后清空。
     *
     * @returns {string} 事件 ID
     */
    consumeActiveEventId() {
      const id = this.activeEventId
      this.activeEventId = ''
      return id
    },

    /**
     * 保存当前流程中的手写签名临时图片路径。
     *
     * @param {string} imagePath 签名图片路径
     * @returns {void}
     */
    setSignatureImage(imagePath) {
      this.signatureImage = imagePath || ''
    },

    /**
     * 清空手写签名临时图片路径。
     *
     * @returns {void}
     */
    clearSignatureImage() {
      this.signatureImage = ''
    },

    /**
     * 暂存跳转到专属模型补充训练页时的初始草稿与 AI 分析素材。
     *
     * @param {Record<string, any> | null} draft 训练页初始化草稿
     * @returns {void}
     */
    setKnowledgeTrainDraft(draft) {
      this.knowledgeTrainDraft = draft && typeof draft === 'object' ? { ...draft } : null
    },

    /**
     * 读取并消费专属模型补充训练页初始化草稿。
     *
     * @returns {Record<string, any> | null} 初始化草稿
     */
    consumeKnowledgeTrainDraft() {
      const draft = this.knowledgeTrainDraft
      this.knowledgeTrainDraft = null
      return draft
    },

    /**
     * 重置全部跨页面临时流转状态（用于切换账号或登出）。
     *
     * @returns {void}
     */
    reset() {
      this.roomNeedRefresh = false
      this.customerOperateDraft = null
      this.activeEventId = ''
      this.signatureImage = ''
      this.knowledgeTrainDraft = null
    },
  },
})

/**
 * 在非组件模块中获取全局唯一的 appFlow Store 实例。
 *
 * @returns {ReturnType<typeof useAppFlowStore>} appFlow Store 实例
 */
export function getAppFlowStore() {
  return useAppFlowStore(pinia)
}
