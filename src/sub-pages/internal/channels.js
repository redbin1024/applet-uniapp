export function channelName(input, sources) {
  const name = input.trim()
  if (!name) throw new Error('请填写渠道名称')
  if (name.length > 10) throw new Error('渠道名称最多 10 个字')
  if (sources.some(source => source.name.trim().toLowerCase() === name.toLowerCase())) {
    throw new Error('该渠道已存在')
  }
  return name
}
