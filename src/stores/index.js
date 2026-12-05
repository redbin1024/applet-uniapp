import { createPinia } from 'pinia'

/**
 * 全局共享 Pinia 实例，供主应用挂载及非组件模块安全访问 Store。
 */
export const pinia = createPinia()
