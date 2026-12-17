import fs from 'node:fs/promises'
import { randomUUID } from 'node:crypto'

// 微信开发者工具会在 Rollup 增量输出期间读取脚本。原地覆写会让它缓存到空模块。
export function watchFileSystem(base = fs) {
  return {
    ...base,
    async writeFile(file, data, options) {
      if (!file.endsWith('.js') || typeof data !== 'string') return base.writeFile(file, data, options)
      try {
        if (await base.readFile(file, 'utf8') === data) return
      } catch (error) {
        if (error.code !== 'ENOENT') throw error
      }

      const temp = file + '.' + randomUUID() + '.tmp'
      try {
        await base.writeFile(temp, data, options)
        await base.rename(temp, file)
      } catch (error) {
        await base.unlink(temp).catch(() => {})
        throw error
      }
    },
  }
}

export function wxWatch() {
  return {
    name: 'jm-wx-watch',
    apply: 'build',
    options(input) {
      if (process.env.UNI_PLATFORM !== 'mp-weixin' || !this.meta.watchMode) return
      return { ...input, fs: watchFileSystem(input.fs) }
    },
  }
}
