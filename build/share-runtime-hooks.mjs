import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const projectRoot = fileURLToPath(new URL('../', import.meta.url))
const pagesConfigPath = resolve(projectRoot, 'src/pages.json')

/** uni-app MINI_PROGRAM_PAGE_RUNTIME_HOOKS 中 onShareAppMessage(1<<1) | onShareTimeline(1<<2) 位掩码 */
export const SHARE_RUNTIME_HOOKS_FLAG = (1 << 1) | (1 << 2)

/**
 * 将路径统一转换为 POSIX 分隔符，便于跨平台精确匹配 Vite 模块 ID。
 *
 * @param {string} filePath 文件路径
 * @returns {string} 归一化后的路径
 */
function normalizePath(filePath) {
  return filePath.replace(/\\/g, '/')
}

/**
 * 读取 src/pages.json 中声明的全部主包与分包页面 .vue 绝对路径集合。
 *
 * @param {string} [configPath] pages.json 绝对路径
 * @returns {Set<string>} 页面 SFC 绝对路径集合
 */
export function collectPageSfcFiles(configPath = pagesConfigPath) {
  const config = JSON.parse(readFileSync(configPath, 'utf8'))
  const routes = (config.pages || [])
    .map(page => page.path)
    .concat(
      (config.subPackages || []).flatMap(group =>
        (group.pages || []).map(page => `${group.root}/${page.path}`),
      ),
    )
  return new Set(routes.map(route => normalizePath(resolve(projectRoot, 'src', `${route}.vue`))))
}

/**
 * Vite 后置插件：为所有页面 SFC 静态注入转发好友与分享朋友圈的 __runtimeHooks 位掩码。
 *
 * uni-app 编译微信小程序时仅扫描页面 .vue 源码中直接出现的 onShareAppMessage/onShareTimeline，
 * 当分享逻辑收敛在 composable 或全局 Mixin 时会缺失 __runtimeHooks。此处按位或补全，
 * 与全局分享 Mixin 形成编译期+运行时双保险，且完整保留 onPageScroll 等其他页面钩子。
 *
 * @returns {import('vite').Plugin} Vite 插件对象
 */
export function shareRuntimeHooks() {
  let pageFiles = new Set()

  return {
    name: 'jm-share-runtime-hooks',
    enforce: 'post',
    buildStart() {
      pageFiles = collectPageSfcFiles()
    },
    transform(source, id) {
      if (!id || id.includes('?')) return null
      if (!pageFiles.has(normalizePath(id))) return null
      if (!source.includes('_sfc_main')) return null

      return {
        code: `${source}\n;_sfc_main.__runtimeHooks = (_sfc_main.__runtimeHooks || 0) | ${SHARE_RUNTIME_HOOKS_FLAG};`,
        map: null,
      }
    },
  }
}
