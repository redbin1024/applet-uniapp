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
  const session = getSessionStore()
  app.mixin({
    onShow() {
      if (this?.$mpType && this.$mpType !== 'page') return
      const route = getCurrentPages().slice(-1)[0]?.route
      if (!route || !session.token || route === 'pages/freshIndex/index') return
      if (!session.internal && !route.startsWith('sub-pages/internal/')) return
      const common = [
        'pages/install/index',
        'pages/newLogin/login/login',
        'sub-pages/sales-section-sub/salesSection/followUp/index',
      ]
      const staff = /^pages\/newLogin\/(employeeManagement|addEmployee|employeDetails|employeExamine)\//
      const report =
        /^sub-pages\/analysis-sub\/(overview|employeeAnalysis|dataAnalysis|channelAnalys)\/index$/.test(route)
      if (
        session.internal &&
        (common.includes(route) ||
          route.startsWith('sub-pages/internal/') ||
          (staff.test(route) && session.isSalesAdmin) ||
          (report &&
            (session.isSalesAdmin || session.role === 'SALES_MANAGER') &&
            (session.role !== 'SALES_MANAGER' || /\/(overview|dataAnalysis)\//.test(route))))
      )
        return
      uni.reLaunch({ url: '/pages/freshIndex/index' })
    },
  })
  return { app }
}
