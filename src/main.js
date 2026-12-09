import { createSSRApp } from 'vue'
import App from './App.vue'
import { createGlobalShareMixin } from './composables/useShare.js'
import { pinia } from './stores/index.js'
import { getSessionStore } from './stores/session.js'

/**
 * 创建 uni-app Vue 3 应用实例并挂载全局共享 Pinia 与全页面统一分享配置。
 *
 * @returns {{ app: import('vue').App }} 应用对象
 */
export function createApp() {
  const app = createSSRApp(App)
  app.use(pinia)
  app.mixin(createGlobalShareMixin())
  getSessionStore()
  return { app }
}
