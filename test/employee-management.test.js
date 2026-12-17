import assert from 'node:assert/strict'
import test from 'node:test'
import { employeeQuery, employeeTabs } from '../src/pages/newLogin/employeeManagement/tabs.js'

test('自营员工管理首屏默认管理员，仅保留销售团队与审核，并使用稳定的事件键', () => {
  const tabs = employeeTabs({ internal: true, isRoomSystem: false })
  assert.deepEqual(tabs.map(tab => tab.code), ['ADMIN', 'SALES_MANAGER', 'SALES', 'AUDIT'])
  assert.ok(tabs.every(tab => !tab.disabled))
  assert.deepEqual(employeeQuery(tabs[0].code, '', 1, 10), { pageNum: 1, pageSize: 10, roleCode: 'ADMIN' })
})

test('月子中心和房态系统保留原来的角色与锁定范围', () => {
  const center = employeeTabs({ internal: false, isRoomSystem: false })
  assert.deepEqual(center.map(tab => tab.code), ['ADMIN', 'SALES_MANAGER', 'SALES', 'NURSE', 'POSTPARTUM', 'AUDIT', 'CHEF'])
  assert.ok(center.every(tab => !tab.disabled))
  const room = employeeTabs({ internal: false, isRoomSystem: true })
  assert.deepEqual(room.filter(tab => tab.disabled).map(tab => tab.code), ['NURSE', 'POSTPARTUM', 'AUDIT', 'CHEF'])
})

test('切换到员工审核时不沿用隐藏搜索框的姓名，也不把审核作为角色提交', () => {
  const keyword = '  王芳 '
  assert.deepEqual(employeeQuery('SALES', keyword, 2, 10), { pageNum: 2, pageSize: 10, roleCode: 'SALES', keyword: '王芳' })
  assert.deepEqual(employeeQuery('AUDIT', keyword, 1, 10), { pageNum: 1, pageSize: 10, auditStatus: 0 })
})
