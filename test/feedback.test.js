import assert from 'node:assert/strict'
import test from 'node:test'
import { showFeedback, useTask } from '../src/composables/useTask.js'

function recordToasts(t) {
  const original = globalThis.uni
  const titles = []
  globalThis.uni = { showToast: ({ title }) => titles.push(title) }
  t.after(() => {
    if (original === undefined) delete globalThis.uni
    else globalThis.uni = original
  })
  return titles
}

test('员工保存成功和表单校验直接显示传入的文字', t => {
  const titles = recordToasts(t)
  showFeedback('请填写姓名')
  showFeedback('新增成功')
  showFeedback('修改成功')
  assert.deepEqual(titles, ['请填写姓名', '新增成功', '修改成功'])
})

test('员工保存被拒绝时提示具体原因，允许修改后重试', async t => {
  const titles = recordToasts(t)
  const save = useTask(async duplicate => {
    if (duplicate) throw new Error('当前手机号已存在')
    showFeedback('新增成功')
  })
  await save.run(true)
  assert.equal(save.pending.value, false)
  await save.run(false)
  assert.deepEqual(titles, ['当前手机号已存在', '新增成功'])
})

test('保留微信错误、备用提示和登录过期静默处理', t => {
  const titles = recordToasts(t)
  showFeedback({ errMsg: '连接超时' })
  showFeedback(null, '获取员工详情失败')
  showFeedback({})
  showFeedback({ sessionExpired: true, message: '登录已过期' })
  assert.deepEqual(titles, ['连接超时', '获取员工详情失败', '操作失败'])
})
