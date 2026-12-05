import { cpSync, existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const projectRoot = fileURLToPath(new URL('../', import.meta.url))
const vendorRoot = join(projectRoot, 'vendor-subpackages')
const CHART_SUBPACKAGE_ROOT = 'sub-pages/ec-canvas-sub'

/**
 * 读取并解析指定路径的 JSON 文件。
 *
 * @param {string} filePath 文件绝对路径
 * @returns {Record<string, any>} 解析后的 JSON 对象
 */
function readJson(filePath) {
  return JSON.parse(readFileSync(filePath, 'utf8'))
}

/**
 * 将对象以 2 空格缩进格式写入指定 JSON 文件。
 *
 * @param {string} filePath 文件绝对路径
 * @param {Record<string, any>} data 待写入数据
 * @returns {void}
 */
function writeJson(filePath, data) {
  writeFileSync(filePath, JSON.stringify(data, null, 2) + '\n')
}

/**
 * 保留 src/pages.json 中以 "/" 开头的分包异步化组件路径，避免 uni-app 改写为相对路径后无法跨分包加载。
 *
 * @param {string} output 编译产物根目录
 * @param {Record<string, any>} vueConfig src/pages.json 解析结果
 * @returns {void}
 */
function preserveAbsoluteUsingComponents(output, vueConfig) {
  const entries = (vueConfig.pages || [])
    .map(page => ({ route: page.path, usingComponents: page.style?.usingComponents }))
    .concat(
      (vueConfig.subPackages || []).flatMap(group =>
        (group.pages || []).map(page => ({
          route: `${group.root}/${page.path}`,
          usingComponents: page.style?.usingComponents,
        })),
      ),
    )

  for (const { route, usingComponents } of entries) {
    if (!usingComponents) continue
    const jsonPath = join(output, `${route}.json`)
    if (!existsSync(jsonPath)) continue
    const pageJson = readJson(jsonPath)
    let changed = false
    for (const [name, target] of Object.entries(usingComponents)) {
      if (typeof target === 'string' && target.startsWith('/') && pageJson.usingComponents?.[name] !== target) {
        pageJson.usingComponents = pageJson.usingComponents || {}
        pageJson.usingComponents[name] = target
        changed = true
      }
    }
    if (changed) writeJson(jsonPath, pageJson)
  }
}

/**
 * Vite 后置插件：同步独立 ECharts 图表分包与 sitemap 配置到微信小程序产物，确保主包体积保持在 2 MiB 以内。
 *
 * @returns {import('vite').Plugin} Vite 插件对象
 */
export function wxChartSubpackage() {
  return {
    name: 'jm-wx-chart-subpackage',
    apply: 'build',
    enforce: 'post',
    writeBundle: {
      order: 'post',
      handler(options) {
        const output = resolve(options.dir)
        const appPath = join(output, 'app.json')
        if (!existsSync(appPath)) return

        const chartSrc = join(vendorRoot, 'ec-canvas-sub')
        if (existsSync(chartSrc)) {
          cpSync(chartSrc, join(output, CHART_SUBPACKAGE_ROOT), { recursive: true })
        }

        const sitemapSrc = join(vendorRoot, 'sitemap.json')
        if (existsSync(sitemapSrc)) {
          cpSync(sitemapSrc, join(output, 'sitemap.json'))
        }

        const appJson = readJson(appPath)
        const subPackages = Array.isArray(appJson.subPackages) ? appJson.subPackages : []
        if (!subPackages.some(group => group.root === CHART_SUBPACKAGE_ROOT)) {
          subPackages.push({ root: CHART_SUBPACKAGE_ROOT, pages: [] })
          appJson.subPackages = subPackages
          writeJson(appPath, appJson)
        }

        const vueConfig = readJson(join(projectRoot, 'src/pages.json'))
        preserveAbsoluteUsingComponents(output, vueConfig)
      },
    },
  }
}
