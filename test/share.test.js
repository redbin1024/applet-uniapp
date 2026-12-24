import assert from 'node:assert/strict'
import test from 'node:test'
import {
  DEFAULT_SHARE_TITLE,
  ROOM_SYSTEM_SHARE_COVER,
  SHARE_COVER,
  createGlobalShareMixin,
  getShareCover,
  resolvePageShareConfig,
  resolvePageTimelineConfig,
  useShare,
} from '../src/composables/useShare.js'
import { SHARE_RUNTIME_HOOKS_FLAG, shareRuntimeHooks } from '../build/share-runtime-hooks.mjs'
import { HOME_PATH } from '../src/stores/session-storage.js'
import { getSessionStore } from '../src/stores/session.js'
import { clearMemoryStorageFallback } from '../src/stores/storage.js'

test('根据登录模式动态选择转发封面（未登录/普通模式与业务管理系统模式）', () => {
  clearMemoryStorageFallback()
  const session = getSessionStore()
  session.logout()

  assert.equal(getShareCover(), SHARE_COVER)
  assert.equal(getShareCover(session), SHARE_COVER)

  session.setProfile({ isRoomSystem: true })
  assert.equal(getShareCover(), ROOM_SYSTEM_SHARE_COVER)
  assert.equal(getShareCover(session), ROOM_SYSTEM_SHARE_COVER)

  session.setProfile({ isRoomSystem: 'true' })
  assert.equal(getShareCover(), ROOM_SYSTEM_SHARE_COVER)

  session.setProfile({ isRoomSystem: false })
  assert.equal(getShareCover(), SHARE_COVER)
})

test('未调用 useShare 的页面通过全局 Mixin 也能获得默认标题、首页路径与动态封面', () => {
  clearMemoryStorageFallback()
  const session = getSessionStore()
  session.setProfile({ isRoomSystem: false })

  const mixin = createGlobalShareMixin()
  const pageInstance = { uid: 1 }
  const publicVm = { $: pageInstance, $mpType: 'page' }

  assert.deepEqual(mixin.onShareAppMessage.call(publicVm), {
    title: DEFAULT_SHARE_TITLE,
    path: HOME_PATH,
    imageUrl: SHARE_COVER,
  })
  assert.deepEqual(mixin.onShareTimeline.call(publicVm), {
    title: DEFAULT_SHARE_TITLE,
    imageUrl: SHARE_COVER,
  })

  session.setProfile({ isRoomSystem: true })
  assert.deepEqual(mixin.onShareAppMessage.call(publicVm), {
    title: DEFAULT_SHARE_TITLE,
    path: HOME_PATH,
    imageUrl: ROOM_SYSTEM_SHARE_COVER,
  })
})

test('useShare 兼容静态标题、session + 动态标题回调、配置对象等全部签名并保留封面图', () => {
  clearMemoryStorageFallback()
  const session = getSessionStore()
  session.setProfile({ isRoomSystem: false })

  const titlePage = { uid: 10 }
  useShare('客资管理', undefined, titlePage)
  assert.deepEqual(resolvePageShareConfig(titlePage), {
    title: '客资管理',
    path: HOME_PATH,
    imageUrl: SHARE_COVER,
  })
  assert.deepEqual(resolvePageTimelineConfig(titlePage), {
    title: '客资管理',
    imageUrl: SHARE_COVER,
  })

  let dynamicTitle = '宝妈小叮当'
  const homePage = { uid: 11 }
  useShare(session, () => dynamicTitle, homePage)
  assert.deepEqual(resolvePageShareConfig(homePage), {
    title: '宝妈小叮当',
    path: HOME_PATH,
    imageUrl: SHARE_COVER,
  })

  session.setProfile({ isRoomSystem: true })
  dynamicTitle = '业务管理系统'
  assert.deepEqual(resolvePageShareConfig(homePage), {
    title: '业务管理系统',
    path: HOME_PATH,
    imageUrl: ROOM_SYSTEM_SHARE_COVER,
  })

  const customPathPage = { uid: 12 }
  useShare({ title: '产品手册', path: '/pages/ground/ground' }, undefined, customPathPage)
  assert.deepEqual(resolvePageShareConfig(customPathPage), {
    title: '产品手册',
    path: '/pages/ground/ground',
    imageUrl: ROOM_SYSTEM_SHARE_COVER,
  })
  assert.deepEqual(resolvePageTimelineConfig(customPathPage), {
    title: '产品手册',
    imageUrl: ROOM_SYSTEM_SHARE_COVER,
  })
})

