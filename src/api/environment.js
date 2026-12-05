const defaultOrigin = 'https://admin-api.xiaodingdang1.com'

export const clientConfig = {
  clientId: '428a8310cd442757ae699df5d894f051',
  grantType: 'xcx',
  tenantId: '194338',
}

export function resolveEnvironment(envVersion, origin = defaultOrigin) {
  const version = ['develop', 'trial', 'release'].includes(envVersion) ? envVersion : 'release'
  const base_Url = origin.replace(/\/+$/, '')
  const baseUrl = base_Url + '/'
  const toshopConfig = {
    appid: version === 'release' ? '' : 'wx69ea94f1b7b242c8',
    envVersion: version,
  }
  return { baseUrl, BaseUrl: baseUrl, base_Url, env: version === 'release' ? 'production' : 'test', envVersion: version, toshopConfig }
}
