import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Script } from 'node:vm'

const root = resolve(process.argv[2] || 'dist/build/mp-weixin')
const projectRoot = fileURLToPath(new URL('../', import.meta.url))
const CHART_SUBPACKAGE_ROOT = 'sub-pages/ec-canvas-sub'

/**
 * 读取并解析指定路径的 JSON 文件。
 *
 * @param {string | URL} path 文件路径或 URL
 * @returns {Record<string, any>} 解析后的 JSON 对象
 */
function readJson(path) {
  return JSON.parse(readFileSync(path, 'utf8'))
}

/**
 * 递归收集指定目录下的全部普通文件路径（忽略隐藏文件与本地私有配置）。
 *
 * @param {string} directory 目录路径
 * @returns {string[]} 文件绝对路径数组
 */
function collectFiles(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    if (entry.name.startsWith('.') || entry.name === 'project.private.config.json') return []
    const path = join(directory, entry.name)
    return entry.isDirectory() ? collectFiles(path) : [path]
  })
}

/**
 * 提取编译后 app.json 中的完整页面路由列表。
 *
 * @param {Record<string, any>} config app.json 配置对象
 * @returns {string[]} 路由列表
 */
function routesOfCompiled(config) {
  return (config.pages || []).concat(
    (config.subPackages || []).flatMap(group => (group.pages || []).map(page => `${group.root}/${page}`)),
  )
}

/**
 * 提取 src/pages.json 中声明的完整页面路由列表。
 *
 * @param {Record<string, any>} config src/pages.json 配置对象
 * @returns {string[]} 路由列表
 */
function routesOfVueConfig(config) {
  return (config.pages || [])
    .map(page => page.path)
    .concat(
      (config.subPackages || []).flatMap(group =>
        (group.pages || []).map(page => `${group.root}/${page.path}`),
      ),
    )
}

const app = readJson(join(root, 'app.json'))
const vue = readJson(new URL('../src/pages.json', import.meta.url))
const files = collectFiles(root)
const groups = app.subPackages || []
const routes = routesOfCompiled(app)
const expectedRoutes = routesOfVueConfig(vue)
const failures = []

/**
 * 断言指定条件成立，不成立时将错误信息追加到失败列表。
 *
 * @param {boolean} condition 校验条件
 * @param {string} message 失败提示信息
 * @returns {void}
 */
function assert(condition, message) {
  if (!condition) failures.push(message)
}

/**
 * 检查单个页面或组件 JSON 中声明的所有 usingComponents 是否指向真实存在的产物组件。
 *
 * @param {string} configPath JSON 文件绝对路径
 * @returns {void}
 */
function checkComponents(configPath) {
  const components = readJson(configPath).usingComponents || {}
  for (const reference of Object.values(components)) {
    if (reference.includes('://')) continue
    const component = reference.startsWith('/')
      ? join(root, reference)
      : reference.startsWith('.')
        ? resolve(dirname(configPath), reference)
        : join(root, 'miniprogram_npm', reference)
    const candidates = [component, resolve(dirname(configPath), reference)]
    assert(
      candidates.some(path => existsSync(path + '.json')),
      `${relative(root, configPath)} 引用了不存在的组件 ${reference}`,
    )
  }
}

assert(!existsSync(join(projectRoot, 'native')), '检测到残留的 native 目录，请保持纯 Vue 3 工程结构')
assert(new Set(routes).size === routes.length, '构建产物存在重复路由')
assert(
  routes.slice().sort().join('\n') === expectedRoutes.slice().sort().join('\n'),
  '构建产物与 src/pages.json 路由清单不一致',
)

for (const route of routes) {
  for (const extension of ['.js', '.json', '.wxml', '.wxss']) {
    assert(existsSync(join(root, route + extension)), `路由缺少文件 ${route}${extension}`)
  }
  const pageJsPath = join(root, route + '.js')
  if (existsSync(pageJsPath)) {
    const pageJs = readFileSync(pageJsPath, 'utf8')
    assert(pageJs.includes('__runtimeHooks'), `页面缺少分享运行时钩子标记 ${route}.js`)
  }
}

for (const cover of [
  'static/assets/share/not-login-cover.jpg',
  'static/assets/share/room-system-cover.jpg',
]) {
  assert(existsSync(join(root, cover)), `构建产物缺少转发封面图片 ${cover}`)
}

for (const { path } of vue.pages || []) {
  assert(app.pages.includes(path), `Vue 页面缺少主包路由 ${path}`)
}

for (const group of vue.subPackages || []) {
  const target = groups.find(item => item.root === group.root)
  assert(target, `Vue 分包缺少路由配置 ${group.root}`)
  if (!target) continue
  for (const { path } of group.pages || []) {
    const full = `${group.root}/${path}`
    assert(target.pages.includes(path), `Vue 分包缺少路由 ${full}`)
  }
}

const chartGroup = groups.find(item => item.root === CHART_SUBPACKAGE_ROOT)
assert(Boolean(chartGroup), `缺少独立图表分包配置 ${CHART_SUBPACKAGE_ROOT}`)
assert(
  existsSync(join(root, CHART_SUBPACKAGE_ROOT, 'report-chart/index.json')),
  `缺少图表组件产物 ${CHART_SUBPACKAGE_ROOT}/report-chart/index.json`,
)

for (const file of files.filter(path => path.endsWith('.json'))) {
  checkComponents(file)
}

// 微信按普通脚本加载主包和分包，直接复制的原生组件也不能残留 ES 模块语法。
for (const file of files.filter(path => path.endsWith('.js'))) {
  const path = relative(root, file)
  try {
    new Script(readFileSync(file, 'utf8'), { filename: path })
  } catch (error) {
    failures.push(`微信小程序脚本语法错误 ${path} ${error.message}`)
  }
}

const mainSize = files.reduce((total, file) => {
  const path = relative(root, file)
  return total + (groups.some(group => path.startsWith(group.root + '/')) ? 0 : statSync(file).size)
}, 0)
assert(mainSize <= 2 * 1024 * 1024, '主包源文件体积超过 2 MiB')

if (failures.length) {
  console.error(failures.join('\n'))
  process.exitCode = 1
} else {
  console.log(
    `${routes.length} 条纯 Vue 3 路由，${app.pages.length} 条主包路由，${groups.length} 个分包，主包源文件 ${(mainSize / 1024 / 1024).toFixed(2)} MiB`,
  )
}