test('全局 Mixin 的 onLoad 仅在页面实例调用 wx.showShareMenu', () => {
  const calls = []
  const originalWx = globalThis.wx
  globalThis.wx = {
    showShareMenu(options) {
      calls.push(options)
    },
  }
  try {
    const mixin = createGlobalShareMixin()
    mixin.onLoad.call({ $mpType: 'app' })
    assert.equal(calls.length, 0)

    mixin.onLoad.call({ $mpType: 'page' })
    assert.equal(calls.length, 1)
    assert.deepEqual(calls[0].menus, ['shareAppMessage', 'shareTimeline'])
    assert.equal(calls[0].withShareTicket, true)
  } finally {
    if (originalWx === undefined) delete globalThis.wx
    else globalThis.wx = originalWx
  }
})

test('内部销售仅在首页开放分享，按钮和微信菜单都转发到不带账号参数的首页', t => {
  const session = getSessionStore()
  const originalProfile = session.profile
  const originalWx = globalThis.wx
  const originalUni = globalThis.uni
  t.after(() => {
    session.profile = originalProfile
    if (originalWx === undefined) delete globalThis.wx
    else globalThis.wx = originalWx
    if (originalUni === undefined) delete globalThis.uni
    else globalThis.uni = originalUni
  })

  const calls = []
  globalThis.wx = { showShareMenu: ({ menus }) => calls.push(['show', menus]) }
  globalThis.uni = { hideShareMenu: ({ menus }) => calls.push(['hide', menus]) }
  session.profile = { businessType: 'INTERNAL_SALES', tenantId: '818801', companyName: '测试公司' }
  const mixin = createGlobalShareMixin()
  const home = { $: {}, $mpType: 'page', $scope: { route: HOME_PATH.slice(1) } }
  useShare(session, () => session.companyName, home.$)
  mixin.onLoad.call(home)
  for (const from of ['button', 'menu']) {
    assert.deepEqual(mixin.onShareAppMessage.call(home, { from }), {
      title: '测试公司',
      path: HOME_PATH,
      imageUrl: SHARE_COVER,
    })
  }

  mixin.onLoad.call({ $mpType: 'page', $scope: { route: 'sub-pages/internal/leads' } })
  mixin.onLoad.call({ $mpType: 'page' })
  const menus = ['shareAppMessage', 'shareTimeline']
  assert.deepEqual(calls, [['show', menus], ['hide', menus], ['hide', menus]])
})

test('shareRuntimeHooks 插件仅对 pages.json 中的页面 SFC 按位或注入分享钩子标记', () => {
  const plugin = shareRuntimeHooks()
  plugin.buildStart()

  const pageId = `${process.cwd()}/src/pages/freshIndex/index.vue`
  const transformed = plugin.transform('const _sfc_main = {}; export default _sfc_main;', pageId)
  assert.ok(transformed)
  assert.ok(transformed.code.includes(`_sfc_main.__runtimeHooks = (_sfc_main.__runtimeHooks || 0) | ${SHARE_RUNTIME_HOOKS_FLAG}`))

  // 组件与带 query 的子模块不应被注入
  const componentId = `${process.cwd()}/src/ui/TenantMenu.vue`
  assert.equal(plugin.transform('const _sfc_main = {};', componentId), null)
  assert.equal(plugin.transform('const _sfc_main = {};', `${pageId}?vue&type=style`), null)
})
