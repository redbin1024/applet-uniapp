import { defineConfig } from 'vite'
import { wxWatch } from './build/wx-watch.mjs'
import uniPlugin from '@dcloudio/vite-plugin-uni'
import { shareRuntimeHooks } from './build/share-runtime-hooks.mjs'
import { wxChartSubpackage } from './build/wx-chart-subpackage.mjs'

const NATIVE_WX_COMPONENTS = new Set(['report-chart', 'ec-canvas'])

/**
 * 判断模板标签是否为需要透传原生属性的微信小程序分包图表组件。
 *
 * @param {string} tag 模板中的组件标签名
 * @returns {boolean} 若为原生分包图表组件返回 true
 */
function isNativeWxComponent(tag) {
  return NATIVE_WX_COMPONENTS.has(tag)
}

export default defineConfig({
  plugins: [
    (uniPlugin.default ?? uniPlugin)({
      vueOptions: {
        template: {
          compilerOptions: {
            isCustomElement: isNativeWxComponent,
          },
        },
      },
    }),
    shareRuntimeHooks(),
    wxChartSubpackage(),
    wxWatch(),
  ],
})
