import assert from 'node:assert/strict'
import test from 'node:test'
import fs from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { watchFileSystem } from '../build/wx-watch.mjs'

test('微信增量编译跳过相同脚本，替换前始终能读到完整的旧模块', async t => {
  const dir = await fs.mkdtemp(join(tmpdir(), 'wx-watch-'))
  t.after(() => fs.rm(dir, { recursive: true, force: true }))
  const file = join(dir, 'vendor.js')
  const original = 'exports.createSSRApp = function () {}'
  await watchFileSystem().writeFile(file, original)
  let writes = 0
  const output = watchFileSystem({
    ...fs,
    async writeFile(temp, data) {
      writes++
      await fs.writeFile(temp, '')
      assert.equal(await fs.readFile(file, 'utf8'), original)
      await fs.writeFile(temp, data)
    },
  })
  await output.writeFile(file, original)
  assert.equal(writes, 0)
  await output.writeFile(file, original + ';')
  assert.equal(writes, 1)
  assert.equal(await fs.readFile(file, 'utf8'), original + ';')
  const fail = watchFileSystem({ ...fs, async rename() { throw new Error('rename failed') } })
  await assert.rejects(fail.writeFile(file, original), /rename failed/)
  assert.equal(await fs.readFile(file, 'utf8'), original + ';')
  assert.deepEqual(await fs.readdir(dir), ['vendor.js'])
})
