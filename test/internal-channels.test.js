import assert from 'node:assert/strict'
import test from 'node:test'
import { channelName } from '../src/sub-pages/internal/channels.js'
import { getSessionStore } from '../src/stores/session.js'

test('自营渠道配置与后端管理员权限一致，销售和销售主管只能选用', () => {
  const session = getSessionStore()
  for (const roleCode of ['ADMIN', 'BOSS', 'APP_SUPER_ADMIN', 'SUPERADMIN', 'superadmin']) {
    session.setProfile({ roleCode, businessType: 'INTERNAL_SALES' })
    assert.equal(session.canManageChannels, true, roleCode)
  }
  for (const roleCode of ['SALES', 'SALES_MANAGER', '']) {
    session.setProfile({ roleCode, businessType: 'INTERNAL_SALES' })
    assert.equal(session.canManageChannels, false, roleCode)
  }
  session.setProfile({ roleCode: 'ADMIN', businessType: 'OTHER' })
  assert.equal(session.canManageChannels, false)
})

test('渠道名去除首尾空格，拦截空名、重名和超过 10 个字的名称', () => {
  const sources = [{ name: '转介绍' }, { name: 'VIP' }]
  assert.equal(channelName('  线下活动 ', sources), '线下活动')
  assert.equal(channelName('一二三四五六七八九十', sources), '一二三四五六七八九十')
  assert.throws(() => channelName('   ', sources), /请填写渠道名称/)
  assert.throws(() => channelName(' 转介绍 ', sources), /已存在/)
  assert.throws(() => channelName('vip', sources), /已存在/)
  assert.throws(() => channelName('一二三四五六七八九十百', sources), /最多 10 个字/)
})
