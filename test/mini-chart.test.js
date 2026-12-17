import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { compileFunction } from 'node:vm'

// 原生分包直接复制到小程序，按微信的 CommonJS 方式执行，避免 Node 自动识别成 ES 模块。
function loadChartComponents(wx) {
  const root = new URL('../vendor-subpackages/ec-canvas-sub/', import.meta.url)
  const components = []
  const cache = new Map()
  function load(file) {
    if (cache.has(file.href)) return cache.get(file.href).exports
    const module = { exports: {} }
    cache.set(file.href, module)
    const run = compileFunction(readFileSync(file, 'utf8'),
      ['module', 'exports', 'require', 'Component', 'wx'], { filename: file.pathname })
    const require = name => load(new URL(name.endsWith('.js') ? name : name + '.js', file))
    run(module, module.exports, require, definition => components.push(definition), wx)
    return module.exports
  }
  load(new URL('ec-canvas/ec-canvas.js', root))
  load(new URL('report-chart/index.js', root))
  return components
}

test('微信原生图表分包能直接加载、绘制图表并在离开页面时销毁', () => {
  let fills = 0
  const context = new Proxy({
    canvas: { width: 600, height: 400 },
    measureText: text => ({ width: text.length * 7 }),
    fill() { fills++ },
  }, {
    get: (target, key) => target[key] ?? (() => {}),
  })
  const query = {
    in() { return this },
    select() { return this },
    fields() { return this },
    exec(done) {
      done([{ node: { getContext: () => context }, width: 300, height: 200 }])
    },
  }
  const [canvas, report] = loadChartComponents({
    getSystemInfoSync: () => ({ SDKVersion: '3.6.6', pixelRatio: 2 }),
    createSelectorQuery: () => query,
  })
  const plot = {
    ...canvas.methods,
    data: { ...canvas.data, ec: report.data.ec },
    setData(data) { Object.assign(this.data, data) },
  }
  canvas.ready.call(plot)
  const option = {
    animation: false,
    xAxis: { type: 'category', data: ['1', '2'] },
    yAxis: { type: 'value' },
    series: [{ type: 'bar', data: [1, 2] }],
  }
  const view = { data: { option }, selectComponent: () => plot }
  report.lifetimes.ready.call(view)
  const chart = view.chart
  assert.equal(chart.getWidth(), 300)
  assert.equal(chart.getHeight(), 200)
  assert.ok(fills > 0)

  report.lifetimes.detached.call(view)
  assert.equal(chart.isDisposed(), true)
  assert.equal(view.chart, null)
})
